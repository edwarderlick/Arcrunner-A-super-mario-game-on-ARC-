import React, { useEffect, useRef, useState } from "react";
import { GameEngine } from "../game/engine";
import { CANVAS_WIDTH, CANVAS_HEIGHT } from "../game/constants";

interface GameCanvasProps {
  onGameOver: (
    score: number,
    coins: number,
    duration: number,
    powerups: number
  ) => void;
  onHUDUpdate: (
    score: number,
    lives: number,
    coins: number,
    speedTimer: number,
    starTimer: number
  ) => void;
  onLifeLost: (lives: number, duration: number) => void;
  isPlaying: boolean;
  isPaused: boolean;
}

export function GameCanvas({
  onGameOver,
  onHUDUpdate,
  onLifeLost,
  isPlaying,
  isPaused,
}: GameCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<GameEngine | null>(null);
  const [isShaking, setIsShaking] = useState(false);

  useEffect(() => {
    if (!canvasRef.current) return;
    engineRef.current = new GameEngine(canvasRef.current);
    engineRef.current.onGameOver = onGameOver;
    engineRef.current.onHUDUpdate = onHUDUpdate;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === "Space" || e.code === "ArrowUp") {
        e.preventDefault();
        engineRef.current?.handleInput("jump");
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      engineRef.current?.stop();
    };
  }, []);

  useEffect(() => {
    if (engineRef.current) {
      engineRef.current.onGameOver = onGameOver;
      engineRef.current.onHUDUpdate = onHUDUpdate;
      engineRef.current.onLifeLost = (lives, duration) => {
        setIsShaking(true);
        setTimeout(() => setIsShaking(false), 500);
        setTimeout(() => onLifeLost(lives, duration), 600);
      };
    }
  }, [onGameOver, onHUDUpdate, onLifeLost]);

  useEffect(() => {
    if (isPlaying && !isPaused) {
      if (
        engineRef.current?.isGameOver === false &&
        engineRef.current?.player.lives > 0 &&
        engineRef.current?.player.lives < 5
      ) {
        engineRef.current?.resume();
      } else {
        engineRef.current?.start();
      }
    } else if (isPaused || !isPlaying) {
      engineRef.current?.stop();
    }
  }, [isPlaying, isPaused]);

  const handlePointerDown = (e: React.PointerEvent) => {
    e.preventDefault();
    engineRef.current?.handleInput("jump");
  };

  return (
    <div
      className={`relative w-full bg-[#5C94FC] ${isShaking ? "animate-shake" : ""}`}
      style={{
        // Scale canvas to fill container width while preserving the game's aspect ratio
        aspectRatio: `${CANVAS_WIDTH} / ${CANVAS_HEIGHT}`,
      }}
    >
      {/* Scanline overlay */}
      <div
        className="absolute inset-0 pointer-events-none z-10"
        style={{
          background:
            "repeating-linear-gradient(rgba(0,0,0,0) 0px, rgba(0,0,0,0) 2px, rgba(0,0,0,0.07) 3px, rgba(0,0,0,0.07) 4px)",
        }}
      />

      {/* The actual canvas — drawn at native resolution, CSS-scaled to fill */}
      <canvas
        ref={canvasRef}
        width={CANVAS_WIDTH}
        height={CANVAS_HEIGHT}
        onPointerDown={handlePointerDown}
        className="absolute inset-0 w-full h-full block touch-none cursor-pointer"
        style={{ imageRendering: "pixelated" }}
      />

      {/* Jump hint */}
      <div
        className="absolute bottom-4 left-0 right-0 text-center pointer-events-none z-10 font-press-start text-white/50 animate-pulse"
        style={{ fontSize: 10, letterSpacing: "2px" }}
      >
        TAP OR CLICK TO JUMP
      </div>
    </div>
  );
}