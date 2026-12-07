import type { ActionResult, Fighter, GameAction, GameOptions, GameResult, GameState, Glyph, Player, RuleSet, TalentId } from './types';

export const DEFAULT_RULES: RuleSet = Object.freeze({
  id: 'mach', size: 15, winLength: 5, overlineWins: true,
  blockedEndsPreventWin: false, maxTurns: 200, fatigueExtra: 0, startingPlayer: 'X',
});
const DIRECTIONS = [[0, 1], [1, 0], [1, 1], [1, -1]] as const;
const TALENTS: Record<Fighter['hero'], TalentId[]> = {
  weaver: ['long-weave', 'diagonal-weave'], warden: ['wide-seal', 'diagonal-seal'],
};

export function otherPlayer(player: Player): Player { return player === 'X' ? 'O' : 'X'; }
export function isAwake(glyph: Glyph | null | undefined): glyph is Glyph { return !!glyph && glyph.sleepUntil === null; }
export function formatCell(index: number, size: number): string {
  return `${String.fromCharCode(65 + index % size)}${Math.floor(index / size) + 1}`;
}
function validIndex(state: GameState, index: unknown): index is number {
  return Number.isInteger(index) && Number(index) >= 0 && Number(index) < state.board.length;
}
function at(row: number, col: number, size: number): number {
  return row >= 0 && col >= 0 && row < size && col < size ? row * size + col : -1;
}
function isEmpty(state: GameState, index: number): boolean {
  return validIndex(state, index) && !state.board[index] && !state.seals.some(seal => seal.index === index);
}
function sameCells(a: number[], b: number[]): boolean {
  return a.length === b.length && new Set(a).size === a.length && a.every(cell => b.includes(cell));
}
function clone(state: GameState): GameState {
  return {
    ...state, rules: { ...state.rules }, board: state.board.map(glyph => glyph ? { ...glyph } : null),
    turns: { ...state.turns }, players: { X: { ...state.players.X, talents: [...state.players.X.talents] }, O: { ...state.players.O, talents: [...state.players.O.talents] } },
    conduits: { X: state.conduits.X ? { ...state.conduits.X, cells: [...state.conduits.X.cells] } : null, O: state.conduits.O ? { ...state.conduits.O, cells: [...state.conduits.O.cells] } : null },
    seals: state.seals.map(seal => ({ ...seal })), history: [...state.history], lastMove: [...state.lastMove],
  };
}
function validateFighter(fighter: Fighter): void {
  if (!fighter || !Object.hasOwn(TALENTS, fighter.hero) || !Array.isArray(fighter.talents)
    || fighter.talents.length > 2 || new Set(fighter.talents).size !== fighter.talents.length
    || fighter.talents.some(talent => !TALENTS[fighter.hero].includes(talent))) {
    throw new Error('Nhân vật hoặc nâng cấp không hợp lệ.');
  }
}

export function createGame(options: GameOptions = {}): GameState {
  const classic = options.rules?.id === 'classic';
  const rules: RuleSet = { ...DEFAULT_RULES, ...(classic ? { id: 'classic' as const, overlineWins: false, blockedEndsPreventWin: true } : {}), ...options.rules };
  if (!['classic', 'mach'].includes(rules.id) || !Number.isInteger(rules.size) || rules.size < 5 || rules.size > 19
    || rules.winLength !== 5 || !Number.isInteger(rules.maxTurns) || rules.maxTurns < 1 || rules.maxTurns > 1000
    || !Number.isInteger(rules.fatigueExtra) || rules.fatigueExtra < 0 || rules.fatigueExtra > 3
    || !['X', 'O'].includes(rules.startingPlayer)
    || rules.overlineWins !== (rules.id === 'mach') || rules.blockedEndsPreventWin !== (rules.id === 'classic')) {
    throw new Error('Cấu hình trận không được hỗ trợ.');
  }
  const players = { X: options.players?.X ?? { hero: 'weaver' as const, talents: [] }, O: options.players?.O ?? { hero: 'warden' as const, talents: [] } };
  validateFighter(players.X); validateFighter(players.O);
  return {
    version: 1, rules, board: Array.from({ length: rules.size * rules.size }, () => null), turn: rules.startingPlayer,
    turns: { X: rules.startingPlayer === 'X' ? 1 : 0, O: rules.startingPlayer === 'O' ? 1 : 0 }, ply: 0,
    players: { X: { ...players.X, talents: [...players.X.talents] }, O: { ...players.O, talents: [...players.O.talents] } },
    conduits: { X: null, O: null }, seals: [], result: null, history: [], lastMove: [],
  };
}

