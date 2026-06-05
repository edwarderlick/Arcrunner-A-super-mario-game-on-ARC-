export interface Player {
  id?: string;
  wallet_address: string;
  x_username: string;
  best_score: number;
  total_games: number;
  total_coins: number;
  created_at?: string;
}

export interface GameSession {
  id?: string;
  wallet_address: string;
  x_username: string;
  score: number;
  coins_collected: number;
  duration_seconds: number;
  powerups_used: number;
  tx_hash?: string;
  created_at?: string;
}

export type PowerupType = "shield" | "speed" | "star" | "heart";

export interface PowerupDetails {
  type: PowerupType;
  x: number;
  y: number;
  radius: number;
  collected: boolean;
}

export interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}
