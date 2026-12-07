import { CONTENT_VERSION, STAGES, TALENTS } from './content';
import { findWinningLines } from './engine';
import type { GameState, HeroId, Player, RunState, TalentId } from './types';

export const SAVE_KEY = 'mach-gioi.save.v1';
export const BACKUP_KEY = 'mach-gioi.save.backup.v1';
const MAX_SAVE_LENGTH = 500_000;
const PLAYERS: Player[] = ['X', 'O'];

function object(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}
function integer(value: unknown, min: number, max: number): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= min && value <= max;
}
function player(value: unknown): value is Player { return value === 'X' || value === 'O'; }
function hero(value: unknown): value is HeroId { return value === 'weaver' || value === 'warden'; }
function talents(value: unknown, owner: HeroId): value is TalentId[] {
  return Array.isArray(value) && value.length <= 2 && new Set(value).size === value.length
    && value.every(id => typeof id === 'string' && Object.hasOwn(TALENTS, id) && TALENTS[id as TalentId].hero === owner);
}
function indices(value: unknown, max: number, minLength = 0, maxLength = max + 1): value is number[] {
  return Array.isArray(value) && value.length >= minLength && value.length <= maxLength
    && new Set(value).size === value.length && value.every(index => integer(index, 0, max));
}
function consecutive(cells: number[], size: number): boolean {
  const ordered = [...cells].sort((a, b) => a - b);
  if (ordered.length < 2) return false;
  const row = Math.floor(ordered[1] / size) - Math.floor(ordered[0] / size);
  const col = ordered[1] % size - ordered[0] % size;
  if (Math.abs(row) > 1 || Math.abs(col) > 1 || (row === 0 && col === 0)) return false;
  return ordered.slice(1).every((index, i) => Math.floor(index / size) - Math.floor(ordered[i] / size) === row
    && index % size - ordered[i] % size === col);
}

