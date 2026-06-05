import React, { useEffect, useState } from "react";
import { useSwitchChain } from "wagmi";
import { arcTestnet } from "../config/arcChain";

export function WrongNetworkModal() {
  const { switchChain, isPending } = useSwitchChain();
  const [blink, setBlink] = useState(true);

  useEffect(() => {
    const interval = setInterval(() => setBlink((b) => !b), 600);
    return () => clearInterval(interval);
  }, []);

  const handleSwitch = () => {
    switchChain({ chainId: arcTestnet.id });
  };

  return (
    <div
      className="fixed inset-0 flex flex-col items-center justify-center z-50 p-4"
      style={{
        background: "linear-gradient(180deg, #070714 0%, #0f0f2d 60%, #070714 100%)",
        fontFamily: "'Press Start 2P', monospace",
      }}
    >
      {/* Scanline overlay */}
      <div
        className="pointer-events-none fixed inset-0 z-10"
        style={{
          background:
            "repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,0,0,0.08) 2px, rgba(0,0,0,0.08) 4px)",
        }}
      />

      {/* Star particles */}
      {[...Array(20)].map((_, i) => (
        <div
          key={i}
          className="pointer-events-none fixed rounded-full"
          style={{
            width: i % 3 === 0 ? 3 : 2,
            height: i % 3 === 0 ? 3 : 2,
            background: i % 4 === 0 ? "#00d4ff" : "#ffffff",
            top: `${Math.sin(i * 137.5) * 50 + 50}%`,
            left: `${Math.cos(i * 137.5) * 50 + 50}%`,
            opacity: 0.4 + (i % 3) * 0.2,
          }}
        />
      ))}

      {/* Main card */}
      <div
        className="relative z-20 w-full max-w-lg"
        style={{
          border: "4px solid #FF2D78",
          boxShadow: "0 0 0 4px #000, 8px 8px 0 #000, 0 0 40px rgba(255,45,120,0.3)",
          background: "#0f0f2d",
        }}
      >
        {/* Header bar */}
        <div
          className="flex items-center justify-between px-4 py-3"
          style={{
            background: "#FF2D78",
            borderBottom: "4px solid #000",
          }}
        >
          <div className="flex gap-2">
            {["#ff6b6b", "#ffd93d", "#6bcb77"].map((c, i) => (
              <div
                key={i}
                className="w-3 h-3"
                style={{ background: c, border: "2px solid #000" }}
              />
            ))}
          </div>
          <span
            className="text-black text-[9px] tracking-widest"
            style={{ textShadow: "none" }}
          >
            NETWORK ERROR
          </span>
          <div className="w-16" />
        </div>

        {/* Body */}
        <div className="p-6 sm:p-8 flex flex-col items-center gap-6">
          {/* Warning icon */}
          <div
            className="w-20 h-20 flex items-center justify-center text-4xl"
            style={{
              border: "4px solid #FF2D78",
              boxShadow: "4px 4px 0 #000, 0 0 20px rgba(255,45,120,0.4)",
              background: "#1a0a1a",
              animation: "pulse 1.5s ease-in-out infinite",
            }}
          >
            ⚠️
          </div>

          {/* Title */}
          <div className="text-center">
            <h2
              className="text-xl sm:text-2xl text-white mb-2 leading-relaxed"
              style={{
                textShadow: "3px 3px 0 #FF2D78, -1px -1px 0 #000",
              }}
            >
              WRONG NETWORK
            </h2>
            <p
              className="text-[9px] sm:text-[10px] leading-relaxed"
              style={{ color: "#aaaacc" }}
            >
              Switch to Arc Testnet to play
            </p>
          </div>

          {/* Network info box */}
          <div
            className="w-full text-[9px] sm:text-[10px]"
            style={{
              border: "3px solid #3E74BB",
              boxShadow: "3px 3px 0 #000",
              background: "#080820",
            }}
          >
            <div
              className="px-3 py-2 text-[8px] tracking-widest"
              style={{
                background: "#3E74BB",
                borderBottom: "2px solid #000",
                color: "#ffffff",
              }}
            >
              ◈ NETWORK DETAILS
            </div>
            {[
              ["NETWORK", "Arc Testnet"],
              ["CHAIN ID", "5042002"],
              ["RPC URL", "rpc.testnet.arc.network"],
              ["CURRENCY", "USDC"],
            ].map(([label, value]) => (
              <div
                key={label}
                className="flex justify-between items-center px-3 py-2"
                style={{ borderBottom: "1px solid #1a1a3a" }}
              >
                <span style={{ color: "#666699" }}>{label}</span>
                <span style={{ color: "#00d4ff" }}>{value}</span>
              </div>
            ))}
          </div>

          {/* Faucet link */}
          <p className="text-[8px] sm:text-[9px] text-center" style={{ color: "#666699" }}>
            Need gas?{" "}
            <a
              href="https://faucet.circle.com"
              target="_blank"
              rel="noopener noreferrer"
              style={{ color: "#FFD700", textDecoration: "underline" }}
            >
              faucet.circle.com ↗
            </a>
          </p>

          {/* Switch button */}
          <button
            onClick={handleSwitch}
            disabled={isPending}
            className="w-full py-4 text-sm sm:text-base tracking-widest uppercase transition-all"
            style={{
              background: isPending ? "#333" : "#00A800",
              border: "4px solid #000",
              boxShadow: isPending ? "none" : "0 6px 0 #005500, 4px 10px 0 #000",
              color: "#ffffff",
              cursor: isPending ? "not-allowed" : "pointer",
              transform: isPending ? "translateY(6px)" : "translateY(0)",
              textShadow: "2px 2px 0 #000",
              fontFamily: "'Press Start 2P', monospace",
            }}
            onMouseEnter={(e) => {
              if (!isPending) {
                (e.target as HTMLButtonElement).style.background = "#FFD700";
                (e.target as HTMLButtonElement).style.color = "#000";
              }
            }}
            onMouseLeave={(e) => {
              if (!isPending) {
                (e.target as HTMLButtonElement).style.background = "#00A800";
                (e.target as HTMLButtonElement).style.color = "#ffffff";
              }
            }}
          >
            {isPending ? (
              <span style={{ color: "#00d4ff" }}>◈ SWITCHING...</span>
            ) : (
              "⚡ SWITCH TO ARC TESTNET"
            )}
          </button>

          {/* Blinking hint */}
          <p
            className="text-[8px] tracking-widest"
            style={{
              color: "#FF2D78",
              opacity: blink ? 1 : 0,
              transition: "opacity 0.1s",
            }}
          >
            ▶ ACTION REQUIRED ◀
          </p>
        </div>
      </div>
    </div>
  );
}