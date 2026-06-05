import React from "react";
import { useAccount, useBalance, useChainId, useSwitchChain } from "wagmi";
import { arcTestnet } from "../config/arcChain";

interface HUDProps {
  username: string;
  score: number;
  lives: number;
  coins: number;
  speedTimer: number;
  starTimer: number;
}

export function HUD({ username, score, lives, coins, speedTimer, starTimer }: HUDProps) {
  const { address } = useAccount();
  const { data: balanceData } = useBalance({ address });
  const chainId = useChainId();
  const { switchChainAsync } = useSwitchChain();
  const isOnArc = chainId === arcTestnet.id;

  const shortAddress = address ? `${address.slice(0, 6)}...${address.slice(-4)}` : "";
  const hasActivePowerup = speedTimer > 0 || starTimer > 0;

  return (
    <div style={{
      width: "100%", zIndex: 20,
      fontFamily: "'Press Start 2P', monospace",
      background: "linear-gradient(180deg, #0d0000 0%, #1a0303 50%, #0d0000 100%)",
      borderBottom: "4px solid #E52521",
      boxShadow: "0 4px 0 #000, 0 6px 24px rgba(229,37,33,0.4)",
      display: "flex", alignItems: "center",
      padding: "0 16px", gap: 0,
      height: 68, flexShrink: 0,
      position: "relative", overflow: "hidden",
    }}>
      {/* Scanlines */}
      <div style={{
        position: "absolute", inset: 0, pointerEvents: "none",
        background: "repeating-linear-gradient(0deg, transparent, transparent 3px, rgba(0,0,0,0.07) 3px, rgba(0,0,0,0.07) 4px)",
      }} />

      {/* Red glow corners */}
      <div style={{ position: "absolute", top: 0, left: 0, width: 120, height: "100%", background: "linear-gradient(90deg, rgba(229,37,33,0.12), transparent)", pointerEvents: "none" }} />
      <div style={{ position: "absolute", top: 0, right: 0, width: 120, height: "100%", background: "linear-gradient(270deg, rgba(229,37,33,0.12), transparent)", pointerEvents: "none" }} />

      {/* ── LEFT: Username + Score ── */}
      <div style={{ display: "flex", flexDirection: "column", gap: 4, zIndex: 1, minWidth: 160 }}>
        <div style={{ fontSize: 7, color: "#ff7777", letterSpacing: "2px", textShadow: "1px 1px 0 #000" }}>
          @{username || "PLAYER"}
        </div>
        <div style={{
          fontSize: "clamp(18px, 2.5vw, 26px)",
          color: "#fff", letterSpacing: "4px", lineHeight: 1,
          textShadow: "3px 3px 0 #000, 0 0 16px rgba(229,37,33,0.6)",
        }}>
          {score.toString().padStart(6, "0")}
        </div>
      </div>

      {/* ── CENTER: Wallet info + powerups ── */}
      <div style={{
        flex: 1, display: "flex", alignItems: "center", justifyContent: "center",
        gap: 12, zIndex: 1, flexWrap: "wrap",
      }}>
        {/* Wallet card */}
        <div style={{
          background: "rgba(0,0,0,0.55)",
          border: "2px solid #222",
          padding: "6px 12px",
          display: "flex", flexDirection: "column", gap: 3,
          boxShadow: "2px 2px 0 #000",
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <div style={{
              width: 6, height: 6, borderRadius: "50%",
              background: isOnArc ? "#00FF88" : "#FF2D78",
              boxShadow: isOnArc ? "0 0 6px #00FF88" : "0 0 6px #FF2D78",
            }} />
            <span style={{ fontSize: 7, color: "#00d4ff", letterSpacing: "1px" }}>{shortAddress}</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
            <span style={{ fontSize: 7, color: isOnArc ? "#00FF88" : "#FF2D78", letterSpacing: "1px" }}>
              {isOnArc ? "ARC TESTNET" : "WRONG NET"}
            </span>
            <span style={{ fontSize: 7, color: "#FBD000" }}>
              {balanceData ? parseFloat(balanceData.formatted).toFixed(2) : "0.00"} USDC
            </span>
          </div>
          {!isOnArc && (
            <button
              onClick={() => switchChainAsync({ chainId: arcTestnet.id })}
              style={{
                fontSize: 6, background: "#FF2D78", border: "2px solid #000",
                color: "#fff", padding: "3px 8px", cursor: "pointer",
                fontFamily: "'Press Start 2P', monospace", letterSpacing: "1px",
                boxShadow: "1px 1px 0 #000",
              }}
            >⚡ SWITCH TO ARC</button>
          )}
        </div>

        {/* Powerup badges */}
        {hasActivePowerup && (
          <div style={{ display: "flex", gap: 6 }}>
            {speedTimer > 0 && (
              <div style={{
                background: "rgba(0,0,0,0.7)", border: "2px solid #FBD000",
                padding: "4px 10px", display: "flex", alignItems: "center", gap: 5,
                boxShadow: "0 0 10px rgba(251,208,0,0.35), 2px 2px 0 #000",
                animation: "pulse 1s ease-in-out infinite",
              }}>
                <span style={{ fontSize: 12 }}>⚡</span>
                <span style={{ fontSize: 7, color: "#FBD000", letterSpacing: "1px" }}>
                  SPEED {Math.ceil(speedTimer)}s
                </span>
              </div>
            )}
            {starTimer > 0 && (
              <div style={{
                background: "rgba(0,0,0,0.7)", border: "2px solid #FF2D78",
                padding: "4px 10px", display: "flex", alignItems: "center", gap: 5,
                boxShadow: "0 0 10px rgba(255,45,120,0.35), 2px 2px 0 #000",
                animation: "pulse 0.8s ease-in-out infinite",
              }}>
                <span style={{ fontSize: 12 }}>⭐</span>
                <span style={{ fontSize: 7, color: "#FF2D78", letterSpacing: "1px" }}>
                  2X {Math.ceil(starTimer)}s
                </span>
              </div>
            )}
          </div>
        )}
      </div>

      {/* ── RIGHT: Coins + Lives ── */}
      <div style={{ display: "flex", alignItems: "center", gap: 16, zIndex: 1 }}>
        {/* Coins */}
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 3 }}>
          <span style={{ fontSize: 7, color: "#FBD000", letterSpacing: "2px", textShadow: "1px 1px 0 #000" }}>COINS</span>
          <div style={{ display: "flex", alignItems: "center", gap: 5 }}>
            <span style={{ fontSize: 18 }}>🪙</span>
            <span style={{
              fontSize: "clamp(14px, 2vw, 20px)", color: "#FBD000",
              letterSpacing: "2px", textShadow: "2px 2px 0 #000, 0 0 8px rgba(251,208,0,0.4)",
            }}>
              x{coins.toString().padStart(2, "0")}
            </span>
          </div>
        </div>

        {/* Divider */}
        <div style={{ width: 2, height: 40, background: "linear-gradient(180deg, transparent, #E52521 30%, #E52521 70%, transparent)", opacity: 0.5 }} />

        {/* Lives */}
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 3 }}>
          <span style={{ fontSize: 7, color: "#ff8888", letterSpacing: "2px", textShadow: "1px 1px 0 #000" }}>LIVES</span>
          <div style={{ display: "flex", gap: 3 }}>
            {Array.from({ length: 5 }).map((_, i) => (
              <span key={i} style={{
                fontSize: 18,
                opacity: i < lives ? 1 : 0.12,
                filter: i < lives ? "drop-shadow(0 0 5px rgba(255,45,120,0.9))" : "none",
                transition: "all 0.3s ease",
                lineHeight: 1,
              }}>❤️</span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}