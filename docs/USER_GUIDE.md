# FijnX User Guide

## For SMEs (Invoice Sellers)

### Getting Started
1. Go to https://fijnx.vercel.app
2. Click "Connect Wallet" — use MetaMask on Polygon Amoy network
3. Your on-chain credit score initialises at 300 (base tier)

### Tokenizing an Invoice
1. Navigate to **Tokenization** in the top nav
2. Fill in:
   - **Invoice Amount (fAED):** Face value of your outstanding receivable
   - **Annual Yield (bps):** What you'll pay investors (945 = 9.45% APY)
   - **Maturity (Days):** When you'll repay (e.g. 42 for net-42 terms)
   - **Company Name:** Your trading name shown to investors
3. Upload your invoice PDF — it's stored on IPFS, the hash goes on-chain
4. Click **"Mint & List on Marketplace"** and confirm in MetaMask
5. Your invoice NFT is now live in the marketplace for investors to fund

### Receiving Capital
- As investors buy fractions, fAED accumulates in the smart contract
- **When 100% funded**, the full amount auto-transfers to your wallet instantly
- No manual claim required

### Repaying Investors
1. Approve the ReceivableNFT contract to spend `(principal + yield)` fAED from your wallet
2. Call `settleInvoice(tokenId)` — or use the "Settle" button (coming soon)
3. Each investor is repaid automatically, proportional to their stake
4. Your credit score increases by +10 per settlement

---

## For Investors (Fraction Buyers)

### Finding Opportunities
1. Go to **Marketplace**
2. Browse invoice cards — each shows:
   - Company name and sector badge
   - Yield (APY), face value, maturity, funding progress
   - Fijn Score (on-chain credit rating)
3. Use filters: Yield: High to Low, Maturity: < 60 Days, Score: A+ Only

### Investing
1. Click **"Invest Now"** on any invoice card
2. The contract calls `buyFraction(tokenId, amount)` — transferring fAED from your wallet
3. Confirm in MetaMask
4. Your stake is recorded on-chain. No NFT minted for the buyer — just a mapping entry

### Receiving Returns
- When the SME calls `settleInvoice()`, your share of principal + prorated yield lands in your wallet automatically
- No claim step needed

---

## For Trade Partners (LC Users)

### Opening a Letter of Credit
1. Go to **Letter of Credit**
2. Under "Open a New Letter of Credit":
   - **Seller Address:** Your counterparty's Polygon wallet
   - **Amount:** Payment value in fAED
   - **Validity:** Days until LC expires
   - **Description:** e.g. "Electronics Import — Batch #42"
3. Approve fAED spending, then confirm in MetaMask
4. Funds are escrowed — your counterparty can now ship

### Submitting Shipping Documents (Seller)
1. After shipping, get the LC ID from your buyer (or from `getSellerLCs(yourAddress)`)
2. Under "Submit Shipping Documents":
   - **LC ID:** The bytes32 identifier
   - **Document Content:** Your Bill of Lading reference (will be hashed on-chain)
3. Confirm in MetaMask
4. The platform verifier confirms the hash → payment releases automatically

### Disputes
- Either party can call `raiseDispute()` if there's a disagreement
- Platform admin reviews evidence and calls `resolveDispute()` to release or refund

---

## Understanding Your Credit Score

Your score on `/score`:

| Score | Band | What It Means |
|-------|------|--------------|
| 800–1000 | AAA / AA+ | Tier 1 Institutional — best rates, largest invoice limits |
| 600–799 | A / BBB | Verified SME — standard access |
| 400–599 | BB / B+ | Developing — higher yield expected by investors |
| 0–399 | Unrated | New user — limited marketplace access |

**Improve your score by:**
- Repaying invoices on time (+10 per repayment)
- Repaying large invoices (bonus points for high AED volumes)
- Issuing more invoices (+2 per issuance, capped at 600 before repayment)
- Completing KYC (admin score boost, planned)
