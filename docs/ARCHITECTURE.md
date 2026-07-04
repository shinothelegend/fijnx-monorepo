# FijnX Technical Architecture

## Overview

FijnX is a three-layer system: smart contracts on Polygon, a Next.js frontend, and off-chain services (IPFS, oracle).

## Layer 1 — Smart Contracts (`contracts/`)

### Dependency Graph

```
FijnXStable (fAED)
    ├── ReceivableNFT  (holds fAED in escrow during funding)
    └── LetterOfCredit (holds fAED in escrow until doc verification)

CreditScore (standalone — updated by ReceivableNFT and LetterOfCredit)
```

### ReceivableNFT Flow

```
SME                    Contract                  Investor
 │                        │                         │
 │── mintInvoice() ──────►│                         │
 │◄─ tokenId returned ────│                         │
 │                        │◄── buyFraction(amt) ────│
 │                        │    (fAED transferred)   │
 │                        │                         │
 │  [when fully funded]   │                         │
 │◄─ totalAmount fAED ────│                         │
 │                        │                         │
 │  [on maturity]         │                         │
 │── settleInvoice() ────►│                         │
 │   (repays principal    │── investorRepayment ───►│
 │    + prorated yield)   │   for each investor     │
```

### LetterOfCredit Flow

```
Buyer           Contract         Seller         Oracle/Admin
  │                 │               │                │
  │─ createLC() ───►│               │                │
  │  (fAED escrowed)│               │                │
  │                 │◄─ submitDocs()─│                │
  │                 │  (doc hash)    │                │
  │                 │◄───────────────────── verifyDocuments()
  │                 │                                 │
  │                 │─── releasePayment() ────────────►│
  │                 │    (fAED → seller)               │
```

### CreditScore Update Logic

```
On-time repayment:  score += 10 + (amountAED / 1_000_000_000)
Late repayment:     score -= 50
Invoice issuance:   score += 2  (capped at 600 without repayment)
Floor:              score = max(300, score) if any repayments exist
Ceiling:            score = min(1000, score)
```

## Layer 2 — Frontend (`app/`)

### Tech Stack

| Library | Version | Purpose |
|---------|---------|---------|
| Next.js | 14.2.x | React framework, App Router, SSR |
| wagmi | v2.12.x | React hooks for Ethereum interactions |
| viem | v2.21.x | Low-level EVM client (used by wagmi) |
| RainbowKit | v2.2.x | Wallet connection UI (MetaMask, WalletConnect) |
| TailwindCSS | v3.4.x | Utility-first styling |
| @tanstack/react-query | v5.x | Server state management for contract reads |

### Page Map

```
/ ──────────────────► redirects to /dashboard
/dashboard ─────────► Overview: credit score, receivables, LC stats, recent activity
/marketplace ───────► Hero banner + invoice grid + yield chart + compliance card
/tokenization ──────► Mint Invoice NFT form with file upload + status tracking
/lc ────────────────► LC management: create LC, submit docs, timeline, portfolio donut
/score ─────────────► On-chain credit score visualisation + improvement guide
```

### Contract Integration Pattern

Every page that reads contract state uses `useReadContract`:

```tsx
const { data } = useReadContract({
  address: contracts.creditScore.address,
  abi: contracts.creditScore.abi,
  functionName: "getScoreData",
  args: [address],
  query: { enabled: !!address },
});
```

Every page that writes uses `useWriteContract` + `useWaitForTransactionReceipt`:

```tsx
const { writeContract, data: hash } = useWriteContract();
const { isSuccess } = useWaitForTransactionReceipt({ hash });
```

### ABI Sharing

```
contracts/artifacts/contracts/*.sol/*.json
         ↓  (node scripts/export-abis.ts)
app/src/lib/abis/*.json
         ↓  (imported by)
app/src/lib/contracts.ts
         ↓  (used by all pages)
```

## Layer 3 — Off-Chain Services

### IPFS Document Storage
- Invoice PDFs and Bills of Lading uploaded to IPFS via Pinata or Web3.Storage
- CID stored as `invoiceHash` on-chain in `ReceivableNFT`
- Bill of Lading hash stored as `docHash` in `LetterOfCredit`

### Oracle (Planned — Chainlink Any API)
- `LetterOfCredit.verifyDocuments()` currently called by platform admin (MVP)
- Production: Chainlink oracle calls port authority REST API, then calls `verifyDocuments()` automatically
- Oracle job spec available in `docs/chainlink-job-spec.toml` (to be added)

## Security Considerations

| Risk | Mitigation |
|------|-----------|
| Reentrancy | `ReentrancyGuard` on all state-changing payable functions |
| Overfunding | `require(fundedAmount + amount <= totalAmount)` in buyFraction |
| Unauthorized score writes | `onlyAuthorized` modifier, explicit `authorizeCaller()` |
| LC expiry disputes | `raiseDispute()` pauses LC, admin `resolveDispute()` with on-chain evidence |
| Stablecoin swap | `immutable stablecoin` — address set once at deploy, cannot be changed |
| Flash loan attacks | No flash loan surface — no price oracle dependencies in core flow |

## Gas Estimates (Polygon Amoy)

| Function | Estimated Gas | Cost at 32 Gwei (~$0.002/tx) |
|----------|--------------|-------------------------------|
| `mintInvoice()` | ~180,000 | ~$0.0003 |
| `buyFraction()` | ~85,000 | ~$0.00015 |
| `settleInvoice()` | ~50,000 + 30,000/investor | ~$0.0001 base |
| `createLC()` | ~120,000 | ~$0.0002 |
| `submitDocuments()` | ~45,000 | ~$0.00008 |
| `releasePayment()` | ~55,000 | ~$0.0001 |
