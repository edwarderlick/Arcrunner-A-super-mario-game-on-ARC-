import React, { useState, useEffect } from "react";
import { useAccount, useDisconnect, useBalance, useChainId, useSwitchChain } from "wagmi";
import { Player } from "../types";
import { HUD } from "./HUD";
import { GameCanvas } from "./GameCanvas";
import { GameOver } from "./GameOver";
import { usePlayer } from "../hooks/usePlayer";
import { useContract } from "../hooks/useContract";
import { TxToast } from "./TxToast";
import { Leaderboard } from "./Leaderboard";
import { arcTestnet } from "../config/arcChain";

interface GameScreenProps {
  playerData: Player;
}

export function GameScreen({ playerData }: GameScreenProps) {
  const { address } = useAccount();
  const { disconnect } = useDisconnect();
  const { data: balanceData } = useBalance({ address });
  const chainId = useChainId();
  const { switchChainAsync } = useSwitchChain();
  const { updateStats, recordSession } = usePlayer(address);
  const { submitScoreOnchain, isPending, txHash } = useContract();

  const [isPlaying, setIsPlaying] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [showGameOver, setShowGameOver] = useState(false);
  const [showStartScreen, setShowStartScreen] = useState(true);
  const [showLifeLost, setShowLifeLost] = useState(false);
  const [showPauseMenu, setShowPauseMenu] = useState(false);
  const [showLeaderboard, setShowLeaderboard] = useState(false);
  const [switchError, setSwitchError] = useState("");

  // HUD State
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);
  const [coins, setCoins] = useState(0);
  const [speedTimer, setSpeedTimer] = useState(0);
  const [starTimer, setStarTimer] = useState(0);

  // Final Stats
  const [finalDuration, setFinalDuration] = useState(0);
  const [attemptDuration, setAttemptDuration] = useState(0);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === "Space") {
        e.preventDefault();
        if (showStartScreen) {
          handleStartGame();
        } else if (showLifeLost) {
          handleContinueAttempt();
        } else if (showPauseMenu) {
          handleTogglePause();
        } else if (showGameOver && !isPending) {
          handlePlayAgain();
        }
      }
      if (e.code === "Escape") {
        e.preventDefault();
        if (showPauseMenu) {
          handleTogglePause();
        } else if (
          isPlaying &&
          !showGameOver &&
          !showLifeLost &&
          !showStartScreen
        ) {
          handleTogglePause();
        }
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [
    showStartScreen,
    showLifeLost,
    showGameOver,
    isPending,
    isPlaying,
    showPauseMenu,
  ]);

  const handleTogglePause = () => {
    setIsPaused((prev) => !prev);
    setShowPauseMenu((prev) => !prev);
  };

  const handleGameOver = async (
    fScore: number,
    fCoins: number,
    duration: number,
    powerupsUsed: number
  ) => {
    setIsPlaying(false);
    setScore(fScore);
    setCoins(fCoins);
    setFinalDuration(duration);
    setShowGameOver(true);

    if (!address) return;

    try {
      const { supabase } = await import("../config/supabase");

      const { data: existingPlayer } = await supabase
        .from("players")
        .select("best_score, total_games, total_coins")
        .eq("wallet_address", address)
        .single();

      if (existingPlayer) {
        await supabase
          .from("players")
          .update({
            best_score:
              fScore > existingPlayer.best_score
                ? fScore
                : existingPlayer.best_score,
            total_games: existingPlayer.total_games + 1,
            total_coins: existingPlayer.total_coins + fCoins,
          })
          .eq("wallet_address", address);
      }

      await supabase.from("game_sessions").insert({
        wallet_address: address,
        x_username: playerData.x_username,
        score: fScore,
        coins_collected: fCoins,
        duration_seconds: duration,
        powerups_used: powerupsUsed,
        tx_hash: null,
      });

      console.log("✅ Score saved to Supabase!");
    } catch (err) {
      console.error("❌ Failed to save score:", err);
    }
  };

  const handleHUDUpdate = (
    s: number,
    l: number,
    c: number,
    sp: number,
    st: number
  ) => {
    setScore(s);
    setLives(l);
    setCoins(c);
    setSpeedTimer(sp);
    setStarTimer(st);
  };

  const handlePlayAgain = () => {
    setShowGameOver(false);
    setShowStartScreen(true);
    setIsPlaying(false);
  };

  const handleLifeLost = (livesRemaining: number, duration: number) => {
    setIsPaused(true);
    setAttemptDuration(duration);
    setShowLifeLost(true);
  };

  const handleContinueAttempt = () => {
    setShowLifeLost(false);
    setIsPaused(false);
  };

  const handleStartGame = () => {
    setShowStartScreen(false);
    setIsPlaying(true);
    setIsPaused(false);
  };

  const handleQuitGame = () => {
    setIsPlaying(false);
    setIsPaused(false);
    setShowPauseMenu(false);
    setShowLifeLost(false);
    setShowGameOver(false);
    setScore(0);
    setCoins(0);
    setLives(3);
    setShowStartScreen(true);
  };

  // FIXED: Always switch to Arc first, then submit — prevents ETH "Review alert" bug
  const ensureArcAndSubmit = async (
    scoreVal: number,
    coinsVal: number,
    durationVal: number
  ) => {
    setSwitchError("");
    try {
      // Always switch regardless of current chainId — avoids wagmi stale state issues
      await switchChainAsync({ chainId: arcTestnet.id });
      // Wait for chain switch to fully propagate in wallet
      await new Promise((resolve) => setTimeout(resolve, 1500));
      submitScoreOnchain(scoreVal, coinsVal, durationVal);
    } catch (err: any) {
      console.error("❌ Network switch or submit failed:", err);
      setSwitchError("Please switch to Arc Testnet in your wallet manually, then try again.");
    }
  };

  const handleSubmitOnchainAttempt = () => {
    ensureArcAndSubmit(score, coins, attemptDuration);
  };

  const handleSubmitOnchain = () => {
    ensureArcAndSubmit(score, coins, finalDuration);
  };

  const isOnArc = chainId === arcTestnet.id;

  return (
    <div
      className="flex flex-col min-h-screen select-none font-press-start"
      style={{
        background: "radial-gradient(ellipse at top, #1a1040 0%, #0a0a0f 60%)",
      }}
    >
      {/* HUD — top bar */}
      <HUD
        username={playerData.x_username}
        score={score}
        lives={lives}
        coins={coins}
        speedTimer={speedTimer}
        starTimer={starTimer}
      />

      {/* Main game area */}
      <div className="flex-1 w-full flex flex-col items-center justify-center" style={{ padding: "24px 16px" }}>
        <div className="w-full flex flex-col items-center" style={{ maxWidth: 1200 }}>

          {/* Game canvas frame */}
          <div
            style={{
              position: "relative",
              borderRadius: 14,
              overflow: "hidden",
              boxShadow:
                "0 0 0 3px #E52521, 0 0 0 7px #000, 0 0 0 9px #FBD000, 0 0 50px rgba(229,37,33,0.45), 0 0 100px rgba(0,212,255,0.12)",
              width: "100%",
            }}
          >
            {/* Corner decorations */}
            <div style={{ position: "absolute", top: 0, left: 0, width: 20, height: 20, borderTop: "4px solid #FBD000", borderLeft: "4px solid #FBD000", zIndex: 30, borderRadius: "14px 0 0 0" }} />
            <div style={{ position: "absolute", top: 0, right: 0, width: 20, height: 20, borderTop: "4px solid #FBD000", borderRight: "4px solid #FBD000", zIndex: 30, borderRadius: "0 14px 0 0" }} />
            <div style={{ position: "absolute", bottom: 0, left: 0, width: 20, height: 20, borderBottom: "4px solid #FBD000", borderLeft: "4px solid #FBD000", zIndex: 30, borderRadius: "0 0 0 14px" }} />
            <div style={{ position: "absolute", bottom: 0, right: 0, width: 20, height: 20, borderBottom: "4px solid #FBD000", borderRight: "4px solid #FBD000", zIndex: 30, borderRadius: "0 0 14px 0" }} />

            <GameCanvas
              isPlaying={isPlaying}
              isPaused={isPaused}
              onGameOver={handleGameOver}
              onHUDUpdate={handleHUDUpdate}
              onLifeLost={handleLifeLost}
            />

            {/* START SCREEN */}
            {showStartScreen && (
              <div
                className="absolute inset-0 flex flex-col items-center justify-center z-40 p-4 text-center"
                style={{
                  background: "rgba(0,0,0,0.88)",
                  backdropFilter: "blur(6px)",
                }}
              >
                {/* Wallet info — top right inside canvas */}
                <div
                  className="absolute top-4 right-4 flex flex-col gap-2 items-end"
                  style={{
                    background: "rgba(10,10,20,0.95)",
                    border: "2px solid #333",
                    borderRadius: 8,
                    padding: "10px 14px",
                    boxShadow: "4px 4px 0 #000",
                    zIndex: 50,
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                    <span
                      style={{
                        width: 7,
                        height: 7,
                        borderRadius: "50%",
                        background: isOnArc ? "#00A800" : "#FF2D78",
                        boxShadow: isOnArc ? "0 0 6px #00A800" : "0 0 6px #FF2D78",
                        display: "inline-block",
                      }}
                    />
                    <span style={{ fontSize: 8, color: "#00d4ff", letterSpacing: "1px" }}>
                      {address?.slice(0, 6)}...{address?.slice(-4)}
                    </span>
                  </div>
                  <div
                    style={{
                      fontSize: 8,
                      color: isOnArc ? "#00A800" : "#FF2D78",
                      letterSpacing: "1px",
                    }}
                  >
                    {isOnArc ? "✓ ARC TESTNET" : "✗ WRONG NETWORK"}
                  </div>
                  <div style={{ fontSize: 8, color: "#FBD000" }}>
                    {balanceData
                      ? parseFloat(balanceData.formatted).toFixed(2)
                      : "0.00"}{" "}
                    {balanceData?.symbol || "USDC"}
                  </div>
                  {!isOnArc && (
                    <button
                      onClick={() => switchChainAsync({ chainId: arcTestnet.id })}
                      style={{
                        fontSize: 8,
                        background: "#FF2D78",
                        border: "2px solid #000",
                        color: "#fff",
                        padding: "4px 10px",
                        cursor: "pointer",
                        letterSpacing: "1px",
                        boxShadow: "2px 2px 0 #000",
                        fontFamily: "'Press Start 2P', monospace",
                      }}
                    >
                      ⚡ SWITCH TO ARC
                    </button>
                  )}
                  <button
                    onClick={() => disconnect()}
                    style={{
                      fontSize: 8,
                      color: "#E52521",
                      background: "none",
                      border: "none",
                      cursor: "pointer",
                      textDecoration: "underline",
                      letterSpacing: "1px",
                      fontFamily: "'Press Start 2P', monospace",
                    }}
                  >
                    DISCONNECT
                  </button>
                </div>

                {/* Player card */}
                <div
                  style={{
                    background: "#E52521",
                    border: "5px solid #000",
                    boxShadow: "8px 8px 0 #000, 0 0 30px rgba(229,37,33,0.4)",
                    padding: "32px 40px",
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    position: "relative",
                    maxWidth: 420,
                    width: "100%",
                  }}
                >
                  <div style={{ position: "absolute", top: -20, left: -12, fontSize: 40 }} className="animate-bounce">🍄</div>
                  <div style={{ position: "absolute", bottom: -20, right: -12, fontSize: 40 }}>⭐</div>

                  <h1
                    style={{
                      fontSize: "clamp(20px, 4vw, 32px)",
                      color: "#fff",
                      letterSpacing: "4px",
                      textShadow: "4px 4px 0 #000",
                      marginBottom: 20,
                    }}
                  >
                    {playerData.x_username || "PLAYER"}
                  </h1>

                  <div
                    style={{
                      background: "rgba(0,0,0,0.55)",
                      border: "2px dashed rgba(255,255,255,0.25)",
                      padding: "16px 20px",
                      width: "100%",
                      marginBottom: 20,
                      display: "flex",
                      flexDirection: "column",
                      gap: 12,
                    }}
                  >
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <span style={{ fontSize: 9, color: "#fff", letterSpacing: "1px" }}>HIGH SCORE</span>
                      <span style={{ fontSize: 16, color: "#00d4ff", textShadow: "0 0 8px rgba(0,212,255,0.5)" }}>
                        {playerData.best_score || 0}
                      </span>
                    </div>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <span style={{ fontSize: 9, color: "#fff", letterSpacing: "1px" }}>TOTAL COINS</span>
                      <span style={{ fontSize: 16, color: "#FBD000", textShadow: "0 0 8px rgba(251,208,0,0.5)" }}>
                        {playerData.total_coins || 0}
                      </span>
                    </div>
                  </div>

                  <button
                    onClick={handleStartGame}
                    className="animate-pulse"
                    style={{
                      width: "100%",
                      background: "#00A800",
                      border: "5px solid #000",
                      boxShadow: "0 6px 0 #005200, 4px 10px 0 #000",
                      color: "#fff",
                      fontSize: "clamp(12px, 2vw, 18px)",
                      letterSpacing: "3px",
                      padding: "16px",
                      cursor: "pointer",
                      fontFamily: "'Press Start 2P', monospace",
                      transition: "all 0.1s",
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.background = "#FBD000";
                      e.currentTarget.style.color = "#000";
                      e.currentTarget.style.transform = "translateY(3px)";
                      e.currentTarget.style.boxShadow = "0 3px 0 #886600, 2px 5px 0 #000";
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.background = "#00A800";
                      e.currentTarget.style.color = "#fff";
                      e.currentTarget.style.transform = "translateY(0)";
                      e.currentTarget.style.boxShadow = "0 6px 0 #005200, 4px 10px 0 #000";
                    }}
                  >
                    START ARC RUN!
                  </button>
                </div>

                <div
                  style={{
                    marginTop: 20,
                    display: "flex",
                    gap: 24,
                    fontSize: 9,
                    color: "rgba(255,255,255,0.5)",
                    letterSpacing: "1px",
                    borderTop: "2px dashed rgba(255,255,255,0.1)",
                    paddingTop: 14,
                  }}
                >
                  <span>🕹 [SPACE] JUMP</span>
                  <span>⏸ [ESC] PAUSE</span>
                </div>
              </div>
            )}

            {/* LIFE LOST SCREEN */}
            {showLifeLost && (
              <div
                className="absolute inset-0 flex flex-col items-center justify-center z-40 p-4"
                style={{ background: "rgba(0,0,0,0.82)", backdropFilter: "blur(5px)" }}
              >
                <h2
                  style={{
                    fontSize: "clamp(22px, 4vw, 40px)",
                    color: "#FF2D78",
                    textShadow: "4px 4px 0 #000",
                    letterSpacing: "3px",
                    marginBottom: 20,
                  }}
                >
                  ATTEMPT FAILED
                </h2>

                <div
                  style={{
                    background: "#5C94FC",
                    border: "4px solid #000",
                    boxShadow: "6px 6px 0 #000",
                    padding: "20px 32px",
                    marginBottom: 20,
                    display: "flex",
                    flexDirection: "column",
                    gap: 12,
                    textAlign: "center",
                  }}
                >
                  <p style={{ fontSize: 12, color: "#fff", textShadow: "2px 2px 0 #000" }}>
                    SCORE: <span style={{ color: "#FBD000" }}>{score}</span>
                  </p>
                  <p style={{ fontSize: 12, color: "#fff", textShadow: "2px 2px 0 #000" }}>
                    LIVES: {"❤️".repeat(lives)}
                  </p>
                </div>

                {switchError && (
                  <div style={{ fontSize: 8, color: "#FF2D78", marginBottom: 12, textAlign: "center", maxWidth: 320 }}>
                    {switchError}
                  </div>
                )}

                <button
                  onClick={handleContinueAttempt}
                  style={{
                    background: "#00A800",
                    border: "4px solid #000",
                    boxShadow: "0 5px 0 #005200, 4px 9px 0 #000",
                    color: "#fff",
                    fontSize: 12,
                    letterSpacing: "2px",
                    padding: "14px 28px",
                    cursor: "pointer",
                    fontFamily: "'Press Start 2P', monospace",
                    marginBottom: 10,
                    transition: "all 0.1s",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = "#FBD000";
                    e.currentTarget.style.color = "#000";
                    e.currentTarget.style.transform = "translateY(2px)";
                    e.currentTarget.style.boxShadow = "0 3px 0 #886600, 2px 5px 0 #000";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = "#00A800";
                    e.currentTarget.style.color = "#fff";
                    e.currentTarget.style.transform = "translateY(0)";
                    e.currentTarget.style.boxShadow = "0 5px 0 #005200, 4px 9px 0 #000";
                  }}
                >
                  CONTINUE
                </button>

                <button
                  onClick={handleSubmitOnchainAttempt}
                  disabled={isPending}
                  style={{
                    background: isPending ? "#444" : "#E52521",
                    border: "4px solid #000",
                    boxShadow: isPending ? "none" : "0 5px 0 #8a0000, 4px 9px 0 #000",
                    color: "#fff",
                    fontSize: 11,
                    letterSpacing: "1px",
                    padding: "12px 24px",
                    cursor: isPending ? "not-allowed" : "pointer",
                    fontFamily: "'Press Start 2P', monospace",
                    opacity: isPending ? 0.6 : 1,
                    marginBottom: 10,
                    transition: "all 0.1s",
                  }}
                >
                  {isPending
                    ? "SAVING..."
                    : isOnArc
                    ? "SAVE ATTEMPT ONCHAIN"
                    : "⚡ SWITCH & SAVE ONCHAIN"}
                </button>

                <button
                  onClick={handleQuitGame}
                  style={{
                    fontSize: 9,
                    color: "rgba(255,255,255,0.5)",
                    background: "none",
                    border: "none",
                    cursor: "pointer",
                    textDecoration: "underline",
                    letterSpacing: "1px",
                    fontFamily: "'Press Start 2P', monospace",
                  }}
                >
                  QUIT & RETURN HOME
                </button>

                <p style={{ marginTop: 16, fontSize: 9, color: "rgba(255,255,255,0.35)", letterSpacing: "1px" }}
                   className="animate-pulse">
                  PRESS SPACE TO CONTINUE
                </p>
              </div>
            )}

            {/* PAUSE MENU */}
            {showPauseMenu && (
              <div
                className="absolute inset-0 flex flex-col items-center justify-center z-50 p-4"
                style={{ background: "rgba(0,0,0,0.85)", backdropFilter: "blur(6px)" }}
              >
                <h2
                  style={{
                    fontSize: "clamp(28px, 5vw, 52px)",
                    color: "#00d4ff",
                    textShadow: "6px 6px 0 #000",
                    letterSpacing: "4px",
                    marginBottom: 28,
                  }}
                >
                  PAUSED
                </h2>
                <button
                  onClick={handleTogglePause}
                  style={{
                    background: "#E52521",
                    border: "4px solid #000",
                    boxShadow: "0 5px 0 #8a0000, 4px 9px 0 #000",
                    color: "#fff",
                    fontSize: 13,
                    letterSpacing: "2px",
                    padding: "14px 32px",
                    cursor: "pointer",
                    fontFamily: "'Press Start 2P', monospace",
                    marginBottom: 14,
                    transition: "all 0.1s",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = "#FBD000";
                    e.currentTarget.style.color = "#000";
                    e.currentTarget.style.transform = "translateY(2px)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = "#E52521";
                    e.currentTarget.style.color = "#fff";
                    e.currentTarget.style.transform = "translateY(0)";
                  }}
                >
                  RESUME (SPACE)
                </button>
                <button
                  onClick={handleQuitGame}
                  style={{
                    fontSize: 9,
                    color: "rgba(255,255,255,0.5)",
                    background: "none",
                    border: "none",
                    cursor: "pointer",
                    textDecoration: "underline",
                    letterSpacing: "1px",
                    fontFamily: "'Press Start 2P', monospace",
                    marginTop: 8,
                  }}
                >
                  QUIT & RETURN HOME
                </button>
                <p style={{ marginTop: 20, fontSize: 9, color: "rgba(255,255,255,0.3)", letterSpacing: "1px" }}>
                  PRESS ESC TO RESUME
                </p>
              </div>
            )}

            {/* GAME OVER */}
            {showGameOver && (
              <GameOver
                score={score}
                coins={coins}
                duration={finalDuration}
                bestScore={playerData.best_score}
                onPlayAgain={handlePlayAgain}
                onSubmitOnchain={handleSubmitOnchain}
                isSubmitting={isPending}
                isOnArc={isOnArc}
                walletAddress={playerData.wallet_address}
                switchError={switchError}
              />
            )}
          </div>

          {/* Bottom control bar */}
          {!showGameOver && (
            <div
              style={{
                width: "100%",
                marginTop: 12,
                background: "rgba(10,10,20,0.9)",
                border: "2px solid #222",
                borderRadius: 10,
                padding: "10px 20px",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                boxShadow: "0 4px 0 #000",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <div
                  style={{
                    background: "#E52521",
                    border: "3px solid #8a0000",
                    borderBottom: "3px solid #000",
                    padding: "6px 10px",
                    fontSize: 10,
                    color: "#fff",
                    boxShadow: "0 3px 0 #000",
                    fontFamily: "'Press Start 2P', monospace",
                  }}
                >
                  SPACE ↑
                </div>
                <span style={{ fontSize: 9, color: "rgba(255,255,255,0.5)", letterSpacing: "1px" }}>
                  JUMP
                </span>
              </div>

              <button
                onClick={() => setShowLeaderboard(!showLeaderboard)}
                style={{
                  background: showLeaderboard ? "#FBD000" : "#00A800",
                  border: "3px solid #000",
                  boxShadow: showLeaderboard ? "0 3px 0 #886600, 2px 5px 0 #000" : "0 3px 0 #005200, 2px 5px 0 #000",
                  color: showLeaderboard ? "#000" : "#fff",
                  fontSize: 9,
                  letterSpacing: "2px",
                  padding: "8px 16px",
                  cursor: "pointer",
                  fontFamily: "'Press Start 2P', monospace",
                  transition: "all 0.1s",
                  borderRadius: 4,
                }}
              >
                {showLeaderboard ? "HIDE SCORES" : "VIEW LEADERBOARD"}
              </button>
            </div>
          )}
        </div>
      </div>

      {/* LEADERBOARD OVERLAY */}
      {showLeaderboard && !showGameOver && (
        <div
          className="absolute inset-0 z-50 flex items-center justify-center p-4"
          style={{ background: "rgba(0,0,0,0.82)", backdropFilter: "blur(6px)" }}
        >
          <div
            style={{
              width: "100%",
              maxWidth: 480,
              borderRadius: 12,
              border: "5px solid #000",
              boxShadow: "10px 10px 0 #000, 0 0 40px rgba(229,37,33,0.3)",
              overflow: "hidden",
              background: "#FFA500",
              position: "relative",
            }}
          >
            <button
              onClick={() => setShowLeaderboard(false)}
              style={{
                position: "absolute",
                top: 10,
                right: 10,
                zIndex: 10,
                background: "#E52521",
                border: "3px solid #000",
                color: "#fff",
                padding: "6px 12px",
                fontSize: 10,
                cursor: "pointer",
                boxShadow: "3px 3px 0 #000",
                fontFamily: "'Press Start 2P', monospace",
              }}
            >
              ✕
            </button>
            <Leaderboard currentUser={playerData.wallet_address} />
          </div>
        </div>
      )}

      {txHash && <TxToast txHash={txHash} />}
    </div>
  );
}