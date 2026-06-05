import React, { useState } from "react";

interface UsernameModalProps {
  onSubmit: (username: string) => Promise<void>;
  isSubmitting: boolean;
}

export function UsernameModal({ onSubmit, isSubmitting }: UsernameModalProps) {
  const [username, setUsername] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    let clean = username.trim().replace(/^@/, "");
    if (!clean) {
      setError("Username required");
      return;
    }
    if (!/^[a-zA-Z0-9_]{1,15}$/.test(clean)) {
      setError("1-15 chars, alphanumeric & underscores only");
      return;
    }

    try {
      await onSubmit(clean);
    } catch (err: any) {
      setError(err.message || "Error saving username");
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4 font-mono">
      <div className="bg-[#5C94FC] border-4 border-black p-8 shadow-[12px_12px_0_rgba(0,0,0,0.5)] max-w-md w-full relative">
        <h2
          className="font-bold text-[#E52521] text-2xl mb-2 text-center uppercase tracking-widest"
          style={{
            fontFamily: "'Press Start 2P', system-ui",
            textShadow: "2px 2px 0 #000",
          }}
        >
          NEW PLAYER
        </h2>
        <p
          className="text-white text-center mb-8 text-xs font-bold uppercase tracking-wider"
          style={{ textShadow: "1px 1px 0 #000" }}
        >
          Enter your name to join the game.
        </p>

        <form onSubmit={handleSubmit} className="flex flex-col gap-6">
          <div className="flex flex-col gap-2">
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="PLAYER 1"
              className="bg-white border-4 border-black p-4 text-black text-lg outline-none font-bold uppercase"
              maxLength={16}
            />
            {error && (
              <span
                className="text-[#FBD000] text-[10px] uppercase font-bold tracking-wider"
                style={{ textShadow: "1px 1px 0 #000" }}
              >
                {error}
              </span>
            )}
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-4 bg-[#E52521] border-4 border-black text-white font-bold text-[12px] uppercase tracking-widest hover:bg-white hover:text-black shadow-[4px_4px_0_#000] transition-all disabled:opacity-50 disabled:cursor-wait"
          >
            {isSubmitting ? "LOADING..." : "START GAME"}
          </button>
        </form>
      </div>
    </div>
  );
}
