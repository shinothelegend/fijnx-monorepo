/**
 * Post-Deploy Setup Script
 * Run after `npx hardhat ignition deploy` to wire up contract permissions.
 *
 * Usage:
 *   npx hardhat run scripts/post-deploy.ts --network polygonAmoy
 *
 * This script:
 *   1. Mints initial fAED supply to deployer for testing
 *   2. Authorizes ReceivableNFT and LetterOfCredit to call CreditScore
 *   3. Saves deployed addresses to deployments/polygonAmoy.json
 */

import { ethers } from "hardhat";
import fs from "fs";
import path from "path";

// ⚠️ Replace these with your actual deployed addresses from Ignition output
const DEPLOYED = {
  FijnXStable: "0x0000000000000000000000000000000000000000",
  ReceivableNFT: "0x0000000000000000000000000000000000000000",
  LetterOfCredit: "0x0000000000000000000000000000000000000000",
  CreditScore: "0x0000000000000000000000000000000000000000",
};

async function main() {
  const [deployer] = await ethers.getSigners();
  console.log("Running post-deploy setup with:", deployer.address);

  // Attach to deployed contracts
  const stable = await ethers.getContractAt("FijnXStable", DEPLOYED.FijnXStable);
  const score = await ethers.getContractAt("CreditScore", DEPLOYED.CreditScore);

  // 1. Mint 10,000,000 fAED to deployer for testing
  console.log("Minting test fAED...");
  const mintAmount = ethers.parseUnits("10000000", 6); // 10M fAED
  await stable.mint(deployer.address, mintAmount);
  console.log(`  ✓ Minted ${ethers.formatUnits(mintAmount, 6)} fAED to ${deployer.address}`);

  // 2. Authorize ReceivableNFT to update CreditScore
  console.log("Authorizing ReceivableNFT on CreditScore...");
  await score.authorizeCaller(DEPLOYED.ReceivableNFT);
  console.log("  ✓ ReceivableNFT authorized");

  // 3. Authorize LetterOfCredit to update CreditScore
  console.log("Authorizing LetterOfCredit on CreditScore...");
  await score.authorizeCaller(DEPLOYED.LetterOfCredit);
  console.log("  ✓ LetterOfCredit authorized");

  // 4. Save addresses to JSON file consumed by the frontend
  const deploymentsDir = path.join(__dirname, "../deployments");
  if (!fs.existsSync(deploymentsDir)) {
    fs.mkdirSync(deploymentsDir, { recursive: true });
  }

  const networkName = (await ethers.provider.getNetwork()).name;
  const outputPath = path.join(deploymentsDir, `${networkName}.json`);
  fs.writeFileSync(outputPath, JSON.stringify(DEPLOYED, null, 2));
  console.log(`\n✓ Addresses saved to ${outputPath}`);
  console.log("\nPost-deploy setup complete!");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
