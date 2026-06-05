import { createClient } from "@supabase/supabase-js";

/*
-- Run this SQL in Supabase SQL Editor:
CREATE TABLE players (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  wallet_address text UNIQUE NOT NULL,
  x_username text UNIQUE NOT NULL,
  best_score integer DEFAULT 0,
  total_games integer DEFAULT 0,
  total_coins integer DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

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

ALTER TABLE players ENABLE ROW LEVEL SECURITY;
ALTER TABLE game_sessions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "public read players" ON players FOR SELECT USING (true);
CREATE POLICY "public insert players" ON players FOR INSERT WITH CHECK (true);
CREATE POLICY "public update players" ON players FOR UPDATE USING (true);
CREATE POLICY "public read sessions" ON game_sessions FOR SELECT USING (true);
CREATE POLICY "public insert sessions" ON game_sessions FOR INSERT WITH CHECK (true);
*/

const supabaseUrl =
  import.meta.env.VITE_SUPABASE_URL || "https://placeholder.supabase.co";
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY || "placeholder";

export const supabase = createClient(supabaseUrl, supabaseKey);
