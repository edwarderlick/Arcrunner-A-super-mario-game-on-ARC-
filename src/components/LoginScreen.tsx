import React, { useState, useEffect } from "react";
import { ConnectButton } from "@rainbow-me/rainbowkit";
import { Leaderboard } from "./Leaderboard";
import { useAccount, useChainId, useSwitchChain } from "wagmi";
import { arcTestnet } from "../config/arcChain";

export function LoginScreen() {
  const { isConnected } = useAccount();
  const chainId = useChainId();
  const { switchChainAsync, isPending } = useSwitchChain();
  const [blink, setBlink] = useState(true);
  const isOnArc = chainId === arcTestnet.id;

  useEffect(() => {
    const b = setInterval(() => setBlink((v) => !v), 700);
    return () => { clearInterval(b); };
  }, []);

  const features = [
    { icon: "🎮", label: "INFINITE RUN" },
    { icon: "⛓️", label: "ONCHAIN SCORES" },
    { icon: "🪙", label: "USDC COINS" },
    { icon: "🏆", label: "LEADERBOARD" },
  ];

  return (
    <div style={{
      minHeight: "100vh", display: "flex", flexDirection: "column",
      fontFamily: "'Press Start 2P', monospace",
      background: "#0a0e1a", overflow: "hidden", position: "relative",
    }}>
      <style>{`
        @keyframes cloudDrift { 0% { transform: translateX(-220px); } 100% { transform: translateX(110vw); } }
        @keyframes starPulse { 0%, 100% { opacity: 0.15; } 50% { opacity: 1; } }
        @keyframes groundScroll { 0% { background-position: 0 0; } 100% { background-position: -88px 0; } }
        @keyframes heroFloat { 0%, 100% { transform: translateY(0px); } 50% { transform: translateY(-8px); } }
        @keyframes shimmer { 0% { background-position: -200% center; } 100% { background-position: 200% center; } }
        @keyframes borderGlow {
          0%, 100% { box-shadow: 0 0 0 2px #E52521, 0 0 0 4px #000, 0 0 24px rgba(229,37,33,0.4), 8px 8px 0 #000; }
          50% { box-shadow: 0 0 0 2px #E52521, 0 0 0 4px #000, 0 0 44px rgba(229,37,33,0.75), 8px 8px 0 #000; }
        }
        @keyframes runAcross { 0% { left: -60px; } 100% { left: 110%; } }
      `}</style>

      {/* Sky */}
      <div style={{ position: "absolute", inset: 0, zIndex: 0, background: "linear-gradient(180deg, #020818 0%, #081530 28%, #0d2255 52%, #1a4a8a 72%, #2a6abf 86%, #3a80d4 100%)" }} />

      {/* Stars */}
      {Array.from({ length: 55 }).map((_, i) => (
        <div key={i} style={{
          position: "absolute", left: `${(i * 137.5) % 100}%`, top: `${(i * 53.1) % 55}%`,
          width: i % 7 === 0 ? 3 : 2, height: i % 7 === 0 ? 3 : 2,
          background: i % 5 === 0 ? "#00d4ff" : "#ffffff", zIndex: 1,
          animation: `starPulse ${1.5 + (i % 5) * 0.4}s ease-in-out ${(i % 7) * 0.3}s infinite`,
          boxShadow: i % 5 === 0 ? "0 0 4px #00d4ff" : "none",
        }} />
      ))}

      {/* Clouds */}
      {[
        { w: 130, h: 42, top: "8%", dur: 60, delay: 0 },
        { w: 90, h: 30, top: "18%", dur: 44, delay: -18 },
        { w: 155, h: 50, top: "5%", dur: 75, delay: -35 },
        { w: 100, h: 34, top: "26%", dur: 50, delay: -12 },
        { w: 75, h: 26, top: "14%", dur: 38, delay: -28 },
      ].map((c, i) => (
        <div key={i} style={{ position: "absolute", top: c.top, zIndex: 2, pointerEvents: "none", animation: `cloudDrift ${c.dur}s linear ${c.delay}s infinite` }}>
          <div style={{ position: "relative", width: c.w, height: c.h }}>
            <div style={{ position: "absolute", bottom: 0, left: 0, width: c.w, height: "45%", background: "#fff", opacity: 0.9 }} />
            <div style={{ position: "absolute", bottom: "30%", left: "8%", width: "60%", height: "55%", background: "#fff", opacity: 0.9 }} />
            <div style={{ position: "absolute", bottom: "50%", left: "22%", width: "42%", height: "55%", background: "#fff", opacity: 0.9 }} />
          </div>
        </div>
      ))}

      {/* Mountains */}
      <svg style={{ position: "absolute", bottom: 72, left: 0, width: "100%", zIndex: 3, pointerEvents: "none" }} viewBox="0 0 1200 200" preserveAspectRatio="none">
        <polygon points="0,200 120,75 240,200" fill="#081a44" opacity="0.95" />
        <polygon points="180,200 330,45 480,200" fill="#081a44" opacity="0.9" />
        <polygon points="400,200 550,88 700,200" fill="#081a44" opacity="0.95" />
        <polygon points="610,200 760,52 910,200" fill="#081a44" opacity="0.9" />
        <polygon points="840,200 975,70 1110,200" fill="#081a44" opacity="0.95" />
        <polygon points="1040,200 1160,58 1280,200" fill="#081a44" opacity="0.9" />
        <polygon points="120,75 102,110 138,110" fill="rgba(255,255,255,0.78)" />
        <polygon points="330,45 308,84 352,84" fill="rgba(255,255,255,0.78)" />
        <polygon points="550,88 530,122 570,122" fill="rgba(255,255,255,0.78)" />
        <polygon points="760,52 738,90 782,90" fill="rgba(255,255,255,0.78)" />
        <polygon points="975,70 954,106 996,106" fill="rgba(255,255,255,0.78)" />
        <polygon points="1160,58 1138,96 1182,96" fill="rgba(255,255,255,0.78)" />
      </svg>

      {/* Scanlines */}
      <div style={{ position: "absolute", inset: 0, zIndex: 4, pointerEvents: "none", background: "repeating-linear-gradient(0deg, transparent, transparent 3px, rgba(0,0,0,0.03) 3px, rgba(0,0,0,0.03) 4px)" }} />

      {/* ── HEADER BAR ── */}
      <div style={{
        position: "relative", zIndex: 10,
        background: "rgba(0,0,0,0.82)", borderBottom: "3px solid #E52521",
        boxShadow: "0 3px 0 #000, 0 5px 20px rgba(229,37,33,0.25)",
        display: "flex", alignItems: "center", justifyContent: "space-between",
        padding: "10px 28px", flexWrap: "wrap", gap: 8,
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ width: 8, height: 8, borderRadius: "50%", background: "#00FF88", boxShadow: "0 0 8px #00FF88", animation: "starPulse 1.5s ease-in-out infinite" }} />
          <span style={{ fontSize: 8, color: "#00d4ff", letterSpacing: "2px" }}>ARC TESTNET</span>
          <span style={{ fontSize: 7, color: "#334", margin: "0 6px" }}>·</span>
          <span style={{ fontSize: 7, color: "#445", letterSpacing: "1px" }}>USDC GAS · SCORES ONCHAIN</span>
        </div>
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
          {features.map((f) => (
            <div key={f.label} style={{
              display: "flex", alignItems: "center", gap: 5,
              background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)",
              padding: "4px 10px", fontSize: 7, color: "rgba(255,255,255,0.45)", letterSpacing: "1px",
            }}>
              <span style={{ fontSize: 10 }}>{f.icon}</span><span>{f.label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* ── MAIN CONTENT ── */}
      <div style={{
        position: "relative", zIndex: 10, flex: 1,
        display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
        padding: "28px 20px 20px", gap: 28,
      }}>

        {/* TITLE */}
        <div style={{ textAlign: "center", position: "relative" }}>
          <div style={{ position: "absolute", top: -28, left: -36, fontSize: 34, animation: "heroFloat 2s ease-in-out 0s infinite" }}>🪙</div>
          <div style={{ position: "absolute", top: -18, right: -40, fontSize: 28, animation: "heroFloat 2.4s ease-in-out 0.5s infinite" }}>⭐</div>
          <div style={{ position: "absolute", bottom: -24, left: -6, fontSize: 26, animation: "heroFloat 1.8s ease-in-out 1s infinite" }}>🍄</div>

          <div style={{
            display: "inline-block",
            background: "rgba(0,0,0,0.72)", border: "4px solid #000",
            animation: "borderGlow 3s ease-in-out infinite",
            padding: "20px 52px 16px", position: "relative", overflow: "hidden",
          }}>
            <div style={{
              position: "absolute", inset: 0, pointerEvents: "none",
              background: "linear-gradient(105deg, transparent 35%, rgba(255,255,255,0.055) 50%, transparent 65%)",
              backgroundSize: "200% 100%", animation: "shimmer 4s linear infinite",
            }} />
            <h1 style={{
              fontSize: "clamp(30px, 5.5vw, 62px)", color: "#fff",
              letterSpacing: "8px", lineHeight: 1, margin: 0,
              textShadow: "5px 5px 0 #000, -2px -2px 0 #000, 5px -2px 0 #000, -2px 5px 0 #000, 0 8px 0 #550000",
              position: "relative", zIndex: 1,
            }}>
              ARC<span style={{ color: "#FF2D78" }}>RUN</span>NER
            </h1>
            <div style={{
              fontSize: "clamp(7px, 1vw, 10px)", color: "#FBD000",
              letterSpacing: "4px", textAlign: "center", marginTop: 10,
              textShadow: "2px 2px 0 #000", position: "relative", zIndex: 1,
            }}>
              ★ PLAY • COLLECT • SCORE ONCHAIN ★
            </div>
          </div>
        </div>

        {/* TWO COLUMNS */}
        <div style={{
          display: "grid",
          gridTemplateColumns: "clamp(280px, 30%, 340px) 1fr",
          gap: 24, width: "100%", maxWidth: 980, alignItems: "start",
        }}>

          {/* LEFT: WALLET PANEL */}
          <div style={{
            background: "linear-gradient(160deg, #180404 0%, #250606 100%)",
            border: "4px solid #000",
            boxShadow: "0 0 0 2px #E52521, 8px 8px 0 #000",
            overflow: "hidden",
          }}>
            {/* Panel header */}
            <div style={{
              background: "#E52521", borderBottom: "3px solid #000",
              padding: "10px 16px",
              display: "flex", alignItems: "center", justifyContent: "space-between",
            }}>
              <span style={{ fontSize: 9, color: "#fff", letterSpacing: "2px", textShadow: "2px 2px 0 #000" }}>
                🎮 PLAYER LOGIN
              </span>
              <div style={{ display: "flex", gap: 4 }}>
                {["#ff6b6b", "#ffd93d", "#6bcb77"].map((c) => (
                  <div key={c} style={{ width: 10, height: 10, background: c, border: "2px solid #000" }} />
                ))}
              </div>
            </div>

            <div style={{ padding: "22px 18px", display: "flex", flexDirection: "column", gap: 14 }}>
              {/* Character */}
              <div style={{ display: "flex", justifyContent: "center" }}>
                <div style={{
                  width: 76, height: 76, background: "#cc1a1a",
                  border: "4px solid #000", boxShadow: "4px 4px 0 #000",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontSize: 42, animation: "heroFloat 2s ease-in-out infinite",
                }}>🏃</div>
              </div>

              <p style={{ fontSize: 10, color: "#fff", textAlign: "center", letterSpacing: "2px", textShadow: "2px 2px 0 #000", margin: 0 }}>
                {isConnected ? "WALLET CONNECTED!" : "CONNECT TO PLAY"}
              </p>

              {/* Connect button */}
              <div style={{ background: "#00A800", border: "4px solid #000", boxShadow: "0 5px 0 #004400, 4px 9px 0 #000", padding: 3 }}>
                <ConnectButton label="▶  CONNECT WALLET" showBalance={false} chainStatus="none" />
              </div>

              {isConnected && (
                <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                  <div style={{ height: 2, background: "linear-gradient(90deg, transparent, #E52521, transparent)", opacity: 0.4 }} />

                  {/* Network card */}
                  <div style={{
                    background: "#080812",
                    border: `2px solid ${isOnArc ? "#00FF88" : "#FF2D78"}`,
                    boxShadow: isOnArc ? "0 0 14px rgba(0,255,136,0.18), 2px 2px 0 #000" : "0 0 14px rgba(255,45,120,0.18), 2px 2px 0 #000",
                    padding: "12px 14px", display: "flex", flexDirection: "column", gap: 10,
                  }}>
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <div style={{
                          width: 9, height: 9, borderRadius: "50%",
                          background: isOnArc ? "#00FF88" : "#FF2D78",
                          boxShadow: isOnArc ? "0 0 10px #00FF88" : "0 0 10px #FF2D78",
                          animation: "starPulse 1.2s ease-in-out infinite",
                        }} />
                        <span style={{
                          fontSize: 9, letterSpacing: "1px",
                          color: isOnArc ? "#00FF88" : "#FF2D78",
                          textShadow: isOnArc ? "0 0 8px rgba(0,255,136,0.4)" : "0 0 8px rgba(255,45,120,0.4)",
                        }}>
                          {isOnArc ? "ARC TESTNET" : "WRONG NETWORK"}
                        </span>
                      </div>
                      <span style={{ fontSize: 7, color: "#2a2a3a", letterSpacing: "1px" }}>ID:5042002</span>
                    </div>

                    {!isOnArc ? (
                      <button
                        onClick={() => switchChainAsync({ chainId: arcTestnet.id })}
                        disabled={isPending}
                        style={{
                          width: "100%",
                          background: isPending ? "#1a1a1a" : "#FBD000",
                          border: "3px solid #000",
                          boxShadow: isPending ? "none" : "0 4px 0 #886600, 3px 7px 0 #000",
                          color: isPending ? "#444" : "#000",
                          fontSize: 9, letterSpacing: "2px", padding: "11px 8px",
                          cursor: isPending ? "not-allowed" : "pointer",
                          fontFamily: "'Press Start 2P', monospace",
                          transform: isPending ? "translateY(4px)" : "translateY(0)",
                          transition: "all 0.08s",
                        }}
                        onMouseEnter={(e) => { if (!isPending) { e.currentTarget.style.background = "#fff"; e.currentTarget.style.transform = "translateY(2px)"; e.currentTarget.style.boxShadow = "0 2px 0 #886600, 1px 4px 0 #000"; } }}
                        onMouseLeave={(e) => { if (!isPending) { e.currentTarget.style.background = "#FBD000"; e.currentTarget.style.transform = "translateY(0)"; e.currentTarget.style.boxShadow = "0 4px 0 #886600, 3px 7px 0 #000"; } }}
                      >
                        {isPending ? "⏳ SWITCHING..." : "⚡ SWITCH TO ARC"}
                      </button>
                    ) : (
                      <div style={{
                        background: "#001400", border: "2px solid #00FF88",
                        color: "#00FF88", fontSize: 9, letterSpacing: "2px",
                        padding: "10px", textAlign: "center",
                        boxShadow: "0 0 12px rgba(0,255,136,0.12)",
                        textShadow: "0 0 8px rgba(0,255,136,0.5)",
                      }}>✓ READY TO PLAY!</div>
                    )}
                  </div>

                  <a href="https://faucet.circle.com" target="_blank" rel="noreferrer"
                    style={{ fontSize: 7, color: "#555", textAlign: "center", textDecoration: "underline", letterSpacing: "1px" }}
                    onMouseEnter={(e) => (e.currentTarget.style.color = "#FBD000")}
                    onMouseLeave={(e) => (e.currentTarget.style.color = "#555")}
                  >
                    💧 Need testnet USDC? faucet.circle.com ↗
                  </a>
                </div>
              )}

              <div style={{
                borderTop: "2px dashed #2a0808", paddingTop: 12,
                textAlign: "center", fontSize: 7, color: "#cc5555",
                letterSpacing: "1px",
                opacity: blink ? 0.9 : 0.2, transition: "opacity 0.3s",
              }}>
                ▶ [SPACE] JUMP • [ESC] PAUSE ◀
              </div>
            </div>
          </div>

          {/* RIGHT: LEADERBOARD */}
          <div style={{
            border: "4px solid #000",
            boxShadow: "0 0 0 2px #FBD000, 8px 8px 0 #000",
            overflow: "hidden", background: "#FFA500", minHeight: 340,
          }}>
            <Leaderboard />
          </div>
        </div>
      </div>

      {/* GROUND */}
      <div style={{
        position: "relative", zIndex: 10, height: 72,
        background: "#C84C0C", borderTop: "8px solid #00A800",
        overflow: "hidden", flexShrink: 0,
      }}>
        <div style={{
          position: "absolute", inset: 0,
          backgroundImage: "repeating-linear-gradient(90deg, rgba(0,0,0,0.18) 0, rgba(0,0,0,0.18) 2px, transparent 2px, transparent 44px), repeating-linear-gradient(180deg, rgba(0,0,0,0.12) 0, rgba(0,0,0,0.12) 2px, transparent 2px, transparent 22px)",
          animation: "groundScroll 1.8s linear infinite",
        }} />
        {[{ e: "🏃", d: 5, dl: 0 }, { e: "🍄", d: 7, dl: -3 }, { e: "🪙", d: 6, dl: -5 }, { e: "⭐", d: 8, dl: -1.5 }].map((item, i) => (
          <div key={i} style={{ position: "absolute", bottom: 10, fontSize: 22, textShadow: "2px 2px 0 #000", animation: `runAcross ${item.d}s linear ${item.dl}s infinite` }}>
            {item.e}
          </div>
        ))}
        <div style={{ position: "absolute", right: 20, bottom: 12, fontSize: 7, color: "rgba(255,255,255,0.25)", letterSpacing: "2px" }}>
          ARCRUNNER © 2025 · ARC TESTNET
        </div>
      </div>
    </div>
  );
}