import { applyAction, getLegalActions, getSkillTargets, isAwake, otherPlayer } from './engine';
import type { GameAction, GameState, Player } from './types';

const DIRECTIONS = [[0, 1], [1, 0], [1, 1], [1, -1]] as const;

/** Favor targets that complete or interrupt threats, regardless of board index. */
function tacticalTargets(state: GameState): Map<number, number> {
  const importance = new Map<number, number>(), size = state.rules.size;
  const seals = new Set(state.seals.map(seal => seal.index));
  for (let row = 0; row < size; row++) for (let col = 0; col < size; col++) {
    for (const [dr, dc] of DIRECTIONS) {
      const endRow = row + 4 * dr, endCol = col + 4 * dc;
      if (endRow >= size || endCol < 0 || endCol >= size) continue;
      let own = 0, enemy = 0, unavailable = false;
      const empty: number[] = [];
      for (let step = 0; step < 5; step++) {
        const index = (row + step * dr) * size + col + step * dc, glyph = state.board[index];
        if (seals.has(index) || (glyph && !isAwake(glyph))) { unavailable = true; break; }
        if (!glyph) empty.push(index);
        else if (glyph.owner === state.turn) own++;
        else enemy++;
      }
      if (unavailable || (own && enemy)) continue;
      const count = Math.max(own, enemy);
      if (count < 3) continue;
      const weight = count >= 4 ? 100_000 : 1_000;
      for (const index of empty) importance.set(index, (importance.get(index) ?? 0) + weight);
    }
  }
  return importance;
}

/** Complements neutral skill sampling; legality still comes exclusively from core. */
function tacticalSkills(state: GameState): GameAction[] {
  const importance = tacticalTargets(state);
  if (!importance.size) return [];
  const result: GameAction[] = [];
  if (state.players[state.turn].hero === 'warden') {
    const targets = getSkillTargets(state).sort((a, b) => (importance.get(b) ?? 0) - (importance.get(a) ?? 0));
    for (let i = 0; i < targets.length && result.length < 128; i++) {
      if (!importance.has(targets[i])) break;
      for (let j = i + 1; j < targets.length && result.length < 128; j++) result.push({ type: 'seal', targets: [targets[i], targets[j]] });
    }
  } else {
    const moves = getSkillTargets(state).flatMap(from => getSkillTargets(state, from).map(to => ({ from, to })));
    moves.sort((a, b) => (importance.get(b.to) ?? 0) - (importance.get(a.to) ?? 0));
    // Keep a range of destinations, so many sources reaching one point cannot
    // crowd every alternative out of the bounded tactical search.
    const perTarget = new Map<number, number>();
    const selected = moves.filter(move => {
      const used = perTarget.get(move.to) ?? 0;
      if (used >= 4) return false;
      perTarget.set(move.to, used + 1); return true;
    }).slice(0, 40);
    for (let i = 0; i < selected.length && result.length < 128; i++) {
      if (!importance.has(selected[i].to)) break;
      for (let j = i + 1; j < selected.length && result.length < 128; j++) {
        if (selected[i].from !== selected[j].from && selected[i].to !== selected[j].to) result.push({ type: 'shift', moves: [selected[i], selected[j]] });
      }
    }
  }
  return result;
}

/** Score five-cell threats, rather than only connected runs, to recognize gaps. */
function positionScore(state: GameState, player: Player): number {
  const size = state.rules.size, enemy = otherPlayer(player);
  const seals = new Set(state.seals.map(seal => seal.index));
  const ownWeights = [0, 2, 16, 180, 12_000, 2_000_000];
  const enemyWeights = [0, 2, 20, 250, 180_000, 3_000_000];
  let score = 0;
  for (let row = 0; row < size; row++) for (let col = 0; col < size; col++) {
    for (const [dr, dc] of DIRECTIONS) {
      const endRow = row + 4 * dr, endCol = col + 4 * dc;
      if (endRow >= size || endCol < 0 || endCol >= size) continue;
      let own = 0, foe = 0, unavailable = false;
      for (let step = 0; step < 5; step++) {
        const index = (row + step * dr) * size + col + step * dc;
        const glyph = state.board[index];
        if (seals.has(index) || (glyph && !isAwake(glyph))) { unavailable = true; break; }
        if (glyph?.owner === player) own++;
        if (glyph?.owner === enemy) foe++;
      }
      if (unavailable || (own && foe)) continue;
      if (own) score += ownWeights[own];
      if (foe) score -= enemyWeights[foe];
    }
  }
  if (state.conduits[player]) score += 85;
  if (state.conduits[enemy]) score -= 65;
  for (let index = 0; index < state.board.length; index++) {
    if (state.board[index]?.owner !== player) continue;
    const distance = Math.abs(Math.floor(index / size) - (size - 1) / 2) + Math.abs(index % size - (size - 1) / 2);
    score += Math.max(0, size - distance) * .15;
  }
  return score;
}

/** Deterministic bounded heuristic. The bot has no privileges beyond the validator. */
export function chooseBotAction(state: GameState, difficulty = 1): GameAction {
  const actions = [...getLegalActions(state), ...tacticalSkills(state)];
  if (!actions.length) throw new Error('Không có hành động hợp lệ cho đối thủ máy.');
  const player = state.turn;
  let best = actions[0], bestScore = -Infinity;
  for (const action of actions) {
    const outcome = applyAction(state, action);
    if (!outcome.ok) continue;
    if (outcome.state.result?.winner === player) return action;
    let score = outcome.state.result?.winner === otherPlayer(player) ? -1e10 : positionScore(outcome.state, player);
    // A prepared formation is useful but must never outrank blocking a line threat.
    if (action.type === 'place' && action.conduit) score += 12;
    if (action.type === 'shift' || action.type === 'seal') score += difficulty >= 2 ? 10 : 0;
    if (score > bestScore) { bestScore = score; best = action; }
  }
  return best;
}
