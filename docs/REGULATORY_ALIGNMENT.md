# FijnX Regulatory Alignment

## UAE Regulatory Landscape for Digital Trade Finance

### 1. CBUAE — Payment Token Services Regulation (PTSR)

The CBUAE's PTSR (effective June 2024) governs:
- Issuance and custody of AED-backed payment tokens
- Conditions under which stablecoins can be used for payment

**FijnX Position:**
- `FijnXStable (fAED)` is a mock stablecoin for MVP/testnet demonstration only
- For mainnet, FijnX will integrate with a CBUAE-licenced AED stablecoin issuer
- Architecture uses a single `IERC20 stablecoin` reference per contract — swapping to a regulated token requires only updating the address in `addresses.ts` and redeploying

**Path to Compliance:**
1. Partner with a PTSR-licenced issuer (target: AE Coin or equivalent)
2. All platform stablecoin transactions remain on-chain and fully auditable
3. Submit quarterly reports to CBUAE as required by PTSR Article 12

---

### 2. DFSA — Digital Assets Regime (DIFC)

The DFSA's digital asset framework governs:
- Dealing in digital assets within DIFC
- Operating a digital asset exchange or marketplace

**FijnX Position:**
- Targeting the DFSA Innovation Testing Licence (ITL) to operate within the DIFC sandbox
- ITL allows testing regulated financial services with real users under regulatory supervision
- FijnX's tokenized invoices are structured as **security tokens** (claims on future cash flows)

**Action Items:**
1. Apply for DFSA ITL — application window always open
2. Engage DIFC's FinTech Hive for introductions
3. Commission a legal opinion on whether invoice NFTs constitute "securities" under DFSA rules
4. Plan ERC-1400 (security token) upgrade for mainnet

---

### 3. ADGM — Virtual Assets Regulatory Framework (VARA)

ADGM's VARA framework covers virtual asset activities in the Abu Dhabi Global Market.

**FijnX Position:**
- Primary jurisdiction: DIFC (Dubai)
- ADGM expansion planned Year 2
- ERC-1400 migration ensures compliance with security token standards referenced in VARA

---

### 4. Smart Contract Compliance Features

| Feature | Implementation | Regulatory Purpose |
|---------|---------------|-------------------|
| Immutable stablecoin address | `immutable IERC20 stablecoin` | Prevents post-deploy token substitution |
| Owner-controlled minting | `onlyOwner` on `FijnXStable.mint()` | Controlled supply, auditable |
| Authorized score writers | `onlyAuthorized` modifier | Prevents score manipulation |
| Document hash on-chain | `bytes32 docHash` in LC | Immutable audit trail of trade documents |
| Dispute mechanism | `raiseDispute()` + `resolveDispute()` | Admin arbitration with on-chain evidence |
| Event emission on all state changes | All key functions emit events | Full auditability via Polygonscan |

---

### 5. KYC / AML Integration (Planned)

For the MVP, wallet addresses are unrestricted. For mainnet:

```solidity
// Planned addition to ReceivableNFT
mapping(address => bool) public kycApproved;

modifier onlyKYC() {
    require(kycApproved[msg.sender], "KYC not completed");
    _;
}
```

KYC provider: Sumsub or Persona (both have UAE-specific verification flows).

---

### 6. Data Residency

All sensitive trade documents (invoice PDFs, Bills of Lading) are stored on IPFS — a decentralised network with no single data residency. For UAE data localisation requirements:
- Consider a IPFS node pinned to a UAE-based server (AWS Bahrain / Azure UAE North)
- Or use Filebase (S3-compatible IPFS pinning with geographic controls)
