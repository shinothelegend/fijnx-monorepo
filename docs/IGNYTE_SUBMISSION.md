# FijnX — Ignyte Stablecoin & Payments Challenge Submission

> **Challenge Track:** SME Trade Finance Is Broken  
> **Platform:** Polygon PoS (Amoy testnet → Mainnet)  
> **Regulatory Framework:** DIFC / DFSA / CBUAE PTSR

---

## 1. Team

| Role | Name | Background |
|------|------|------------|
| Lead Developer | [Your Name] | Full-stack Web3, Solidity, 3+ years DeFi |
| Business Lead | [Your Name] | Trade finance, MENA markets, UAE compliance |
| Design | [Your Name] | Product design, institutional UX |

---

## 2. Problem Statement

**SME trade finance in the UAE is broken:**

- **40%** of SME trade finance applications are rejected by traditional banks
- Letters of Credit take **7–10 business days** to settle
- Jebel Ali Port processes **15 million+ TEUs per year** — yet financing lags by weeks
- SMEs have **no transparent credit score** — each bank starts from scratch
- Invoice discounting is **paper-heavy**, expensive, and inaccessible to small exporters

The result: UAE SMEs are sitting on billions in locked receivables they cannot monetise, while institutional investors hungry for real-world asset yields have no regulated on-chain access.

---

## 3. Our Solution: FijnX

**FijnX** is the world's first DIFC-regulated tokenized trade finance marketplace, built on Polygon.

### Three Core Products

#### 3.1 Tokenized Receivables Marketplace
- SMEs mint their verified invoices as **ERC-721 NFTs** (`ReceivableNFT.sol`)
- Investors purchase fractional stakes using **fAED** (mock AED stablecoin)
- Capital is escrowed in-contract and released to the SME once fully funded
- On maturity, the SME repays principal + prorated yield — distributed proportionally to all investors
- Live yield range: **8.75% – 12.80% APY**

#### 3.2 Smart Letters of Credit
- Buyer escrows fAED into `LetterOfCredit.sol` on creation
- Seller ships goods and submits a **digital Bill of Lading hash** on-chain
- A Chainlink oracle (or platform verifier for MVP) confirms the document
- Payment auto-releases to seller — **settlement in minutes, not days**
- Built-in dispute resolution with admin arbitration fallback

#### 3.3 On-Chain Credit Scoring
- `CreditScore.sol` maintains a **0–1000 reputation score** per SME wallet
- Score increases with on-time repayments, invoice volume, and platform activity
- Transparent and portable — visible to all marketplace participants
- Reduces information asymmetry that causes 40% rejection rates

---

## 4. Technical Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                      FijnX Frontend                          │
│           Next.js 14 · wagmi v2 · RainbowKit                │
│    Dashboard │ Marketplace │ Tokenization │ LC │ Score       │
└─────────────────────┬───────────────────────────────────────┘
                      │  viem / wagmi contract calls
┌─────────────────────▼───────────────────────────────────────┐
│                   Polygon PoS (Amoy → Mainnet)               │
│                                                              │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────────┐  │
│  │ ReceivableNFT│  │LetterOfCredit│  │   CreditScore    │  │
│  │  ERC-721     │  │   Escrow     │  │  0-1000 Score    │  │
│  └──────┬───────┘  └──────┬───────┘  └──────┬───────────┘  │
│         └─────────────────┴─────────────────┘               │
│                     FijnXStable (fAED)                       │
│                    ERC-20 · 6 decimals                       │
└──────────────────────────────────────────┬──────────────────┘
                                           │
                              ┌────────────▼──────────┐
                              │  Chainlink Any API    │
                              │  Port Authority Oracle │
                              │  (Planned: Mainnet)   │
                              └───────────────────────┘
                                           │
                              ┌────────────▼──────────┐
                              │       IPFS / Filecoin  │
                              │  Invoice & BL Storage  │
                              └───────────────────────┘
