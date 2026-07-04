# FijnX Deployment Guide

Complete step-by-step guide to deploy FijnX from zero to live on Polygon Amoy testnet,
then push the frontend to Vercel.

---

## Prerequisites

| Tool | Version | Install |
|------|---------|---------|
| Node.js | 20.x LTS | https://nodejs.org |
| npm | 10.x | bundled with Node |
| Git | any | https://git-scm.com |
| MetaMask | latest | https://metamask.io |

---

## Step 1 — Clone & Install

```bash
git clone https://github.com/[your-handle]/fijnx-monorepo.git
cd fijnx-monorepo

# Install contracts dependencies
cd contracts
npm install

# Install frontend dependencies
cd ../app
npm install --legacy-peer-deps
```

---

## Step 2 — Get Testnet POL (Polygon Amoy)

1. Add Polygon Amoy to MetaMask:
   - Network name: `Polygon Amoy`
   - RPC URL: `https://rpc-amoy.polygon.technology`
   - Chain ID: `80002`
   - Currency: `MATIC`
   - Explorer: `https://amoy.polygonscan.com`

2. Get free testnet POL from the faucet:
   - https://faucet.polygon.technology/ (select "Amoy")
   - Or https://www.alchemy.com/faucets/polygon-amoy

---

## Step 3 — Configure Environment

```bash
# In contracts/
cp .env.example .env
```

Edit `contracts/.env`:
```
PRIVATE_KEY=0xYOUR_WALLET_PRIVATE_KEY
POLYGONSCAN_API_KEY=YOUR_POLYGONSCAN_API_KEY  # from polygonscan.com/apis
```

> ⚠️ Never commit your `.env` file. It's already in `.gitignore`.

---

## Step 4 — Compile & Test Contracts

```bash
cd contracts
npx hardhat compile     # Compiles all 4 contracts
npx hardhat test        # Runs 13 unit tests — all should pass
```

Expected output:
```
  FijnX Suite
    FijnXStable
      ✔ should have correct name and symbol
      ✔ should mint to target address (owner only)
      ✔ should reject mint from non-owner
    ReceivableNFT
      ✔ should mint an invoice NFT with correct data
      ✔ should allow investors to buy fractions and fully fund an invoice
      ✔ should settle invoice and repay investors with yield
      ✔ should reject overfunding
    LetterOfCredit
      ✔ should create an LC and escrow funds
      ✔ should allow seller to submit docs and release payment
      ✔ should refund buyer if LC expires without docs
    CreditScore
      ✔ should increase score on on-time repayment
      ✔ should decrease score on late repayment
      ✔ should return correct score band labels

  13 passing (2s)
```

---

## Step 5 — Deploy to Polygon Amoy

```bash
cd contracts
npx hardhat ignition deploy ./ignition/modules/FijnX.ts --network polygonAmoy
```

The output will look like:
```
Deploying [ FijnXModule ]
Hardhat Ignition 🚀

Deploying with account: 0xYourAddress

FijnXModule#FijnXStable   - 0xAAAA...
FijnXModule#ReceivableNFT  - 0xBBBB...
FijnXModule#LetterOfCredit - 0xCCCC...
FijnXModule#CreditScore    - 0xDDDD...

Successfully deployed FijnXModule
```

**Copy these addresses!** You'll need them in the next steps.

---

## Step 6 — Run Post-Deploy Setup

Edit `contracts/scripts/post-deploy.ts` and replace the placeholder addresses:

```typescript
const DEPLOYED = {
  FijnXStable:    "0xAAAA...",   // from Step 5
  ReceivableNFT:  "0xBBBB...",
  LetterOfCredit: "0xCCCC...",
  CreditScore:    "0xDDDD...",
};
```

Then run:
```bash
npx hardhat run scripts/post-deploy.ts --network polygonAmoy
```

This will:
- Mint 10,000,000 fAED to your deployer wallet for testing
- Authorize ReceivableNFT + LetterOfCredit to update CreditScore
- Save addresses to `deployments/polygonAmoy.json`

