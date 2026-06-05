import { getDefaultConfig } from "@rainbow-me/rainbowkit";
import { arcTestnet } from "./arcChain";

export const wagmiConfig = getDefaultConfig({
  appName: "ArcRunner",
  projectId: import.meta.env.VITE_WALLETCONNECT_PROJECT_ID || "YOUR_PROJECT_ID",
  chains: [arcTestnet],
});