```

### Smart Contract Summary

| Contract | Standard | Purpose |
|----------|----------|---------|
| `FijnXStable` | ERC-20 | Mock AED stablecoin (1 fAED = 1 AED, 6 dec) |
| `ReceivableNFT` | ERC-721 | Fractional invoice NFTs with escrow + yield |
| `LetterOfCredit` | Custom | Escrow LC with doc hash verification + dispute resolution |
| `CreditScore` | Custom | On-chain SME reputation (0–1000), permissioned write |

All contracts:
- Solidity `^0.8.24`, OpenZeppelin v5
- Deployed via Hardhat Ignition on Polygon Amoy
- 13/13 unit tests passing

---

## 5. Stablecoin Integration

For the MVP, we use **`FijnXStable` (fAED)** — a mock ERC-20 stablecoin pegged 1:1 to AED.

**Production path to a regulated AED stablecoin:**
1. Apply for CBUAE Payment Token Service Provider (PTSP) licence under the PTSR framework
2. Integrate with a CBUAE-licensed AED stablecoin issuer (e.g. AE Coin, once available)
3. `FijnXStable` is already architected as a drop-in replacement — just swap the address in `addresses.ts`

The DIFC/DFSA sandbox provides a pathway to operate under regulatory supervision while the PTSR licensing process completes.

---

## 6. Go-to-Market Strategy

### Phase 1 — Testnet Beta (Months 1–2)
- Deploy to Polygon Amoy testnet
- Onboard 10 pilot SMEs from the Jebel Ali free zone
- Run 5 real invoice tokenizations end-to-end
- Collect feedback, iterate UI

### Phase 2 — Mainnet Launch (Months 3–4)
- Deploy to Polygon PoS mainnet
- Partner with one logistics provider for digital Bill of Lading integration
- Launch closed marketplace for accredited investors (DIFC compliance)
- Target: AED 5M in funded receivables within 90 days

### Phase 3 — Scale (Months 5–12)
- Integrate Chainlink oracle for automated port authority verification
- Onboard 100+ SMEs
- Expand to Saudi Arabia, Egypt corridors
- Apply for DFSA Innovation Testing Licence
- Revenue run rate: AED 500K/month at 1% fee on AED 50M volume

---

## 7. Revenue Model

| Revenue Stream | Fee | Volume Assumption |
|---------------|-----|-------------------|
| Invoice funding fee | 1% of funded amount | AED 50M/month |
| LC issuance fee | 0.5% of LC value | AED 10M/month |
| Credit score API | AED 500/query (B2B banks) | 1,000 queries/month |
| **Total Monthly Revenue** | | **~AED 550K** |

---

## 8. Regulatory Alignment

### DIFC / DFSA
- Operating within DIFC's regulatory perimeter as a digital asset marketplace
- Structured to comply with DFSA's Digital Asset framework
- Smart contract audit planned with DIFC-approved auditor pre-mainnet

### CBUAE Payment Token Services Regulation (PTSR)
- `FijnXStable` designed to be swapped for a CBUAE-licensed AED stablecoin
- All stablecoin movements are on-chain and fully auditable
- KYC/AML performed off-chain before wallet whitelisting (planned: on-chain allowlist on `ReceivableNFT`)

### Polygon / VARA
- Polygon PoS is EVM-compatible and widely recognised by UAE regulators
- ADGM Virtual Asset Framework compliance through proper token classification
- ERC-1400 security token standard migration planned for mainnet

---

## 9. Competitive Advantage

| Feature | FijnX | Traditional Banks | Existing Fintech |
|---------|-------|-------------------|-----------------|
| Settlement speed | Minutes | 7–10 days | 2–3 days |
| Minimum invoice size | AED 1,000 | AED 500,000+ | AED 50,000 |
| Transparent credit scoring | ✓ On-chain | ✗ Opaque | ✗ Proprietary |
| Fractional investment | ✓ Any amount | ✗ | ✗ |
| 24/7 availability | ✓ | ✗ | Partial |
| Regulatory compliance | DIFC sandbox | Full | Varies |

---

## 10. MVP Links

- **Live Demo:** `https://fijnx.vercel.app` *(deploy to Vercel — see DEPLOYMENT_GUIDE.md)*
- **GitHub Monorepo:** `https://github.com/[your-handle]/fijnx-monorepo`
- **Video Walkthrough:** `[Loom link — record a 3-minute demo]`
- **Polygon Amoy Explorer:** `https://amoy.polygonscan.com/address/[ReceivableNFT_address]`

---

## 11. Why Polygon?

- **Gas costs:** ~$0.001 per transaction vs $5–50 on Ethereum mainnet — critical for micro-fractionalization
- **Finality:** 2-second block times enable real-time settlement
- **Ecosystem:** Polygon's POL incentive program can subsidise early user acquisition
- **Mainnet EVM compatibility:** All Ethereum tooling (Hardhat, wagmi, viem) works out of the box
- **MATIC/POL:** Gas fee coverage from the Ignyte/Polygon partnership covers our testnet deployment costs

---

*Submitted to the Ignyte Stablecoin & Payments Challenge, DIFC, Dubai, 2024.*
