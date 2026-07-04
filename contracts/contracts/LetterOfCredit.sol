// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

/**
 * @title LetterOfCredit
 * @notice Smart Letters of Credit that auto-execute when shipping documents
 *         are verified. Eliminates 7-10 day traditional LC processing.
 *
 * Flow:
 *  1. Buyer calls createLC() → stablecoins escrowed in contract
 *  2. Seller ships goods and uploads digital Bill of Lading hash
 *  3. Seller calls submitDocuments() with the document hash
 *  4. Oracle (or platform admin for MVP) verifies the doc hash
 *  5. Anyone calls releasePayment() → funds auto-released to seller
 *  6. If expired and undisputed, buyer can call refundBuyer()
 */
contract LetterOfCredit is Ownable, ReentrancyGuard {
    IERC20 public immutable stablecoin;
    uint256 private _lcCounter;

    enum LCStatus { Active, Released, Expired, Disputed }

    struct LC {
        address buyer;
        address seller;
        uint256 amount;
        uint256 expiry;          // Unix timestamp
        bytes32 docHash;         // keccak256 of bill of lading + invoice
        bool docVerified;        // Set by oracle or admin
        LCStatus status;
        string description;      // Human-readable trade description
    }

    // lcId → LC data
    mapping(bytes32 => LC) public letters;
    // Expose all LC IDs per address for front-end queries
    mapping(address => bytes32[]) public buyerLCs;
    mapping(address => bytes32[]) public sellerLCs;

    // Authorized verifiers (oracle addresses or admin for MVP)
    mapping(address => bool) public authorizedVerifiers;

    event LCCreated(
        bytes32 indexed lcId,
        address indexed buyer,
        address indexed seller,
        uint256 amount,
        uint256 expiry,
        string description
    );
    event DocumentSubmitted(bytes32 indexed lcId, bytes32 docHash, address submitter);
    event DocumentVerified(bytes32 indexed lcId, address verifier);
    event PaymentReleased(bytes32 indexed lcId, address seller, uint256 amount);
    event BuyerRefunded(bytes32 indexed lcId, address buyer, uint256 amount);
    event DisputeRaised(bytes32 indexed lcId, address raisedBy);

    modifier onlyVerifier() {
        require(authorizedVerifiers[msg.sender] || msg.sender == owner(), "Not authorized verifier");
        _;
    }

    constructor(address _stablecoin) Ownable(msg.sender) {
        require(_stablecoin != address(0), "Invalid stablecoin");
        stablecoin = IERC20(_stablecoin);
        authorizedVerifiers[msg.sender] = true;
    }

    /// @notice Add a trusted oracle or verifier address
    function addVerifier(address verifier) external onlyOwner {
        authorizedVerifiers[verifier] = true;
    }

    /**
     * @notice Create a new Letter of Credit and escrow the funds
     * @param seller        Beneficiary (exporter) address
     * @param amount        Payment amount in fAED (6 decimals)
     * @param validityDays  How many days the LC is valid
     * @param description   Trade description (e.g. "Electronics Import - Batch #42")
     */
    function createLC(
        address seller,
        uint256 amount,
        uint256 validityDays,
        string calldata description
    ) external returns (bytes32) {
        require(seller != address(0) && seller != msg.sender, "Invalid seller");
        require(amount > 0, "Amount must be > 0");
        require(validityDays > 0 && validityDays <= 365, "Validity 1-365 days");

        // Escrow funds from buyer
        require(
            stablecoin.transferFrom(msg.sender, address(this), amount),
            "Escrow transfer failed"
        );

        _lcCounter++;
        bytes32 id = keccak256(
            abi.encodePacked(msg.sender, seller, amount, block.timestamp, _lcCounter)
        );

        uint256 expiry = block.timestamp + validityDays * 1 days;

        letters[id] = LC({
            buyer: msg.sender,
            seller: seller,
            amount: amount,
            expiry: expiry,
            docHash: bytes32(0),
            docVerified: false,
            status: LCStatus.Active,
            description: description
        });

        buyerLCs[msg.sender].push(id);
        sellerLCs[seller].push(id);

        emit LCCreated(id, msg.sender, seller, amount, expiry, description);
        return id;
    }

    /**
     * @notice Seller submits shipping document hash for verification
     * @param lcId     The LC identifier
     * @param docHash  keccak256 hash of the digital Bill of Lading + invoice PDF
     */
    function submitDocuments(bytes32 lcId, bytes32 docHash) external {
        LC storage lc = letters[lcId];
        require(lc.buyer != address(0), "LC does not exist");
        require(msg.sender == lc.seller, "Only seller can submit docs");
        require(lc.status == LCStatus.Active, "LC not active");
        require(block.timestamp < lc.expiry, "LC has expired");
        require(docHash != bytes32(0), "Invalid doc hash");

        lc.docHash = docHash;
        emit DocumentSubmitted(lcId, docHash, msg.sender);
    }

    /**
     * @notice Verifier (oracle or admin) confirms the document hash is valid
     * @dev In production, a Chainlink Any API oracle calls this after checking
     *      against the port authority's digital manifest system.
     */
    function verifyDocuments(bytes32 lcId) external onlyVerifier {
        LC storage lc = letters[lcId];
        require(lc.docHash != bytes32(0), "No documents submitted");
        require(!lc.docVerified, "Already verified");
        require(lc.status == LCStatus.Active, "LC not active");

        lc.docVerified = true;
        emit DocumentVerified(lcId, msg.sender);
    }

    /**
     * @notice Release escrowed payment to seller once docs are verified
     */
    function releasePayment(bytes32 lcId) external nonReentrant {
        LC storage lc = letters[lcId];
        require(lc.docVerified, "Documents not verified");
        require(lc.status == LCStatus.Active, "LC not active");

        lc.status = LCStatus.Released;
        require(
            stablecoin.transfer(lc.seller, lc.amount),
            "Payment transfer failed"
        );

        emit PaymentReleased(lcId, lc.seller, lc.amount);
    }

    /**
     * @notice Refund buyer if LC expires without document submission
     */
    function refundBuyer(bytes32 lcId) external nonReentrant {
        LC storage lc = letters[lcId];
        require(lc.buyer != address(0), "LC does not exist");
        require(block.timestamp >= lc.expiry, "LC not yet expired");
        require(lc.status == LCStatus.Active, "LC not active");
        require(!lc.docVerified, "Documents were verified - use releasePayment");

        lc.status = LCStatus.Expired;
        require(
            stablecoin.transfer(lc.buyer, lc.amount),
            "Refund transfer failed"
        );

        emit BuyerRefunded(lcId, lc.buyer, lc.amount);
    }

    /**
     * @notice Raise a dispute (buyer or seller) — pauses the LC for admin review
     */
    function raiseDispute(bytes32 lcId) external {
        LC storage lc = letters[lcId];
        require(
            msg.sender == lc.buyer || msg.sender == lc.seller,
            "Only buyer or seller"
        );
        require(lc.status == LCStatus.Active, "LC not active");
        lc.status = LCStatus.Disputed;
        emit DisputeRaised(lcId, msg.sender);
    }

    /// @notice Admin resolves a dispute by releasing to seller or refunding buyer
    function resolveDispute(bytes32 lcId, bool releaseFunds) external onlyOwner nonReentrant {
        LC storage lc = letters[lcId];
        require(lc.status == LCStatus.Disputed, "LC not disputed");

        if (releaseFunds) {
            lc.status = LCStatus.Released;
            stablecoin.transfer(lc.seller, lc.amount);
            emit PaymentReleased(lcId, lc.seller, lc.amount);
        } else {
            lc.status = LCStatus.Expired;
            stablecoin.transfer(lc.buyer, lc.amount);
            emit BuyerRefunded(lcId, lc.buyer, lc.amount);
        }
    }

    /// @notice Get all LC IDs for a buyer
    function getBuyerLCs(address buyer) external view returns (bytes32[] memory) {
        return buyerLCs[buyer];
    }

    /// @notice Get all LC IDs for a seller
    function getSellerLCs(address seller) external view returns (bytes32[] memory) {
        return sellerLCs[seller];
    }

    /// @notice Total LCs created
    function totalLCs() external view returns (uint256) {
        return _lcCounter;
    }
}
