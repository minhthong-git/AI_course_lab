export type Player = 'X' | 'O';
export type HeroId = 'weaver' | 'warden';
export type TalentId = 'long-weave' | 'diagonal-weave' | 'wide-seal' | 'diagonal-seal';
export interface Fighter { hero: HeroId; talents: TalentId[] }
export interface Glyph { id: string; owner: Player; sleepUntil: number | null }
export interface Conduit { cells: number[]; readyAt: number }
export interface Seal { index: number; owner: Player; expiresAt: number }
export interface RuleSet {
  id: 'classic' | 'mach'; size: number; winLength: number;
  overlineWins: boolean; blockedEndsPreventWin: boolean;
  maxTurns: number; fatigueExtra: number; startingPlayer: Player;
}
export interface GameResult { winner: Player | null; reason: 'line' | 'full' | 'limit'; lines: number[][] }
export interface GameEvent { ply: number; player: Player; text: string; cells: number[] }
export interface GameState {
  version: 1; rules: RuleSet; board: (Glyph | null)[]; turn: Player;
  turns: Record<Player, number>; ply: number; players: Record<Player, Fighter>;
  conduits: Record<Player, Conduit | null>; seals: Seal[];
  result: GameResult | null; history: GameEvent[]; lastMove: number[];
}
export type GameAction =
  | { type: 'place'; at: number; conduit?: number[] }
  | { type: 'shift'; moves: [{ from: number; to: number }, { from: number; to: number }] }
  | { type: 'seal'; targets: [number, number] }
  | { type: 'wait' };
export type ActionResult = { ok: true; state: GameState } | { ok: false; error: string };
export interface GameOptions { rules?: Partial<RuleSet>; players?: Partial<Record<Player, Fighter>> }
export type RunMode = 'journey' | 'duel' | 'practice';
export interface RunState {
  version: 1; contentVersion: string; seed: number; mode: RunMode;
  hero: HeroId; stage: number; talents: TalentId[];
  status: 'playing' | 'reward' | 'complete' | 'defeat';
  match: GameState; completedStages: number; retryCount: number;
}