/** One shared line evaluator serves both classic and tactical RuleSets. */
export function findWinningLines(state: GameState, player: Player): number[][] {
  const lines: number[][] = [];
  const size = state.rules.size;
  const owns = (index: number) => index >= 0 && isAwake(state.board[index]) && state.board[index]!.owner === player;
  for (let index = 0; index < state.board.length; index++) {
    if (!owns(index)) continue;
    const row = Math.floor(index / size), col = index % size;
    for (const [dr, dc] of DIRECTIONS) {
      const before = at(row - dr, col - dc, size);
      if (owns(before)) continue;
      const line: number[] = [];
      let r = row, c = col, next = index;
      while (owns(next)) { line.push(next); r += dr; c += dc; next = at(r, c, size); }
      if (line.length < state.rules.winLength || (!state.rules.overlineWins && line.length !== state.rules.winLength)) continue;
      if (state.rules.blockedEndsPreventWin && before >= 0 && next >= 0
        && state.board[before]?.owner === otherPlayer(player) && state.board[next]?.owner === otherPlayer(player)) continue;
      lines.push(line);
    }
  }
  return lines;
}
function resolveWin(state: GameState): GameResult | null {
  const x = findWinningLines(state, 'X'), o = findWinningLines(state, 'O');
  if (x.length && o.length) throw new Error('Trạng thái không hợp lệ: cả hai bên cùng có đường thắng.');
  return x.length ? { winner: 'X', reason: 'line', lines: x } : o.length ? { winner: 'O', reason: 'line', lines: o } : null;
}

function conduitGeometry(state: GameState, cells: number[], player: Player): boolean {
  if (cells.length !== 3 || new Set(cells).size !== 3
    || cells.some(index => !validIndex(state, index) || !isAwake(state.board[index]) || state.board[index]!.owner !== player)) return false;
  const sorted = [...cells].sort((a, b) => a - b), size = state.rules.size;
  return DIRECTIONS.some(([dr, dc]) => {
    const start = sorted[0];
    const row = Math.floor(start / size), col = start % size;
    return sameCells(cells, [start, at(row + dr, col + dc, size), at(row + dr * 2, col + dc * 2, size)]);
  });
}
function clearInvalidConduits(state: GameState): void {
  for (const player of ['X', 'O'] as const) {
    if (state.conduits[player] && !conduitGeometry(state, state.conduits[player]!.cells, player)) state.conduits[player] = null;
  }
}

/** Returns choices for the prospective placement, without changing the match. */
export function getConduitOptions(state: GameState, index: number): number[][] {
  if (state.result || state.rules.id !== 'mach' || !isEmpty(state, index)) return [];
  const size = state.rules.size, row = Math.floor(index / size), col = index % size;
  const options: number[][] = [];
  for (const [dr, dc] of DIRECTIONS) {
    for (let offset = 0; offset < 3; offset++) {
      const cells = [0, 1, 2].map(step => at(row + (step - offset) * dr, col + (step - offset) * dc, size));
      if (cells.every(cell => cell >= 0 && (cell === index || (isAwake(state.board[cell]) && state.board[cell]!.owner === state.turn)))) options.push(cells);
    }
  }
  return options;
}

