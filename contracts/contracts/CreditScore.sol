// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@openzeppelin/contracts/access/Ownable.sol";

/**
 * @title CreditScore
 * @notice On-chain credit scoring for SME wallets on the FijnX platform.
 *         Tracks repayment history, invoice volumes, and payment timeliness
 *         to produce a transparent 0-1000 score visible to all marketplace participants.
 *
 * Score bands:
 *   800-1000 → AAA / AA+ (Tier 1 Institutional)
 *   600-799  → A / BBB   (Verified SME)
 *   400-599  → BB / B+   (Developing)
 *   0-399    → Unrated / High Risk
 */
contract CreditScore is Ownable {
    struct ScoreData {
        uint256 score;              // 0-1000
        uint256 onTimeRepayments;
        uint256 lateRepayments;
        uint256 totalInvoicesIssued;
        uint256 totalVolumeAED;     // Lifetime volume (6 dec)
        uint256 lastUpdated;        // Timestamp
    }

    mapping(address => ScoreData) public scores;

    // Authorised callers (ReceivableNFT and LetterOfCredit contracts)
    mapping(address => bool) public authorizedCallers;

    event ScoreUpdated(address indexed wallet, uint256 newScore, string reason);
    event CallerAuthorized(address indexed caller);

    modifier onlyAuthorized() {
        require(
            authorizedCallers[msg.sender] || msg.sender == owner(),
            "Not authorized"
        );
        _;
    }

    constructor() Ownable(msg.sender) {
        authorizedCallers[msg.sender] = true;
    }

    /// @notice Authorize a contract to update scores (e.g. ReceivableNFT, LetterOfCredit)
    function authorizeCaller(address caller) external onlyOwner {
        authorizedCallers[caller] = true;
        emit CallerAuthorized(caller);
    }

    /**
     * @notice Record a repayment event and update score accordingly
     * @param wallet      The SME wallet address
     * @param onTime      True if repaid by maturity date, false if late
     * @param amountAED   Amount repaid in fAED (6 decimals)
     */
    function recordRepayment(
        address wallet,
        bool onTime,
        uint256 amountAED
    ) external onlyAuthorized {
        ScoreData storage data = scores[wallet];

        if (onTime) {
            data.onTimeRepayments++;
            data.totalVolumeAED += amountAED;
            // Reward: +10 per on-time repayment, base 300 for any history
            uint256 increase = 10 + (amountAED / 1_000_000_000); // bonus for large invoices
            data.score = data.score + increase > 1000 ? 1000 : data.score + increase;
        } else {
            data.lateRepayments++;
            // Penalty: -50 for late payment
            data.score = data.score > 50 ? data.score - 50 : 0;
        }

        if (data.score < 300 && data.onTimeRepayments > 0) {
            data.score = 300; // Floor for any SME with at least one repayment
        }

        data.lastUpdated = block.timestamp;

        emit ScoreUpdated(
            wallet,
            data.score,
            onTime ? "On-time repayment" : "Late repayment"
        );
    }

    /**
     * @notice Record a new invoice issuance (increases score for active SMEs)
     * @param wallet      The SME wallet address
     * @param amountAED   Invoice face value in fAED (6 decimals)
     */
    function recordInvoiceIssuance(address wallet, uint256 amountAED) external onlyAuthorized {
        ScoreData storage data = scores[wallet];
        data.totalInvoicesIssued++;
        data.totalVolumeAED += amountAED;

        // Small bump for platform activity, capped at 600 without repayment history
        if (data.score < 600) {
            data.score += 2;
        }

        data.lastUpdated = block.timestamp;
    }

    /**
     * @notice Manual score adjustment by admin (e.g. after off-chain KYC upgrade)
     */
    function adjustScore(address wallet, uint256 newScore, string calldata reason) external onlyOwner {
        require(newScore <= 1000, "Score max 1000");
        scores[wallet].score = newScore;
        scores[wallet].lastUpdated = block.timestamp;
        emit ScoreUpdated(wallet, newScore, reason);
    }

    /// @notice Initialize a new wallet with a base score (called on first transaction)
    function initializeWallet(address wallet) external onlyAuthorized {
        if (scores[wallet].lastUpdated == 0) {
            scores[wallet].score = 300;
            scores[wallet].lastUpdated = block.timestamp;
            emit ScoreUpdated(wallet, 300, "Wallet initialized");
        }
    }

    /// @notice Get the score band label for a wallet
    function getScoreBand(address wallet) external view returns (string memory) {
        uint256 s = scores[wallet].score;
        if (s >= 900) return "AAA";
        if (s >= 850) return "AA+";
        if (s >= 800) return "AA";
        if (s >= 750) return "A+";
        if (s >= 700) return "A";
        if (s >= 650) return "BBB+";
        if (s >= 600) return "BBB";
        if (s >= 550) return "BB+";
        if (s >= 500) return "BB";
        if (s >= 400) return "B";
        return "Unrated";
    }

    /// @notice Get full score data for a wallet
    function getScoreData(address wallet) external view returns (ScoreData memory) {
        return scores[wallet];
    }
}
