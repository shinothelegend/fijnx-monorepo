// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import "@openzeppelin/contracts/token/ERC20/IERC20.sol";

/**
 * @title ReceivableNFT
 * @notice Converts trade invoices into fractional NFTs on Polygon.
 *         SMEs mint their verified invoices as ERC-721 tokens, then sell
 *         fractional stakes to liquidity providers via the FijnX marketplace.
 *
 * Flow:
 *  1. SME calls mintInvoice() → NFT created, invoice listed on marketplace
 *  2. Investors call buyFraction() → stablecoins escrowed, stakes recorded
 *  3. Once fully funded, SME receives capital
 *  4. On repayment date, SME calls settleInvoice() → investors repaid + yield
 */
contract ReceivableNFT is ERC721, Ownable, ReentrancyGuard {
    IERC20 public immutable stablecoin;
    uint256 private _tokenIds;

    struct Invoice {
        address issuer;         // SME wallet
        uint256 totalAmount;    // Face value in fAED (6 decimals)
        uint256 yieldBps;       // Annual yield in basis points (e.g. 945 = 9.45%)
        uint256 maturityDays;   // Days until repayment
        uint256 fundedAmount;   // How much has been invested so far
        bool settled;           // Whether the issuer has repaid
        string invoiceHash;     // IPFS CID of the invoice PDF
        string companyName;     // Issuer's company name for display
    }

    // tokenId → Invoice data
    mapping(uint256 => Invoice) public invoices;
    // tokenId → investor → amount invested
    mapping(uint256 => mapping(address => uint256)) public investments;
    // Track all investor addresses per invoice for settlement distribution
    mapping(uint256 => address[]) private _investors;
    // Prevent duplicate investor entries
    mapping(uint256 => mapping(address => bool)) private _hasInvested;

    event InvoiceMinted(
        uint256 indexed tokenId,
        address indexed issuer,
        uint256 totalAmount,
        uint256 yieldBps,
        uint256 maturityDays,
        string invoiceHash,
        string companyName
    );
    event FractionPurchased(uint256 indexed tokenId, address indexed buyer, uint256 amount);
    event InvoiceSettled(uint256 indexed tokenId, uint256 totalRepaid);

    constructor(address _stablecoin) ERC721("FijnX Receivable", "FXREC") Ownable(msg.sender) {
        require(_stablecoin != address(0), "Invalid stablecoin address");
        stablecoin = IERC20(_stablecoin);
    }

    /**
     * @notice Mint a new invoice NFT and list it on the marketplace
     * @param totalAmount    Face value of the invoice in fAED (6 decimals)
     * @param yieldBps       Annual yield offered to investors, in basis points
     * @param maturityDays   Days until the invoice is repaid
     * @param invoiceHash    IPFS CID of the uploaded invoice PDF
     * @param companyName    Issuer's trading name shown on the marketplace
     */
    function mintInvoice(
        uint256 totalAmount,
        uint256 yieldBps,
        uint256 maturityDays,
        string calldata invoiceHash,
        string calldata companyName
    ) external returns (uint256) {
        require(totalAmount > 0, "Amount must be > 0");
        require(yieldBps > 0 && yieldBps <= 5000, "Yield must be 0-50%");
        require(maturityDays > 0 && maturityDays <= 365, "Maturity 1-365 days");
        require(bytes(invoiceHash).length > 0, "Invoice hash required");

        _tokenIds++;
        uint256 newId = _tokenIds;

        _safeMint(msg.sender, newId);

        invoices[newId] = Invoice({
            issuer: msg.sender,
            totalAmount: totalAmount,
            yieldBps: yieldBps,
            maturityDays: maturityDays,
            fundedAmount: 0,
            settled: false,
            invoiceHash: invoiceHash,
            companyName: companyName
        });

        emit InvoiceMinted(newId, msg.sender, totalAmount, yieldBps, maturityDays, invoiceHash, companyName);
        return newId;
    }

    /**
     * @notice Invest in a fraction of an invoice
     * @param tokenId   The invoice NFT ID to invest in
     * @param amount    Amount of fAED to invest (transferred from caller)
     */
    function buyFraction(uint256 tokenId, uint256 amount) external nonReentrant {
        Invoice storage inv = invoices[tokenId];
        require(inv.issuer != address(0), "Invoice does not exist");
        require(!inv.settled, "Invoice already settled");
        require(amount > 0, "Amount must be > 0");
        require(inv.fundedAmount + amount <= inv.totalAmount, "Would exceed invoice total");

        // Pull stablecoins from investor → escrow in this contract
        require(
            stablecoin.transferFrom(msg.sender, address(this), amount),
            "Stablecoin transfer failed"
        );

        // Record the investment
        if (!_hasInvested[tokenId][msg.sender]) {
            _investors[tokenId].push(msg.sender);
            _hasInvested[tokenId][msg.sender] = true;
        }
        investments[tokenId][msg.sender] += amount;
        inv.fundedAmount += amount;

        // If fully funded, release capital to issuer immediately
        if (inv.fundedAmount == inv.totalAmount) {
            require(
                stablecoin.transfer(inv.issuer, inv.totalAmount),
                "Capital transfer to issuer failed"
            );
        }

        emit FractionPurchased(tokenId, msg.sender, amount);
    }

    /**
     * @notice Issuer repays the invoice + yield, distributing to all investors
     * @dev Issuer must have approved (totalAmount + totalYield) fAED to this contract
     * @param tokenId  The invoice NFT ID to settle
     */
    function settleInvoice(uint256 tokenId) external nonReentrant {
        Invoice storage inv = invoices[tokenId];
        require(msg.sender == inv.issuer, "Only issuer can settle");
        require(inv.fundedAmount == inv.totalAmount, "Invoice not fully funded");
        require(!inv.settled, "Already settled");

        inv.settled = true;

        // Calculate total repayment: principal + prorated yield
        // yieldBps is annual, so prorate by maturityDays/365
        uint256 totalYield = (inv.totalAmount * inv.yieldBps * inv.maturityDays) / (10000 * 365);
        uint256 totalRepayment = inv.totalAmount + totalYield;

        // Pull repayment from issuer
        require(
            stablecoin.transferFrom(msg.sender, address(this), totalRepayment),
            "Repayment transfer failed"
        );

        // Distribute proportionally to each investor
        address[] memory investors = _investors[tokenId];
        for (uint256 i = 0; i < investors.length; i++) {
            address investor = investors[i];
            uint256 invested = investments[tokenId][investor];
            if (invested == 0) continue;

            uint256 investorRepayment = (invested * totalRepayment) / inv.totalAmount;
            require(
                stablecoin.transfer(investor, investorRepayment),
                "Investor repayment failed"
            );
        }

        emit InvoiceSettled(tokenId, totalRepayment);
    }

    /// @notice Total number of invoices minted
    function totalInvoices() external view returns (uint256) {
        return _tokenIds;
    }

    /// @notice Get all investors for an invoice
    function getInvestors(uint256 tokenId) external view returns (address[] memory) {
        return _investors[tokenId];
    }

    /// @notice Funding progress as a percentage (0-100)
    function fundingProgress(uint256 tokenId) external view returns (uint256) {
        Invoice storage inv = invoices[tokenId];
        if (inv.totalAmount == 0) return 0;
        return (inv.fundedAmount * 100) / inv.totalAmount;
    }
}