function hasReadyConduit(state: GameState): boolean {
  const conduit = state.conduits[state.turn];
  return !state.result && state.rules.id === 'mach' && !!conduit
    && conduit.readyAt <= state.turns[state.turn] && conduitGeometry(state, conduit.cells, state.turn);
}
function withinReach(state: GameState, source: number, target: number): boolean {
  const fighter = state.players[state.turn], size = state.rules.size;
  const dr = Math.abs(Math.floor(source / size) - Math.floor(target / size));
  const dc = Math.abs(source % size - target % size);
  const reach = fighter.talents.includes(fighter.hero === 'weaver' ? 'long-weave' : 'wide-seal') ? 2 : 1;
  const diagonal = fighter.talents.includes(fighter.hero === 'weaver' ? 'diagonal-weave' : 'diagonal-seal');
  return dr + dc > 0 && (diagonal ? Math.max(dr, dc) <= reach : dr + dc <= reach);
}
export function getSkillTargets(state: GameState, from?: number): number[] {
  if (!hasReadyConduit(state)) return [];
  const fighter = state.players[state.turn], conduit = state.conduits[state.turn]!;
  if (fighter.hero === 'weaver') {
    const sourceValid = (index: number) => validIndex(state, index) && isAwake(state.board[index])
      && state.board[index]!.owner === state.turn && !conduit.cells.includes(index);
    if (from === undefined) return state.board.flatMap((_, index) => sourceValid(index)
      && state.board.some((_, target) => isEmpty(state, target) && withinReach(state, index, target)) ? [index] : []);
    if (!sourceValid(from)) return [];
    return state.board.flatMap((_, target) => isEmpty(state, target) && withinReach(state, from, target) ? [target] : []);
  }
  return state.board.flatMap((_, target) => isEmpty(state, target) && conduit.cells.some(source => withinReach(state, source, target)) ? [target] : []);
}
export function canUseSkill(state: GameState): boolean {
  if (!hasReadyConduit(state)) return false;
  if (state.players[state.turn].hero === 'warden') return getSkillTargets(state).length >= 2;
  const sources = getSkillTargets(state);
  for (let i = 0; i < sources.length; i++) {
    const first = getSkillTargets(state, sources[i]);
    for (let j = i + 1; j < sources.length; j++) {
      if (first.some(a => getSkillTargets(state, sources[j]).some(b => a !== b))) return true;
    }
  }
  return false;
}
function hasPendingEffects(state: GameState): boolean {
  return state.seals.length > 0 || state.board.some(glyph => glyph && glyph.sleepUntil !== null);
}
function hasMainAction(state: GameState): boolean {
  return state.board.some((_, index) => isEmpty(state, index)) || canUseSkill(state);
}

/** Placements are exhaustive; skill samples are bounded to keep bots responsive. */
export function getLegalActions(state: GameState): GameAction[] {
  if (state.result) return [];
  const actions: GameAction[] = [];
  for (let index = 0; index < state.board.length; index++) {
    if (!isEmpty(state, index)) continue;
    actions.push({ type: 'place', at: index });
    for (const conduit of getConduitOptions(state, index)) actions.push({ type: 'place', at: index, conduit });
  }
  const skillLimit = 96;
  if (hasReadyConduit(state)) {
    let skillCount = 0;
    if (state.players[state.turn].hero === 'warden') {
      const targets = getSkillTargets(state);
      for (let i = 0; i < targets.length && skillCount < skillLimit; i++) {
        for (let j = i + 1; j < targets.length && skillCount < skillLimit; j++) {
          actions.push({ type: 'seal', targets: [targets[i], targets[j]] }); skillCount++;
        }
      }
    } else {
      const sources = getSkillTargets(state);
      const destinations = sources.map(source => getSkillTargets(state, source));
      for (let i = 0; i < sources.length && skillCount < skillLimit; i++) {
        for (let j = i + 1; j < sources.length && skillCount < skillLimit; j++) {
          for (const a of destinations[i]) {
            for (const b of destinations[j]) {
              if (a === b || skillCount >= skillLimit) continue;
              actions.push({ type: 'shift', moves: [{ from: sources[i], to: a }, { from: sources[j], to: b }] }); skillCount++;
            }
          }
        }
      }
    }
  }
  if (!actions.length && hasPendingEffects(state)) actions.push({ type: 'wait' });
  return actions;
}

function startTurn(state: GameState): void {
  const player = state.turn;
  state.turns[player]++;
  for (const glyph of state.board) {
    if (glyph && glyph.sleepUntil !== null && glyph.sleepUntil <= state.turns[glyph.owner]) glyph.sleepUntil = null;
  }
  state.seals = state.seals.filter(seal => seal.expiresAt > state.turns[seal.owner]);
  clearInvalidConduits(state);
  state.result = resolveWin(state);
}

