import React, { useEffect, useState } from "react";

interface TxToastProps {
  txHash: string;
}

export function TxToast({ txHash }: TxToastProps) {
  const [visible, setVisible] = useState(true);
  const [progress, setProgress] = useState(100);
  const DURATION = 10000;

  useEffect(() => {
    setVisible(true);
    setProgress(100);

    const start = Date.now();
    const interval = setInterval(() => {
      const elapsed = Date.now() - start;
      const remaining = Math.max(0, 100 - (elapsed / DURATION) * 100);
      setProgress(remaining);
      if (remaining === 0) {
        clearInterval(interval);
        setTimeout(() => setVisible(false), 300);
      }
    }, 50);

    return () => clearInterval(interval);
  }, [txHash]);

  if (!visible) return null;

  const shortHash = `${txHash.slice(0, 8)}...${txHash.slice(-6)}`;
  const link = `https://testnet.arcscan.app/tx/${txHash}`;

  return (
    <div
      className="fixed z-[9999]"
      style={{
        bottom: 24,
        right: 24,
        width: 340,
        fontFamily: "'Press Start 2P', monospace",
        animation: "slideInRight 0.3s cubic-bezier(0.34, 1.56, 0.64, 1)",
      }}
    >
      <style>{`
        @keyframes slideInRight {
          from { transform: translateX(120%); opacity: 0; }
          to { transform: translateX(0); opacity: 1; }
        }
        @keyframes glowPulse {
          0%, 100% { box-shadow: 0 0 0 3px #000, 6px 6px 0 #000, 0 0 20px rgba(0,255,136,0.3); }
          50% { box-shadow: 0 0 0 3px #000, 6px 6px 0 #000, 0 0 35px rgba(0,255,136,0.6); }
        }
        @keyframes scanMove {
          0% { transform: translateY(-100%); }
          100% { transform: translateY(400%); }
        }
        @keyframes countUp {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>

      <div
        style={{
          background: "#070714",
          border: "4px solid #00FF88",
          boxShadow: "0 0 0 3px #000, 6px 6px 0 #000, 0 0 25px rgba(0,255,136,0.35)",
          animation: "glowPulse 2s ease-in-out infinite",
          overflow: "hidden",
          position: "relative",
        }}
      >
        {/* Scan line effect */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: "linear-gradient(transparent 40%, rgba(0,255,136,0.04) 50%, transparent 60%)",
            animation: "scanMove 3s linear infinite",
            pointerEvents: "none",
            zIndex: 1,
          }}
        />

        {/* Header */}
        <div
          style={{
            background: "#00FF88",
            padding: "8px 12px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderBottom: "3px solid #000",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <div
              style={{
                width: 10,
                height: 10,
                background: "#000",
                borderRadius: "50%",
                animation: "glowPulse 1s ease-in-out infinite",
              }}
            />
            <span
              style={{
                color: "#000",
                fontSize: 9,
                letterSpacing: "0.15em",
                fontWeight: "bold",
              }}
            >
              ONCHAIN CONFIRMED
            </span>
          </div>
          <button
            onClick={() => setVisible(false)}
            style={{
              background: "#000",
              border: "none",
              color: "#00FF88",
              width: 20,
              height: 20,
              cursor: "pointer",
              fontSize: 8,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontFamily: "monospace",
            }}
          >
            ✕
          </button>
        </div>

        {/* Body */}
        <div style={{ padding: "16px", position: "relative", zIndex: 2 }}>
          {/* Score badge */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 12,
              marginBottom: 14,
            }}
          >
            <div
              style={{
                width: 48,
                height: 48,
                background: "#0a1a0a",
                border: "3px solid #00FF88",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 24,
                flexShrink: 0,
                boxShadow: "2px 2px 0 #000",
              }}
            >
              🏆
            </div>
            <div style={{ animation: "countUp 0.5s ease-out" }}>
              <p
                style={{
                  color: "#00FF88",
                  fontSize: 9,
                  letterSpacing: "0.1em",
                  marginBottom: 4,
                }}
              >
                SCORE SAVED TO ARC TESTNET
              </p>
              <p
                style={{
                  color: "#666699",
                  fontSize: 7,
                  letterSpacing: "0.08em",
                }}
              >
                Transaction validated on-chain
              </p>
            </div>
          </div>

          {/* Divider */}
          <div
            style={{
              height: 2,
              background:
                "linear-gradient(90deg, transparent, #00FF88, transparent)",
              marginBottom: 12,
              opacity: 0.4,
            }}
          />

          {/* TX Hash */}
          <div
            style={{
              background: "#0a0a1a",
              border: "2px solid #1a1a3a",
              padding: "10px 12px",
              marginBottom: 10,
            }}
          >
            <p
              style={{
                color: "#444466",
                fontSize: 7,
                letterSpacing: "0.1em",
                marginBottom: 6,
              }}
            >
              TRANSACTION HASH
            </p>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 8,
              }}
            >
              <span
                style={{
                  color: "#00d4ff",
                  fontSize: 8,
                  letterSpacing: "0.05em",
                  fontFamily: "monospace",
                }}
              >
                {shortHash}
              </span>
              <a
                href={link}
                target="_blank"
                rel="noreferrer"
                style={{
                  background: "#3E74BB",
                  border: "2px solid #000",
                  boxShadow: "2px 2px 0 #000",
                  color: "#ffffff",
                  fontSize: 7,
                  padding: "4px 8px",
                  textDecoration: "none",
                  letterSpacing: "0.08em",
                  whiteSpace: "nowrap",
                  transition: "all 0.1s",
                }}
                onMouseEnter={(e) => {
                  (e.target as HTMLAnchorElement).style.background = "#FFD700";
                  (e.target as HTMLAnchorElement).style.color = "#000";
                }}
                onMouseLeave={(e) => {
                  (e.target as HTMLAnchorElement).style.background = "#3E74BB";
                  (e.target as HTMLAnchorElement).style.color = "#ffffff";
                }}
              >
                VIEW ↗
              </a>
            </div>
          </div>

          {/* Network badge */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 6,
            }}
          >
            <div
              style={{
                width: 6,
                height: 6,
                borderRadius: "50%",
                background: "#00FF88",
                boxShadow: "0 0 6px #00FF88",
              }}
            />
            <span style={{ color: "#444466", fontSize: 7, letterSpacing: "0.1em" }}>
              ARC TESTNET
            </span>
            <span style={{ color: "#1a1a3a", fontSize: 7 }}>•</span>
            <span style={{ color: "#444466", fontSize: 7 }}>ARCSCAN EXPLORER</span>
          </div>
        </div>

        {/* Progress bar */}
        <div
          style={{
            height: 4,
            background: "#0a0a1a",
            borderTop: "2px solid #000",
          }}
        >
          <div
            style={{
              height: "100%",
              width: `${progress}%`,
              background: "linear-gradient(90deg, #00FF88, #00d4ff)",
              transition: "width 0.05s linear",
              boxShadow: "0 0 8px rgba(0,255,136,0.6)",
            }}
          />
        </div>
      </div>
    </div>
  );
}