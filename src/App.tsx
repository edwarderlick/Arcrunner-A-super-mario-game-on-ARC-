import React, { useEffect, useState } from "react";
import { useAccount, useChainId } from "wagmi";
import { LoginScreen } from "./components/LoginScreen";
import { GameScreen } from "./components/GameScreen";
import { UsernameModal } from "./components/UsernameModal";
import { WrongNetworkModal } from "./components/WrongNetworkModal";
import { usePlayer } from "./hooks/usePlayer";
import { arcTestnet } from "./config/arcChain";

export default function App() {
  const { isConnected, address } = useAccount();
  const chainId = useChainId();
  const { player, loading, fetchPlayer, createPlayer } = usePlayer(address);
  const [showUsernameModal, setShowUsernameModal] = useState(false);
  const [modalSubmitting, setModalSubmitting] = useState(false);

  useEffect(() => {
    if (isConnected && address) {
      fetchPlayer().then(() => {
        // fetchPlayer sets state asynchronously, so we handle modal logic in another effect based on `player` and `loading`
      });
    } else {
      setShowUsernameModal(false);
    }
  }, [isConnected, address, fetchPlayer]);

  useEffect(() => {
    // If done loading and connected but no player, prompt for username
    if (isConnected && !loading) {
      if (!player) {
        setShowUsernameModal(true);
      } else {
        setShowUsernameModal(false);
      }
    }
  }, [isConnected, loading, player]);

  const handleUsernameSubmit = async (username: string) => {
    setModalSubmitting(true);
    await createPlayer(username);
    setModalSubmitting(false);
    setShowUsernameModal(false);
  };

  if (!isConnected) {
    return <LoginScreen />;
  }

  if (chainId !== arcTestnet.id) {
    return <WrongNetworkModal />;
  }

  if (loading && !player) {
    return (
      <div className="flex flex-col min-h-screen bg-[#5C94FC] relative overflow-hidden font-mono select-none items-center justify-center">
        <div
          className="text-white font-bold text-2xl animate-pulse tracking-widest uppercase z-10"
          style={{
            fontFamily: "'Press Start 2P', system-ui",
            textShadow: "2px 2px 0 #000",
          }}
        >
          LOADING...
        </div>
      </div>
    );
  }

  return (
    <>
      <div
        className="crt-effect"
        style={{ pointerEvents: "none", zIndex: 9999 }}
      ></div>
      {player && <GameScreen playerData={player} />}
      {showUsernameModal && (
        <UsernameModal
          onSubmit={handleUsernameSubmit}
          isSubmitting={modalSubmitting}
        />
      )}
    </>
  );
}
