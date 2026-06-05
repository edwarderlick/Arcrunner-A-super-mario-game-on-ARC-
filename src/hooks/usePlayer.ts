import { useState, useCallback } from "react";
import { supabase } from "../config/supabase";
import { Player } from "../types";

export function usePlayer(walletAddress: string | undefined) {
  const [player, setPlayer] = useState<Player | null>(null);
  const [loading, setLoading] = useState(false);

  const fetchPlayer = useCallback(async () => {
    if (!walletAddress) {
      setPlayer(null);
      return;
    }
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from("players")
        .select("*")
        .eq("wallet_address", walletAddress)
        .maybeSingle();

      if (!error && data) {
        setPlayer(data as Player);
      } else {
        setPlayer(null);
      }
    } catch (err) {
      console.error("Supabase fetch error:", err);
      setPlayer(null);
    } finally {
      setLoading(false);
    }
  }, [walletAddress]);

  const createPlayer = async (username: string) => {
    if (!walletAddress) return null;
    try {
      const { data, error } = await supabase
        .from("players")
        .insert({ wallet_address: walletAddress, x_username: username })
        .select()
        .single();

      if (!error && data) {
        setPlayer(data as Player);
        return data;
      }
      throw new Error(error?.message || "Failed to create player");
    } catch (err: any) {
      console.error("Supabase create error:", err);
      // Fallback for unconfigured supabase
      const localPlayer: Player = {
        wallet_address: walletAddress,
        x_username: username,
        best_score: 0,
        total_games: 0,
        total_coins: 0,
      };
      setPlayer(localPlayer);
      return localPlayer;
    }
  };

  const updateStats = async (score: number, coins: number) => {
    if (!player) return;

    const isNewBest = score > player.best_score;

    try {
      await supabase
        .from("players")
        .update({
          best_score: isNewBest ? score : player.best_score,
          total_games: player.total_games + 1,
          total_coins: player.total_coins + coins,
        })
        .eq("wallet_address", player.wallet_address);
    } catch (e) {
      console.error("Supabase update stats error:", e);
    }

    setPlayer((prev) =>
      prev
        ? {
            ...prev,
            best_score: isNewBest ? score : prev.best_score,
            total_games: prev.total_games + 1,
            total_coins: prev.total_coins + coins,
          }
        : null
    );
  };

  const recordSession = async (
    score: number,
    coins: number,
    duration: number,
    powerups: number,
    txHash?: string
  ) => {
    if (!player) return;
    try {
      await supabase.from("game_sessions").insert({
        wallet_address: player.wallet_address,
        x_username: player.x_username,
        score,
        coins_collected: coins,
        duration_seconds: duration,
        powerups_used: powerups,
        tx_hash: txHash,
      });
    } catch (e) {
      console.error("Supabase record session error:", e);
    }
  };

  return {
    player,
    loading,
    fetchPlayer,
    createPlayer,
    updateStats,
    recordSession,
  };
}
