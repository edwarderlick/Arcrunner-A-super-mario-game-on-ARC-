import React from "react";
import { Leaderboard } from "./Leaderboard";

interface GameOverProps {
  score: number;
  coins: number;
  duration: number;
  bestScore: number;
  onPlayAgain: () => void;
  onSubmitOnchain: () => void;
  isSubmitting: boolean;
  isOnArc: boolean;
  walletAddress: string;
  switchError?: string;
}

export function GameOver({
  score,
  coins,
  duration,
  bestScore,
  onPlayAgain,
  onSubmitOnchain,
  isSubmitting,
  isOnArc,
  walletAddress,
  switchError,
}: GameOverProps) {
  const isNewBest = score > bestScore;
  const appUrl = window.location.href;
  const tweetText = `I scored ${score} on ArcRunner! 🎮 Play at ${appUrl} #ArcRunner #Web3 #ArcTestnet`;
  const intentUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(tweetText)}`;

  const btnBase: React.CSSProperties = {
    width: "100%",
    border: "4px solid #000",
    fontSize: 11,
    letterSpacing: "2px",
    padding: "13px 8px",
    cursor: "pointer",
    fontFamily: "'Press Start 2P', monospace",
    transition: "all 0.1s",
    textAlign: "center",
  };

  return (
    // Full overlay — fills the entire canvas frame
    <div
      className="absolute inset-0 z-40"
      style={{
        background: "rgba(0,0,0,0.86)",
        backdropFilter: "blur(6px)",
        display: "flex",
        flexDirection: "row",
      }}
    >
      {/* ── LEFT PANEL — score + actions ── */}
      <div
        style={{
          flex: "0 0 52%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          padding: "24px 32px",
          borderRight: "4px solid #000",
          background: "linear-gradient(160deg, #1e3aaa 0%, #122880 100%)",
          position: "relative",
          overflow: "hidden",
        }}
      >
        {/* Racing stripe top accent */}
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            height: 8,
            background:
              "repeating-linear-gradient(90deg, #E52521 0, #E52521 24px, #000 24px, #000 26px)",
          }}
        />

        <h1
          style={{
            fontSize: "clamp(22px, 3.5vw, 42px)",
            color: "#fff",
            letterSpacing: "4px",
            textShadow:
              "4px 4px 0 #E52521, -2px -2px 0 #000, 4px -2px 0 #000, -2px 4px 0 #000",
            marginBottom: 20,
            marginTop: 6,
            textAlign: "center",
          }}
        >
          GAME OVER
        </h1>

        {/* Stats table */}
        <div
          style={{
            width: "100%",
            maxWidth: 340,
            display: "flex",
            flexDirection: "column",
            gap: 10,
            marginBottom: 16,
            background: "rgba(0,0,0,0.35)",
            border: "3px solid rgba(255,255,255,0.1)",
            padding: "14px 18px",
          }}
        >
          {[
            { label: "FINAL SCORE", value: score.toLocaleString(), color: "#FBD000", size: 20 },
            { label: "COINS", value: `🪙 ${coins}`, color: "#FBD000", size: 14 },
            { label: "TIME", value: `${duration}s`, color: "#fff", size: 14 },
            { label: "BEST SCORE", value: bestScore.toLocaleString(), color: "#00d4ff", size: 14 },
          ].map((stat) => (
            <div
              key={stat.label}
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                borderBottom: "2px dashed rgba(255,255,255,0.12)",
                paddingBottom: 8,
              }}
            >
              <span
                style={{
                  fontSize: 8,
                  color: "rgba(255,255,255,0.55)",
                  letterSpacing: "1px",
                }}
              >
                {stat.label}
              </span>
              <span
                style={{
                  fontSize: stat.size,
                  color: stat.color,
                  textShadow: `0 0 8px ${stat.color}55`,
                  letterSpacing: "2px",
                }}
              >
                {stat.value}
              </span>
            </div>
          ))}
        </div>

        {/* New best badge */}
        {isNewBest && (
          <div
            className="animate-bounce"
            style={{
              background: "#FBD000",
              border: "3px solid #000",
              boxShadow: "3px 3px 0 #000",
              color: "#000",
              fontSize: 9,
              letterSpacing: "2px",
              padding: "7px 14px",
              marginBottom: 12,
              width: "100%",
              maxWidth: 340,
              textAlign: "center",
            }}
          >
            ★ NEW HIGH SCORE! ★
          </div>
        )}

        {/* Error */}
        {switchError && (
          <div
            style={{
              fontSize: 7,
              color: "#FF2D78",
              marginBottom: 10,
              textAlign: "center",
              background: "rgba(255,45,120,0.1)",
              border: "1px solid #FF2D78",
              padding: "6px 10px",
              lineHeight: 2,
              width: "100%",
              maxWidth: 340,
            }}
          >
            {switchError}
          </div>
        )}

        {/* Buttons */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 10,
            width: "100%",
            maxWidth: 340,
          }}
        >
          <button
            onClick={onPlayAgain}
            style={{
              ...btnBase,
              background: "#00A800",
              color: "#fff",
              boxShadow: "0 5px 0 #005200, 3px 8px 0 #000",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = "#FBD000";
              e.currentTarget.style.color = "#000";
              e.currentTarget.style.transform = "translateY(2px)";
              e.currentTarget.style.boxShadow = "0 3px 0 #886600, 1px 5px 0 #000";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = "#00A800";
              e.currentTarget.style.color = "#fff";
              e.currentTarget.style.transform = "translateY(0)";
              e.currentTarget.style.boxShadow = "0 5px 0 #005200, 3px 8px 0 #000";
            }}
          >
            PLAY AGAIN
          </button>

          <button
            onClick={onSubmitOnchain}
            disabled={isSubmitting}
            style={{
              ...btnBase,
              background: isSubmitting ? "#555" : "#FFA500",
              color: isSubmitting ? "#888" : "#000",
              boxShadow: isSubmitting
                ? "none"
                : "0 5px 0 #886600, 3px 8px 0 #000",
              opacity: isSubmitting ? 0.6 : 1,
              cursor: isSubmitting ? "not-allowed" : "pointer",
            }}
            onMouseEnter={(e) => {
              if (!isSubmitting) {
                e.currentTarget.style.background = "#fff";
                e.currentTarget.style.transform = "translateY(2px)";
                e.currentTarget.style.boxShadow = "0 3px 0 #666, 1px 5px 0 #000";
              }
            }}
            onMouseLeave={(e) => {
              if (!isSubmitting) {
                e.currentTarget.style.background = "#FFA500";
                e.currentTarget.style.transform = "translateY(0)";
                e.currentTarget.style.boxShadow = "0 5px 0 #886600, 3px 8px 0 #000";
              }
            }}
          >
            {isSubmitting
              ? "⏳ SYNCING..."
              : isOnArc
              ? "⛓ SAVE SCORE ONCHAIN"
              : "⚡ SWITCH & SAVE ONCHAIN"}
          </button>

          <a
            href={intentUrl}
            target="_blank"
            rel="noreferrer"
            style={{
              fontSize: 9,
              textAlign: "center",
              color: "#00d4ff",
              textDecoration: "underline",
              letterSpacing: "1px",
              fontFamily: "'Press Start 2P', monospace",
              marginTop: 2,
            }}
          >
            POST TO X ↗
          </a>
        </div>
      </div>

      {/* ── RIGHT PANEL — leaderboard ── */}
      <div
        style={{
          flex: "0 0 48%",
          display: "flex",
          flexDirection: "column",
          overflow: "hidden",
          background: "#FFA500",
        }}
      >
        <Leaderboard currentUser={walletAddress} />
      </div>
    </div>
  );
}