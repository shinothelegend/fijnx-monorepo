import { buildModule } from "@nomicfoundation/hardhat-ignition/modules";

/**
 * FijnX Deployment Module
 *
 * Deploys all four FijnX contracts to Polygon in order:
 *   1. FijnXStable   – mock AED stablecoin (no deps)
 *   2. ReceivableNFT – fractional invoice NFTs (needs stablecoin)
 *   3. LetterOfCredit – smart LCs (needs stablecoin)
 *   4. CreditScore    – on-chain reputation (no deps)
 *
 * After deployment, use the post-deploy script to wire up authorizations.
 */
const FijnXModule = buildModule("FijnXModule", (m) => {
  // 1. Deploy the mock AED stablecoin
  const stable = m.contract("FijnXStable");

  // 2. Deploy ReceivableNFT (depends on stablecoin address)
  const receivable = m.contract("ReceivableNFT", [stable]);

  // 3. Deploy LetterOfCredit (depends on stablecoin address)
  const lc = m.contract("LetterOfCredit", [stable]);

  // 4. Deploy CreditScore (standalone)
  const score = m.contract("CreditScore");

  return { stable, receivable, lc, score };
});

export default FijnXModule;
