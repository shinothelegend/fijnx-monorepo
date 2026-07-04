import { getDefaultConfig } from "@rainbow-me/rainbowkit";
import { polygonAmoy, polygon } from "wagmi/chains";
import { http } from "wagmi";

export const wagmiConfig = getDefaultConfig({
  appName: "FijnX – Institutional Trade Finance",
  // Get your WalletConnect project ID at https://cloud.walletconnect.com
  projectId: process.env.NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID || "074d2d92135ed77918036c5b015d38bb",
  chains: [polygonAmoy, polygon],
  transports: {
    [polygonAmoy.id]: http("https://rpc-amoy.polygon.technology"),
    [polygon.id]: http("https://polygon-rpc.com"),
  },
  ssr: true,
});
