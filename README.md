# 🎮 ArcRunner

> **Infinite side-scrolling Web3 platformer on Arc Testnet**  
> Run. Jump. Collect. Submit your score onchain.

![ArcRunner Banner](https://img.shields.io/badge/ARC-TESTNET-00d4ff?style=for-the-badge&labelColor=000000)
![Built With](https://img.shields.io/badge/BUILT%20WITH-REACT%20%2B%20VITE-E52521?style=for-the-badge&labelColor=000000)
![License](https://img.shields.io/badge/LICENSE-MIT-00A800?style=for-the-badge&labelColor=000000)

---

## 🕹️ Play Now

**🌐 Live App:** [arcrunner.vercel.app](https://arcrunner.vercel.app)

Connect your EVM wallet → switch to Arc Testnet → start running!

---

## 📸 Screenshots

| Home Screen | Gameplay | Game Over |
|---|---|---|
| Connect wallet, view leaderboard | Run, jump, collect coins & powerups | Submit score onchain to Arc Testnet |

---

## ✨ Features

- **Infinite Platformer** — custom HTML5 Canvas 2D game engine, no libraries, 60fps fixed timestep
- **Web3 Native** — connect with MetaMask, Coinbase, Rainbow, Rabby via RainbowKit
- **Onchain Scores** — submit your score permanently to a Solidity smart contract on Arc Testnet
- **Leaderboard** — realtime top scores via Supabase with live subscription
- **Powerups** — Shield, Speed Boost, Star (2x score), Heart (+1 life)
- **Parallax Backgrounds** — day → sunset → night → sunrise cycle every 5000 score
- **Particle System** — coin collect, death, powerup effects
- **Auto Network Switch** — detects wrong network and switches to Arc Testnet automatically

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18 + TypeScript + Vite 5 |
| Styling | Tailwind CSS |
| Web3 / Wallet | wagmi v2 + viem v2 + RainbowKit v2 |
| Blockchain | Arc Testnet (Chain ID: 5042002) |
| Database | Supabase (PostgreSQL + Realtime) |
| Game Engine | Custom HTML5 Canvas 2D |
| Smart Contract | Solidity 0.8.20 via Hardhat |
| Deployment | Vercel |

---

## ⛓️ Arc Testnet

| Property | Value |
|---|---|
| Network Name | Arc Testnet |
| Chain ID | `5042002` |
| RPC URL | `https://rpc.testnet.arc.network` |
| Explorer | [testnet.arcscan.app](https://testnet.arcscan.app) |
| Native Currency | USDC |
| Faucet | [faucet.circle.com](https://faucet.circle.com) |

---

## 🎮 How to Play

1. **Connect** your EVM wallet (MetaMask recommended)
2. **Switch** to Arc Testnet — the app will prompt you automatically
3. **Enter** your X (Twitter) username on first visit
4. Press **SPACE** or **tap** the screen to jump
5. **Double jump** while airborne for extra height
6. **Collect coins** — regular (+$10) and gold (+$50)
7. **Grab powerups** — shield, speed, star, heart
8. **Avoid obstacles** — spikes and bats
9. On game over — **submit your score onchain** to the Arc Testnet leaderboard

### Controls
| Key | Action |
|---|---|
| `SPACE` / `↑` | Jump / Double Jump |
| `ESC` | Pause |
| Click / Tap | Jump |

---

## 🚀 Running Locally

### Prerequisites
- Node.js 18+
- An EVM wallet (MetaMask)
- Supabase account
- WalletConnect Project ID (from [cloud.walletconnect.com](https://cloud.walletconnect.com))

### 1. Clone & Install

```bash
git clone https://github.com/yourusername/arcrunner.git
cd arcrunner
npm install
```

### 2. Environment Variables

Create a `.env.local` file in the project root:

```env
VITE_SUPABASE_URL=https://xxxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGci...
VITE_WALLETCONNECT_PROJECT_ID=abc123...
VITE_ARC_CONTRACT_ADDRESS=0xYourContractAddress
VITE_ARC_RPC_URL=https://rpc.testnet.arc.network
VITE_ARC_CHAIN_ID=5042002
```

### 3. Supabase Setup

Run this SQL in your Supabase dashboard:

```sql
-- Players table
CREATE TABLE players (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  wallet_address text UNIQUE NOT NULL,
  x_username text UNIQUE NOT NULL,
  best_score integer DEFAULT 0,
  total_games integer DEFAULT 0,
  total_coins integer DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

-- Game sessions table
CREATE TABLE game_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  wallet_address text NOT NULL,
  x_username text NOT NULL,
  score integer NOT NULL,
  coins_collected integer NOT NULL,
  duration_seconds integer NOT NULL,
  powerups_used integer DEFAULT 0,
  tx_hash text,
  created_at timestamptz DEFAULT now()
);

-- Enable public access (RLS policies)
ALTER TABLE players ENABLE ROW LEVEL SECURITY;
ALTER TABLE game_sessions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public read players" ON players FOR SELECT USING (true);
CREATE POLICY "Public insert players" ON players FOR INSERT WITH CHECK (true);
CREATE POLICY "Public update players" ON players FOR UPDATE USING (true);
CREATE POLICY "Public read sessions" ON game_sessions FOR SELECT USING (true);
CREATE POLICY "Public insert sessions" ON game_sessions FOR INSERT WITH CHECK (true);
```

### 4. Deploy Smart Contract (optional)

```bash
cd hardhat
npm install

# Add to hardhat/.env.local:
# DEPLOYER_PRIVATE_KEY=0xYourPrivateKey

npx hardhat run scripts/deploy.ts --network arcTestnet
# Copy the printed address → paste as VITE_ARC_CONTRACT_ADDRESS
```

### 5. Start Dev Server

```bash
cd ..         # back to project root
npm run dev
```

Open [http://localhost:5173](http://localhost:5173)

---

## 📁 Project Structure

```
arcrunner/
├── src/
│   ├── components/       # React UI components
│   │   ├── LoginScreen   # Landing page
│   │   ├── GameScreen    # Main game wrapper + overlays
│   │   ├── GameCanvas    # HTML5 canvas wrapper
│   │   ├── HUD           # Score, lives, coins, powerups
│   │   ├── GameOver      # End screen + onchain submit
│   │   ├── Leaderboard   # Realtime top scores
│   │   └── TxToast       # Transaction confirmation toast
│   ├── game/             # Custom game engine
│   │   ├── engine.ts     # Game loop, spawning, collisions
│   │   ├── renderer.ts   # All canvas drawing
│   │   ├── player.ts     # Physics, jump, powerup timers
│   │   ├── platform.ts   # Platform generation
│   │   ├── coin.ts       # Coin logic
│   │   ├── obstacle.ts   # Spike & bat enemies
│   │   ├── powerup.ts    # Powerup pickups
│   │   ├── particle.ts   # Particle effects
│   │   └── audio.ts      # Web Audio API sounds
│   ├── hooks/
│   │   ├── usePlayer.ts  # Supabase player CRUD
│   │   └── useContract.ts # wagmi score submission
│   └── config/
│       ├── arcChain.ts   # Arc Testnet chain definition
│       ├── wagmi.ts      # wagmi + RainbowKit config
│       └── supabase.ts   # Supabase client
├── hardhat/              # Smart contract (separate package)
│   └── contracts/
│       └── ArcRunner.sol
├── index.html
└── vercel.json
```

---

## 📜 Smart Contract

**ArcRunner.sol** — deployed on Arc Testnet

```solidity
function submitScore(uint256 score, uint256 coins, uint256 duration) external
function getBestScore(address player) external view returns (uint256)
function getTopScores(uint256 limit) external view returns (ScoreEntry[] memory)
```

Emits `ScoreSubmitted(address player, uint256 score, uint256 coins, uint256 duration, uint256 timestamp)` on every submission.

---

## 🔮 Roadmap

- [ ] Mobile touch controls improvement
- [ ] Sound toggle in HUD
- [ ] More enemy types
- [ ] Daily challenge mode
- [ ] NFT minting for all-time high scores
- [ ] Arc Mainnet deployment when available
- [ ] Wallet-to-wallet score challenges

---

## 🤝 Contributing

Pull requests are welcome! For major changes please open an issue first.

```bash
git checkout -b feature/your-feature
git commit -m "add your feature"
git push origin feature/your-feature
# open a Pull Request
```

---

## 📄 License

MIT — do whatever you want with it.

---

<div align="center">

Built on **[Arc Testnet](https://arc.network)** by Circle &nbsp;·&nbsp; Powered by **USDC**

⭐ Star this repo if you had fun playing!

</div>
