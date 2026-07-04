# FijnX — Tokenized Trade Finance on Polygon

> **Ignyte Stablecoin & Payments Challenge** | DIFC, Dubai  
> *"SME Trade Finance Is Broken" — Track*

FijnX is the world's first DIFC-regulated tokenized trade finance marketplace.
SMEs convert invoices into fractional NFTs, investors buy stakes for 8–13% APY,
and Letters of Credit settle in minutes instead of days — all on Polygon.

---

## Repository Structure

```
fijnx-monorepo/
├── contracts/          ← Hardhat project: 4 Solidity contracts + tests + deployment
│   ├── contracts/
│   │   ├── FijnXStable.sol       ERC-20 mock AED stablecoin
│   │   ├── ReceivableNFT.sol     Fractional invoice NFTs with escrow + yield
│   │   ├── LetterOfCredit.sol    Smart LCs with doc verification + dispute resolution
│   │   └── CreditScore.sol       On-chain 0-1000 reputation score per SME wallet
│   ├── ignition/modules/FijnX.ts Hardhat Ignition deployment module
│   ├── test/FijnX.test.ts        13 unit tests (all passing)
│   └── scripts/                  Post-deploy setup + ABI export
│
├── app/                ← Next.js 14 frontend
│   └── src/
│       ├── app/
│       │   ├── dashboard/        Overview: score, receivables, LC stats, activity
│       │   ├── marketplace/      Invoice grid + hero banner + yield chart
│       │   ├── tokenization/     Mint Invoice NFT form
│       │   ├── lc/               LC management + timeline + portfolio
│       │   └── score/            On-chain credit score visualisation
│       ├── components/           TopNav, SideNav, Footer
│       └── lib/
│           ├── contracts.ts      Unified ABI + address exports
│           ├── addresses.ts      Deployed contract addresses (update after deploy)
│           ├── wagmi.ts          wagmi config for Polygon Amoy + Mainnet
│           └── abis/             Compiled ABI JSON files (from contracts/artifacts)
│
└── docs/               ← Ignyte submission package
    ├── IGNYTE_SUBMISSION.md   Full challenge submission
    ├── ARCHITECTURE.md        Technical deep-dive
    ├── DEPLOYMENT_GUIDE.md    Step-by-step deploy guide
    ├── PITCH_DECK.md          10-slide pitch outline
    ├── REGULATORY_ALIGNMENT.md CBUAE, DFSA, ADGM compliance
    └── USER_GUIDE.md          SME / investor / LC user flows
```

---

## Quick Start

### 1. Install Dependencies

```bash
# Contracts
cd contracts && npm install

# Frontend
cd ../app && npm install --legacy-peer-deps
```

### 2. Compile & Test Contracts

```bash
cd contracts
npx hardhat compile
npx hardhat test
# Expected: 13 passing
```

### 3. Deploy to Polygon Amoy Testnet

```bash
# Set your private key
cp contracts/.env.example contracts/.env
# Edit contracts/.env: PRIVATE_KEY=0x...

# Deploy all 4 contracts
cd contracts
npx hardhat ignition deploy ./ignition/modules/FijnX.ts --network polygonAmoy
```

### 4. Update Contract Addresses

Copy the deployed addresses into `app/src/lib/addresses.ts`.

### 5. Run the Frontend

```bash
cd app
cp .env.example .env.local
# Edit .env.local: NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID=...

npm run dev
# Open http://localhost:3000
```

### 6. Deploy to Vercel

```bash
cd app
npx vercel --prod
```

---

## Smart Contracts — Verified Results

| Check | Result |
|-------|--------|
| Solidity compilation | ✅ 0 errors (0.8.28, OpenZeppelin v5, evm=cancun) |
| Unit tests | ✅ 13/13 passing |
| TypeScript (app) | ✅ 0 errors (tsc --noEmit) |

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Blockchain | Polygon PoS (Amoy testnet → Mainnet) |
| Smart Contracts | Solidity 0.8.28, OpenZeppelin v5, Hardhat |
| Deployment | Hardhat Ignition |
| Frontend | Next.js 14, TypeScript, Tailwind CSS |
| Web3 | wagmi v2, viem, RainbowKit |
| Wallet | MetaMask, WalletConnect |
| Storage | IPFS (Pinata/Web3.Storage) |
| Oracle (planned) | Chainlink Any API |

---

## Live Links

- **Demo:** https://fijnx.vercel.app *(deploy via Step 6)*
- **Polygon Amoy Explorer:** https://amoy.polygonscan.com
- **Faucet:** https://faucet.polygon.technology

---

## Documentation

See the [`docs/`](./docs/README.md) folder for the complete Ignyte submission package,
architecture diagrams, deployment guide, pitch deck, and regulatory analysis.

---

## License

MIT — see [LICENSE](./LICENSE)

---

*Built for the Ignyte Stablecoin & Payments Challenge, DIFC, Dubai, 2024.*  
*Powered by Polygon. Regulated by DFSA.*