---

## Step 7 — Update Frontend Contract Addresses

Edit `app/src/lib/addresses.ts`:

```typescript
export const addresses = {
  stable:         "0xAAAA...",  // FijnXStable
  receivable:     "0xBBBB...",  // ReceivableNFT
  letterOfCredit: "0xCCCC...",  // LetterOfCredit
  creditScore:    "0xDDDD...",  // CreditScore
};
```

---

## Step 8 — Configure Frontend Environment

```bash
cd app
cp .env.example .env.local
```

Edit `app/.env.local`:
```
NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID=your_project_id
# Get yours free at https://cloud.walletconnect.com (takes 30 seconds)

NEXT_PUBLIC_STABLE_ADDRESS=0xAAAA...
NEXT_PUBLIC_RECEIVABLE_ADDRESS=0xBBBB...
NEXT_PUBLIC_LC_ADDRESS=0xCCCC...
NEXT_PUBLIC_SCORE_ADDRESS=0xDDDD...
```

---

## Step 9 — Run Locally

```bash
cd app
npm run dev
```

Open http://localhost:3000. Connect MetaMask (switch to Polygon Amoy network).

---

## Step 10 — Deploy Frontend to Vercel

```bash
# Install Vercel CLI
npm install -g vercel

# From the app/ directory
cd app
vercel

# Follow prompts:
# - Link to your Vercel account
# - Set project name: fijnx
# - Root directory: . (current)
# - Override build command: No

# Set environment variables in Vercel dashboard:
# NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID
# NEXT_PUBLIC_STABLE_ADDRESS
# ... etc

vercel --prod  # Deploy to production
```

Your app will be live at: `https://fijnx.vercel.app`

---

## Step 11 — Verify Contracts on Polygonscan (Optional but Recommended)

```bash
cd contracts

npx hardhat verify --network polygonAmoy 0xAAAA... 
# FijnXStable (no constructor args)

npx hardhat verify --network polygonAmoy 0xBBBB... "0xAAAA..."
# ReceivableNFT (pass FijnXStable address as arg)

npx hardhat verify --network polygonAmoy 0xCCCC... "0xAAAA..."
# LetterOfCredit

npx hardhat verify --network polygonAmoy 0xDDDD...
# CreditScore
```

Verified contracts appear with a ✓ green checkmark on Polygonscan.

---

## Testing the Full Flow

### Test Invoice Tokenization
1. Connect wallet to http://localhost:3000
2. Go to `/tokenization`
3. Enter: Amount=`10000`, Yield=`945` (=9.45%), Maturity=`42`, Company=`Test Corp`
4. Upload any PDF
5. Click "Mint & List on Marketplace"
6. Confirm in MetaMask
7. View the invoice at `/marketplace`

### Test Letter of Credit
1. Go to `/lc`
2. "Open a New Letter of Credit"
3. Enter seller address (a second wallet), amount, days
4. Approve fAED spending when prompted
5. Confirm in MetaMask — funds are escrowed
6. Switch to seller wallet, submit document hash
7. Admin calls `verifyDocuments()` — payment releases automatically

### Test Credit Score
1. After any repayment, go to `/score`
2. Your on-chain score is fetched live from CreditScore.sol

---

## Troubleshooting

| Issue | Fix |
|-------|-----|
| "Insufficient POL for gas" | Get testnet tokens from https://faucet.polygon.technology |
| "Contract not found" | Ensure addresses in `addresses.ts` match your deployment |
| "User rejected transaction" | Make sure MetaMask is on Polygon Amoy (chainId 80002) |
| Build error: `Cannot find module` | Run `npm install --legacy-peer-deps` in `app/` |
| Hardhat compile error | Ensure Solidity version is `0.8.28` in `hardhat.config.ts` |
| WalletConnect modal not opening | Set a valid `NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID` |