function validMatch(value: unknown): value is GameState {
  if (!object(value) || value.version !== 1 || !object(value.rules)) return false;
  const rules = value.rules;
  if (rules.id !== 'mach' || rules.size !== 15 || rules.winLength !== 5 || rules.overlineWins !== true
    || rules.blockedEndsPreventWin !== false || rules.maxTurns !== 200
    || !integer(rules.fatigueExtra, 0, 1) || !player(rules.startingPlayer)) return false;
  const size = rules.size;
  const last = size * size - 1;
  if (!player(value.turn) || !integer(value.ply, 0, rules.maxTurns) || !object(value.turns)
    || !object(value.players) || !object(value.conduits)) return false;
  for (const side of PLAYERS) {
    if (!integer(value.turns[side], 0, rules.maxTurns + 1)) return false;
    const fighter = value.players[side];
    if (!object(fighter) || !hero(fighter.hero) || !talents(fighter.talents, fighter.hero)) return false;
  }
  if ((value.turns[value.turn] as number) < 1) return false;
  const totalTurns = (value.turns.X as number) + (value.turns.O as number);
  if (totalTurns < value.ply || totalTurns > value.ply + 1) return false;
  if (!Array.isArray(value.board) || value.board.length !== last + 1) return false;
  const glyphIds = new Set<string>();
  for (const glyph of value.board) {
    if (glyph === null) continue;
    if (!object(glyph) || !player(glyph.owner) || typeof glyph.id !== 'string'
      || glyph.id.length === 0 || glyph.id.length > 60 || glyphIds.has(glyph.id)
      || (glyph.sleepUntil !== null && !integer(glyph.sleepUntil, 1, rules.maxTurns + 10))) return false;
    glyphIds.add(glyph.id);
  }
  for (const side of PLAYERS) {
    const conduit = value.conduits[side];
    if (conduit === null) continue;
    if (!object(conduit) || !indices(conduit.cells, last, 3, 3)
      || !consecutive(conduit.cells, size) || !integer(conduit.readyAt, 1, (value.turns[side] as number) + 1)) return false;
    for (const index of conduit.cells) {
      const glyph = value.board[index];
      if (!object(glyph) || glyph.owner !== side || glyph.sleepUntil !== null) return false;
    }
  }
  if (!Array.isArray(value.seals) || value.seals.length > 4) return false;
  const sealedIndices = new Set<number>();
  for (const seal of value.seals) {
    if (!object(seal) || !integer(seal.index, 0, last) || !player(seal.owner)
      || !integer(seal.expiresAt, 1, rules.maxTurns + 2) || value.board[seal.index] !== null
      || sealedIndices.has(seal.index)) return false;
    sealedIndices.add(seal.index);
  }
  if (!indices(value.lastMove, last, 0, 4) || !Array.isArray(value.history)
    || value.history.length !== value.ply) return false;
  for (let i = 0; i < value.history.length; i++) {
    const event = value.history[i];
    if (!object(event) || event.ply !== i + 1 || !player(event.player)
      || typeof event.text !== 'string' || event.text.length > 300 || !indices(event.cells, last, 0, 4)) return false;
    const expected = i % 2 === 0 ? rules.startingPlayer : (rules.startingPlayer === 'X' ? 'O' : 'X');
    if (event.player !== expected) return false;
  }
  if (value.result !== null) {
    if (!object(value.result) || (value.result.winner !== null && !player(value.result.winner))
      || !['line', 'full', 'limit'].includes(value.result.reason as string) || !Array.isArray(value.result.lines)) return false;
    if (value.result.reason === 'line') {
      if (!player(value.result.winner) || value.result.lines.length < 1 || value.result.lines.length > last) return false;
      for (const line of value.result.lines) {
        if (!indices(line, last, 5, size) || !consecutive(line, size)) return false;
        for (const index of line) {
          const glyph = value.board[index];
          if (!object(glyph) || glyph.owner !== value.result.winner || glyph.sleepUntil !== null) return false;
        }
      }
    } else if (value.result.winner !== null || value.result.lines.length !== 0) return false;
  }
  // Reuse the game's evaluator rather than maintaining another set of win rules.
  const checked = value as unknown as GameState;
  const xLines = findWinningLines(checked, 'X');
  const oLines = findWinningLines(checked, 'O');
  if (xLines.length && oLines.length) return false;
  if (checked.result?.reason === 'line') {
    const expectedLines = checked.result.winner === 'X' ? xLines : oLines;
    const normalized = (lines: number[][]) => lines.map(line => [...line].sort((a, b) => a - b).join(',')).sort();
    if (JSON.stringify(normalized(checked.result.lines)) !== JSON.stringify(normalized(expectedLines))) return false;
  } else if (xLines.length || oLines.length) return false;
  if (checked.result?.reason === 'limit' && checked.ply !== checked.rules.maxTurns) return false;
  if (checked.result?.reason === 'full' && (checked.board.some(glyph => glyph === null || glyph.sleepUntil !== null) || checked.seals.length)) return false;
  const starter = rules.startingPlayer;
  const follower = starter === 'X' ? 'O' : 'X';
  const normalTurn = checked.ply % 2 === 0 ? starter : follower;
  const normalClock = checked.turn === normalTurn
    && checked.turns[starter] === 1 + Math.floor(checked.ply / 2)
    && checked.turns[follower] === Math.ceil(checked.ply / 2);
  const finishedBeforeAdvance = checked.result?.reason === 'line' && checked.ply > 0
    && checked.turn !== normalTurn && checked.turns[starter] === Math.ceil(checked.ply / 2)
    && checked.turns[follower] === Math.floor(checked.ply / 2);
  if (!normalClock && !finishedBeforeAdvance) return false;
  return true;
}

/** Validate the entire persisted shape before any value reaches the game or UI. */
export function validateRunState(value: unknown): value is RunState {
  if (!object(value) || value.version !== 1 || value.contentVersion !== CONTENT_VERSION
    || !integer(value.seed, 0, 0xffffffff) || !['journey', 'duel', 'practice'].includes(value.mode as string)
    || !hero(value.hero) || !integer(value.stage, 0, STAGES.length - 1)
    || !talents(value.talents, value.hero) || !integer(value.retryCount, 0, 100_000)
    || !integer(value.completedStages, 0, STAGES.length)
    || !['playing', 'reward', 'complete', 'defeat'].includes(value.status as string) || !validMatch(value.match)) return false;
  const match = value.match;
  const journey = value.mode === 'journey';
  if (!journey && (value.stage !== 0 || value.talents.length !== 0)) return false;
  if (value.talents.length > value.stage || match.players.X.hero !== value.hero
    || JSON.stringify(match.players.X.talents) !== JSON.stringify(value.talents) || match.players.O.talents.length !== 0) return false;
  const encounter = STAGES[journey ? value.stage : 0];
  const expectedEnemy = value.mode === 'duel' ? (value.hero === 'weaver' ? 'warden' : 'weaver') : encounter.opponentHero;
  const boss = journey && encounter.boss;
  if (match.players.O.hero !== expectedEnemy || match.rules.fatigueExtra !== (boss ? 1 : 0)
    || match.rules.startingPlayer !== (boss ? 'O' : 'X')) return false;
  if (value.status === 'playing') return match.result === null && value.completedStages === (journey ? value.stage : 0);
  if (match.result === null) return false;
  if (value.status === 'reward') return journey && value.stage < STAGES.length - 1
    && match.result.winner === 'X' && value.completedStages === value.stage + 1;
  if (value.status === 'complete') return journey
    ? value.stage === STAGES.length - 1 && match.result.winner === 'X' && value.completedStages === STAGES.length
    : value.completedStages === 1 && (value.mode === 'duel' || match.result.winner === 'X');
  return value.mode !== 'duel' && match.result.winner !== 'X' && value.completedStages === (journey ? value.stage : 0);
}

