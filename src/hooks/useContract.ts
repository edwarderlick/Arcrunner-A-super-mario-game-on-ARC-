import { useWriteContract, useWaitForTransactionReceipt } from "wagmi";
import { arcRunnerABI } from "../config/contractABI";

const CONTRACT_ADDRESS = import.meta.env.VITE_ARC_CONTRACT_ADDRESS;

export function useContract() {
  const {
    writeContract,
    data: txHash,
    error: writeError,
    isPending: isWritePending,
  } = useWriteContract();

  const { isLoading: isConfirming, isSuccess: isConfirmed } =
    useWaitForTransactionReceipt({
      hash: txHash,
    });

  const submitScoreOnchain = (
    score: number,
    coins: number,
    duration: number
  ) => {
    if (!CONTRACT_ADDRESS || CONTRACT_ADDRESS.trim() === "") {
      console.log("Skipping onchain submission, no contract address provided.");
      return;
    }

    writeContract({
      address: CONTRACT_ADDRESS as `0x${string}`,
      abi: arcRunnerABI,
      functionName: "submitScore",
      args: [BigInt(score), BigInt(coins), BigInt(duration)],
    });
  };

  return {
    submitScoreOnchain,
    isPending: isWritePending || isConfirming,
    isSuccess: isConfirmed,
    txHash,
    error: writeError,
  };
}
