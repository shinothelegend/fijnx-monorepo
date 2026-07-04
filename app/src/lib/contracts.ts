/**
 * Central contracts configuration.
 * Imports ABIs from the compiled contracts artifacts and exports
 * a unified object for use across all pages and hooks.
 */
import FijnXStableAbi from "./abis/FijnXStable.json";
import ReceivableNFTAbi from "./abis/ReceivableNFT.json";
import LetterOfCreditAbi from "./abis/LetterOfCredit.json";
import CreditScoreAbi from "./abis/CreditScore.json";
import { addresses } from "./addresses";

export const contracts = {
  stable: {
    address: addresses.stable,
    abi: FijnXStableAbi,
  },
  receivable: {
    address: addresses.receivable,
    abi: ReceivableNFTAbi,
  },
  letterOfCredit: {
    address: addresses.letterOfCredit,
    abi: LetterOfCreditAbi,
  },
  creditScore: {
    address: addresses.creditScore,
    abi: CreditScoreAbi,
  },
} as const;

export { addresses };
export {
  FijnXStableAbi,
  ReceivableNFTAbi,
  LetterOfCreditAbi,
  CreditScoreAbi,
};
