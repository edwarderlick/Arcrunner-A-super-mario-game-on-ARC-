import { ethers } from "hardhat";

async function main() {
  const ArcRunner = await ethers.getContractFactory("ArcRunner");
  const arcRunner = await ArcRunner.deploy();
  await arcRunner.waitForDeployment();
  const address = await arcRunner.getAddress();
  console.log("Contract deployed to:", address);
  console.log("Add this to .env.local:");
  console.log("VITE_ARC_CONTRACT_ADDRESS=" + address);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});