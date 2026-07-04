# FijnX Pitch Deck — Slide Outline

> Use this outline to build your slide deck in Canva, Pitch, or Google Slides.
> Each section maps to one slide. Suggested design: dark navy background, purple (#712ae2) accents, JetBrains Mono for data.

---

## Slide 1 — Title

**FijnX**
*Tokenized Trade Finance for UAE SMEs*

- Tagline: "From invoice to liquidity in minutes, not days."
- Visual: Jebel Ali Port aerial + glowing Polygon network lines
- Bottom: "Ignyte Stablecoin & Payments Challenge | DIFC, Dubai 2024"

---

## Slide 2 — The Problem (Make It Visceral)

**$2 Trillion in Locked SME Receivables Globally**

Three pain points, three data points:

1. 🔴 **40% rejection rate** — traditional banks turn away most SME trade finance applications
2. 🔴 **7–10 day LC settlement** — while ships sit idle at Jebel Ali, losing $50K/day
3. 🔴 **Zero credit portability** — every bank starts from scratch, penalising good actors

Visual: SME trapped behind a bank vault door, invoices piling up

---

## Slide 3 — Market Opportunity

**UAE Trade Finance Market: $180B annually**

- Jebel Ali Port: 15M+ TEUs/year → ~AED 500B in annual trade flows
- UAE SME sector: 580,000+ businesses, 53% of GDP
- MENA DeFi TVL: $3.2B and growing 40% YoY
- Addressable market (FijnX): AED 5B in tokenizable receivables by Year 3

Visual: UAE map with trade corridor lines (Dubai → India, Dubai → UK, Dubai → Saudi)

---

## Slide 4 — Our Solution

**FijnX: Three Products, One Platform**

| Product | What It Does | Time to Value |
|---------|-------------|---------------|
| 🟣 Receivables NFTs | Mint invoices, sell fractions to investors | 10 minutes |
| 🟣 Smart LCs | Auto-execute letters of credit on doc verification | 2 minutes |
| 🟣 Credit Score | On-chain reputation score, portable across institutions | Always-on |

Visual: Three-panel product screenshot (marketplace, LC timeline, credit score gauge)

---

## Slide 5 — How It Works (Technical, Simplified)

**One Transaction. Infinite Liquidity.**

```
SME uploads invoice
       ↓
ReceivableNFT minted on Polygon (ERC-721)
       ↓
Investors buy fractions with fAED stablecoin
       ↓
SME receives capital immediately (escrowed → released)
       ↓
On maturity: SME repays → investors get principal + yield
```

Visual: Animated flowchart (use Lottie or static version for slides)
Callout: "Settlement in under 2 seconds. Gas cost: $0.0003."

---

## Slide 6 — Live Demo

**What We Built in [X] Days**

- ✅ 4 smart contracts deployed on Polygon Amoy
- ✅ 13/13 unit tests passing
- ✅ Full Next.js frontend: Dashboard, Marketplace, Tokenization, LC, Credit Score
- ✅ RainbowKit wallet connect (MetaMask, WalletConnect)
- ✅ Real on-chain fAED transfers and NFT minting

[ SCREENSHOT of marketplace page with invoice cards ]
[ SCREENSHOT of tokenization form with "Transaction Broadcasted" state ]

Demo link: https://fijnx.vercel.app

---

## Slide 7 — Regulatory Alignment

**Built for DIFC. Ready for the World.**

| Framework | How FijnX Complies |
|-----------|-------------------|
| DFSA Digital Asset Rules | Smart contracts auditable, no anonymous actors |
| CBUAE PTSR (stablecoins) | fAED designed as drop-in for licensed AED stable |
| ADGM Virtual Asset Framework | ERC-1400 migration planned for security tokens |
| AML/KYC | Off-chain KYC gates wallet whitelisting on-chain |

Key message: "Regulation isn't a moat — it's our brand."

---

## Slide 8 — Business Model

**Simple. Scalable. Aligned with Users.**

| Stream | Fee | Year 1 Target |
|--------|-----|---------------|
| Invoice funding | 1% | AED 3M |
| LC issuance | 0.5% | AED 500K |
| Credit Score API (B2B) | AED 500/query | AED 600K |
| **Total Year 1** | | **AED 4.1M** |

Break-even: Month 8 (20 active SMEs, AED 2M monthly volume)

---

## Slide 9 — Roadmap

```
Q1 2025 ─── Testnet beta, 10 pilot SMEs, Polygon Amoy
Q2 2025 ─── Mainnet launch, DFSA Innovation Testing Licence application
Q3 2025 ─── Chainlink oracle integration, 100 SMEs
Q4 2025 ─── Secondary market for invoice fractions
2026    ─── Saudi Arabia & Egypt expansion, zkEVM migration
```

Polygon POL incentives applied to Q2 user acquisition campaign.

---

## Slide 10 — Team & Ask

**The Team**

- [Name] — Lead Dev: 3+ years Solidity, ex-[Company]
- [Name] — Business: Trade finance background, MENA networks
- [Name] — Design: ex-[Fintech/Design Studio]

**What We're Asking For**

- ✅ Gas fee coverage (Polygon Amoy deployment + mainnet launch)
- ✅ DIFC sandbox access (regulatory guidance + innovation licence)
- ✅ POL incentives for first 1,000 transactions
- ✅ Mentorship from DIFC's trade finance network

"Give us access to 10 Jebel Ali SMEs and we'll prove the model."

---

## Appendix A — Token Economics

- `fAED`: 1:1 AED peg, 6 decimals, ERC-20
- Minted by platform admin (MVP) / CBUAE-licensed custodian (production)
- No speculative tokenomics — utility-only stablecoin

## Appendix B — Smart Contract Addresses (Amoy Testnet)

```
FijnXStable:    0x[fill after deployment]
ReceivableNFT:  0x[fill after deployment]
LetterOfCredit: 0x[fill after deployment]
CreditScore:    0x[fill after deployment]
```
