/**
 * Export ABIs to a shared location consumed by the app/
 * Run this after `npx hardhat compile`
 *
 * Usage: npx hardhat run scripts/export-abis.ts
 */
import fs from "fs";
import path from "path";

const CONTRACTS = ["FijnXStable", "ReceivableNFT", "LetterOfCredit", "CreditScore"];
const ARTIFACTS_DIR = path.join(__dirname, "../artifacts/contracts");
const OUTPUT_DIR = path.join(__dirname, "../../app/src/lib/abis");

function main() {
  if (!fs.existsSync(OUTPUT_DIR)) {
    fs.mkdirSync(OUTPUT_DIR, { recursive: true });
  }

  const allAbis: Record<string, unknown[]> = {};

  for (const name of CONTRACTS) {
    const artifactPath = path.join(ARTIFACTS_DIR, `${name}.sol/${name}.json`);
    if (!fs.existsSync(artifactPath)) {
      console.warn(`⚠️  Artifact not found for ${name} – did you run hardhat compile?`);
      continue;
    }
    const artifact = JSON.parse(fs.readFileSync(artifactPath, "utf-8"));
    allAbis[name] = artifact.abi;

    // Also write individual file
    fs.writeFileSync(
      path.join(OUTPUT_DIR, `${name}.json`),
      JSON.stringify(artifact.abi, null, 2)
    );
    console.log(`✓ Exported ABI: ${name}`);
  }

  // Write combined file
  fs.writeFileSync(
    path.join(OUTPUT_DIR, "index.json"),
    JSON.stringify(allAbis, null, 2)
  );
  console.log("\n✓ All ABIs exported to app/src/lib/abis/");
}

main();
