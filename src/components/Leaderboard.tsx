import React, { useEffect, useState } from "react";
import { supabase } from "../config/supabase";
import { Player } from "../types";

interface LeaderboardProps {
  currentUser?: string;
}

export function Leaderboard({ currentUser }: LeaderboardProps) {
  const [leaders, setLeaders] = useState<Player[]>([]);

  useEffect(() => {
    fetchLeaders();

    // Subscribe to realtime changes
    const channel = supabase
      .channel("players_changes")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "players" },
        () => {
          fetchLeaders();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const fetchLeaders = async () => {
    try {
      const { data } = await supabase
        .from("players")
        .select("*")
        .order("best_score", { ascending: false })
        .limit(10);

      if (data) setLeaders(data as Player[]);
    } catch (err) {
      console.error("Supabase leaderboard fetch error:", err);
    }
  };

  return (
    <div className="w-full bg-[#FFA500] p-4 z-30 font-press-start text-black">
      <div className="flex items-center justify-center mb-6 pt-2">
        <h3
          className="text-sm font-bold uppercase tracking-widest text-[#E52521] text-shadow"
          style={{ textShadow: "2px 2px 0px #000" }}
        >
          HIGH SCORES
        </h3>
      </div>

      <div className="space-y-4 font-bold max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
        {leaders.map((p, i) => (
          <div
            key={p.wallet_address}
            className={`flex items-center justify-between text-[10px] sm:text-xs overflow-hidden ${
              p.wallet_address === currentUser
                ? "bg-white p-2 border-[3px] border-black shadow-[2px_2px_0_#000]"
                : "p-1"
            }`}
          >
            <span
              className={`truncate mr-2 ${
                i === 0
                  ? "text-[#E52521] animate-pulse drop-shadow-[1px_1px_0_#000]"
                  : "text-black"
              }`}
            >
              {i + 1}. {p.x_username.substring(0, 10).toUpperCase()}
            </span>
            <span
              className={`${
                i === 0
                  ? "text-[#E52521] drop-shadow-[1px_1px_0_#000]"
                  : "text-black"
              } flex-shrink-0`}
            >
              {p.best_score.toString().padStart(6, "0")}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
