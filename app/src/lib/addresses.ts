/**
 * Deployed contract addresses.
 * After running `npx hardhat ignition deploy ./ignition/modules/FijnX.ts --network polygonAmoy`
 * in the contracts/ folder, replace these with your actual deployed addresses.
 */
export const addresses = {
  stable:        "0x0000000000000000000000000000000000000000" as `0x${string}`,
  receivable:    "0x0000000000000000000000000000000000000000" as `0x${string}`,
  letterOfCredit:"0x0000000000000000000000000000000000000000" as `0x${string}`,
  creditScore:   "0x0000000000000000000000000000000000000000" as `0x${string}`,
} as const;