/** Applies a complete action or rejects it without changing any input object. */
export function applyAction(state: GameState, action: GameAction): ActionResult {
  if (state.result) return { ok: false, error: 'Ván đấu đã kết thúc.' };
  if (!action || typeof action !== 'object' || !['place', 'shift', 'seal', 'wait'].includes(action.type)) return { ok: false, error: 'Hành động không hợp lệ.' };
  let chosenConduit: number[] | undefined;
  if (action.type === 'place') {
    if (!isEmpty(state, action.at)) return { ok: false, error: 'Hãy chọn một ô trống không bị phong ấn.' };
    if (action.conduit !== undefined) {
      if (!Array.isArray(action.conduit)) return { ok: false, error: 'Mạch được chọn không hợp lệ.' };
      chosenConduit = getConduitOptions(state, action.at).find(option => sameCells(action.conduit!, option));
      if (!chosenConduit) return { ok: false, error: 'Mạch phải gồm ba quân liên tiếp và có quân vừa đặt.' };
    }
  } else if (action.type === 'shift') {
    if (state.players[state.turn].hero !== 'weaver' || !hasReadyConduit(state)) return { ok: false, error: 'Chuyển Ấn chưa sẵn sàng.' };
    if (!Array.isArray(action.moves) || action.moves.length !== 2 || action.moves.some(move => !move || typeof move !== 'object')) return { ok: false, error: 'Chọn đủ hai quân và hai ô đích.' };
    const [a, b] = action.moves;
    if (![a.from, a.to, b.from, b.to].every(index => validIndex(state, index)) || a.from === b.from || a.to === b.to || !getSkillTargets(state, a.from).includes(a.to) || !getSkillTargets(state, b.from).includes(b.to)) return { ok: false, error: 'Hai dịch chuyển phải có nguồn và đích hợp lệ, riêng biệt.' };
  } else if (action.type === 'seal') {
    if (state.players[state.turn].hero !== 'warden' || !hasReadyConduit(state)) return { ok: false, error: 'Khóa Ô chưa sẵn sàng.' };
    const targets = getSkillTargets(state);
    if (!Array.isArray(action.targets) || action.targets.length !== 2 || action.targets[0] === action.targets[1] || action.targets.some(index => !targets.includes(index))) return { ok: false, error: 'Chọn hai ô trống hợp lệ, khác nhau để phong ấn.' };
  } else if (hasMainAction(state) || !hasPendingEffects(state)) {
    return { ok: false, error: 'Chỉ được chờ khi không còn hành động hợp lệ và đang chờ hiệu ứng kết thúc.' };
  }

  const next = clone(state), actor = state.turn;
  let text = '', cells: number[] = [];
  if (action.type === 'place') {
    next.board[action.at] = { id: `${actor}-${state.ply + 1}`, owner: actor, sleepUntil: null };
    cells = [action.at]; text = `Đặt ấn tại ${formatCell(action.at, state.rules.size)}${chosenConduit ? ' · Dệt mạch' : ''}`;
    if (chosenConduit) next.conduits[actor] = { cells: [...chosenConduit], readyAt: state.turns[actor] + 1 };
  } else if (action.type === 'shift' || action.type === 'seal') {
    const conduit = next.conduits[actor]!;
    const sleepUntil = next.turns[actor] + 2 + next.players[actor].talents.length + next.rules.fatigueExtra;
    for (const index of conduit.cells) next.board[index]!.sleepUntil = sleepUntil;
    next.conduits[actor] = null;
    if (action.type === 'shift') {
      for (const move of action.moves) { next.board[move.to] = next.board[move.from]; next.board[move.from] = null; }
      cells = action.moves.flatMap(move => [move.from, move.to]); text = 'Chuyển Ấn · Hai vị trí mới, một thế cờ mới';
    } else {
      for (const index of action.targets) next.seals.push({ index, owner: actor, expiresAt: next.turns[actor] + 1 });
      cells = [...action.targets]; text = 'Khóa Ô · Phong ấn hai điểm đến lượt kế tiếp';
    }
  } else text = 'Chờ bắt buộc · Đợi mạch hồi phục';
  next.ply++;
  next.lastMove = cells;
  next.history.push({ ply: next.ply, player: actor, text, cells });
  clearInvalidConduits(next);
  next.result = resolveWin(next);
  if (next.result) {
    if (chosenConduit) {
      next.conduits[actor] = state.conduits[actor] ? { ...state.conduits[actor], cells: [...state.conduits[actor]!.cells] } : null;
      next.history[next.history.length - 1] = { ...next.history[next.history.length - 1], text: `Đặt ấn tại ${formatCell(cells[0], state.rules.size)} · Kết trận` };
    }
    return { ok: true, state: next };
  }
  next.turn = otherPlayer(actor);
  startTurn(next);
  if (!next.result && next.ply >= next.rules.maxTurns) next.result = { winner: null, reason: 'limit', lines: [] };
  if (!next.result && !hasPendingEffects(next) && !hasMainAction(next)) {
    const opponentView = { ...next, turn: actor };
    if (!hasMainAction(opponentView)) next.result = { winner: null, reason: 'full', lines: [] };
  }
  return { ok: true, state: next };
}