type Envelope = { schemaVersion: 1; contentVersion: string; savedAt: string; run: RunState };
function parseSave(raw: string | null): RunState | null {
  if (raw === null || raw.length > MAX_SAVE_LENGTH) return null;
  try {
    const envelope: unknown = JSON.parse(raw);
    if (!object(envelope) || envelope.schemaVersion !== 1 || envelope.contentVersion !== CONTENT_VERSION
      || typeof envelope.savedAt !== 'string' || !Number.isFinite(Date.parse(envelope.savedAt))
      || !validateRunState(envelope.run)) return null;
    return envelope.run;
  } catch { return null; }
}

function getStorage(storage?: Storage): Storage {
  if (storage) return storage;
  if (typeof globalThis.localStorage === 'undefined') throw new Error('Thiết bị chưa hỗ trợ lưu tiến trình.');
  return globalThis.localStorage;
}

export function saveRun(run: RunState, storage?: Storage): { ok: boolean; error?: string } {
  if (!validateRunState(run)) return { ok: false, error: 'Trạng thái chưa hợp lệ để lưu. Bản lưu cũ được giữ nguyên.' };
  try {
    const target = getStorage(storage);
    const previous = target.getItem(SAVE_KEY);
    const envelope: Envelope = { schemaVersion: 1, contentVersion: CONTENT_VERSION, savedAt: new Date().toISOString(), run };
    const next = JSON.stringify(envelope);
    if (next.length > MAX_SAVE_LENGTH) return { ok: false, error: 'Tiến trình vượt giới hạn lưu. Bản lưu cũ được giữ nguyên.' };
    // Preserve the last valid primary before the atomic primary replacement.
    // A corrupt primary must never overwrite a healthy backup.
    if (previous && parseSave(previous)) target.setItem(BACKUP_KEY, previous);
    target.setItem(SAVE_KEY, next);
    return { ok: true };
  } catch {
    return { ok: false, error: 'Không lưu được trên thiết bị. Hãy kiểm tra dung lượng hoặc quyền lưu của trình duyệt; ván hiện tại vẫn trong bộ nhớ.' };
  }
}

export function loadRun(storage?: Storage): { run: RunState | null; warning?: string } {
  try {
    const target = getStorage(storage);
    const primary = target.getItem(SAVE_KEY);
    const backup = target.getItem(BACKUP_KEY);
    if (primary === null && backup === null) return { run: null };
    const run = parseSave(primary);
    if (run) return { run };
    const recovered = parseSave(backup);
    if (recovered) return { run: recovered, warning: 'Bản lưu gần nhất không đọc được. Đã khôi phục bản hợp lệ trước đó; một số nước cuối có thể chưa được giữ.' };
    return { run: null, warning: 'Bản lưu bị lỗi hoặc thuộc phiên bản không tương thích. Dữ liệu cũ vẫn được giữ; bạn có thể bắt đầu hành trình mới.' };
  } catch {
    return { run: null, warning: 'Không đọc được bộ nhớ trên thiết bị. Bạn vẫn có thể chơi, nhưng chưa thể bảo đảm lưu và tiếp tục.' };
  }
}

export function clearRun(storage?: Storage): void {
  const target = getStorage(storage);
  target.removeItem(SAVE_KEY);
  target.removeItem(BACKUP_KEY);
}
