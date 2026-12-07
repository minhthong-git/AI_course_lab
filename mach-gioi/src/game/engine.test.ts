import { describe, expect, it } from 'vitest';
import { applyAction, canUseSkill, createGame, findWinningLines, getConduitOptions, getLegalActions, getSkillTargets } from './engine';
import type { GameAction, GameState, Player } from './types';

function put(state: GameState, cells: number[], owner: Player = 'X', sleepUntil: number | null = null): GameState {
  for (const index of cells) state.board[index] = { id: `${owner}-fixture-${index}`, owner, sleepUntil };
  return state;
}
function play(state: GameState, action: GameAction): GameState {
  const result = applyAction(state, action);
  if (!result.ok) throw new Error(result.error);
  return result.state;
}
function skillFixture(hero: 'weaver' | 'warden' = 'weaver'): GameState {
  const state = createGame({ players: { X: { hero, talents: [] } } });
  put(state, [31, 32, 33, 90, 110]);
  state.turns = { X: 5, O: 4 }; state.ply = 8;
  state.conduits.X = { cells: [31, 32, 33], readyAt: 5 };
  return state;
}

describe('initial state and input boundary', () => {
  it('starts a separate empty board with configured first player', () => {
    const first = createGame(), second = createGame({ rules: { startingPlayer: 'O' } });
    expect(first.board).toHaveLength(225); expect(first.board.every(cell => cell === null)).toBe(true);
    expect(second.turn).toBe('O'); expect(second.turns).toEqual({ X: 0, O: 1 });
    first.board[0] = { id: 'example', owner: 'X', sleepUntil: null };
    expect(second.board[0]).toBeNull();
  });
  it('rejects unsupported rules, duplicate upgrades and upgrades of another hero', () => {
    expect(() => createGame({ rules: { size: 3 } })).toThrow();
    expect(() => createGame({ rules: { maxTurns: NaN } })).toThrow();
    expect(() => createGame({ rules: { id: 'mach', blockedEndsPreventWin: true } })).toThrow();
    expect(() => createGame({ players: { X: { hero: 'weaver', talents: ['wide-seal'] } } })).toThrow();
    expect(() => createGame({ players: { X: { hero: 'weaver', talents: ['long-weave', 'long-weave'] } } })).toThrow();
  });
  it('places exactly one piece, changes turn, and never mutates input', () => {
    const state = createGame(), before = JSON.stringify(state);
    const next = play(state, { type: 'place', at: 112 });
    expect(JSON.stringify(state)).toBe(before);
    expect(next.board.filter(Boolean)).toHaveLength(1); expect(next.turn).toBe('O');
    expect(next.history).toHaveLength(1); expect(next.turns).toEqual({ X: 1, O: 1 });
  });
  it.each([-1, 225, 1.5, NaN, undefined, '2'])('rejects invalid coordinates %s atomically', at => {
    const state = createGame(), before = JSON.stringify(state);
    expect(applyAction(state, { type: 'place', at } as GameAction).ok).toBe(false);
    expect(JSON.stringify(state)).toBe(before);
  });
  it('rejects occupied or sealed cells and arbitrary wait', () => {
    const state = put(createGame(), [1]);
    state.seals = [{ index: 2, owner: 'O', expiresAt: 2 }];
    expect(applyAction(state, { type: 'place', at: 1 }).ok).toBe(false);
    expect(applyAction(state, { type: 'place', at: 2 }).ok).toBe(false);
    expect(applyAction(state, { type: 'wait' }).ok).toBe(false);
  });
});

describe('one evaluator for both win rules', () => {
  it.each([
    [0, 1, 2, 3, 4], [0, 15, 30, 45, 60], [0, 16, 32, 48, 64], [4, 18, 32, 46, 60],
  ])('detects a contiguous five in every direction: %s', (...cells) => {
    const state = put(createGame(), cells.slice(0, 4));
    const result = play(state, { type: 'place', at: cells[4] });
    expect(result.result?.winner).toBe('X'); expect(result.result?.lines).toContainEqual(cells);
    expect(applyAction(result, { type: 'place', at: 224 }).ok).toBe(false);
  });
  it('never joins the end of one row to the next row', () => {
    const state = put(createGame(), [13, 14, 15, 16, 17]);
    expect(findWinningLines(state, 'X')).toEqual([]);
  });
  it('distinguishes overlines and double blocking using RuleSet', () => {
    const mach = put(createGame(), [32, 33, 34, 35, 36, 37]);
    const classic = put(createGame({ rules: { id: 'classic' } }), [32, 33, 34, 35, 36, 37]);
    expect(findWinningLines(mach, 'X')).toHaveLength(1); expect(findWinningLines(classic, 'X')).toEqual([]);
    for (const state of [mach, classic]) { state.board[37] = null; put(state, [31, 37], 'O'); }
    expect(findWinningLines(mach, 'X')).toHaveLength(1); expect(findWinningLines(classic, 'X')).toEqual([]);
  });
  it('does not treat a board edge as an enemy blocker in classic', () => {
    const state = put(createGame({ rules: { id: 'classic' } }), [0, 1, 2, 3, 4]); put(state, [5], 'O');
    expect(findWinningLines(state, 'X')).toHaveLength(1);
  });
  it('sleeping stones split a live winning line', () => {
    const state = put(createGame(), [0, 1, 2, 3, 4]); state.board[2]!.sleepUntil = 3;
    expect(findWinningLines(state, 'X')).toEqual([]);
  });
});

describe('formation preparation and transaction', () => {
  it('offers all valid three-stone windows involving the new cell without mutation', () => {
    const state = put(createGame(), [30, 31, 33]);
    expect(getConduitOptions(state, 32)).toEqual(expect.arrayContaining([[30, 31, 32], [31, 32, 33]]));
    expect(state.board[32]).toBeNull();
    expect(getConduitOptions(state, 31)).toEqual([]);
  });
  it('rejects a bad formation together with its placement', () => {
    const state = put(createGame(), [30, 31]), before = JSON.stringify(state);
    expect(applyAction(state, { type: 'place', at: 32, conduit: [30, 31, 47] }).ok).toBe(false);
    expect(JSON.stringify(state)).toBe(before);
  });
  it('prepares only after an opponent reply and replaces rather than duplicates a conduit', () => {
    let state = put(createGame({ players: { X: { hero: 'warden', talents: [] } } }), [30, 31, 60, 61]);
    state = play(state, { type: 'place', at: 32, conduit: [30, 31, 32] });
    expect(state.conduits.X?.readyAt).toBe(2);
    expect(canUseSkill({ ...state, turn: 'X' })).toBe(false);
    state = play(state, { type: 'place', at: 224 });
    expect(canUseSkill(state)).toBe(true);
    state = play(state, { type: 'place', at: 62, conduit: [60, 61, 62] });
    expect(state.conduits.X).toEqual({ cells: [60, 61, 62], readyAt: 3 });
  });
  it('a winning placement finishes without creating another formation', () => {
    const state = put(createGame(), [30, 31, 32, 33]);
    const next = play(state, { type: 'place', at: 34, conduit: [32, 33, 34] });
    expect(next.result?.winner).toBe('X'); expect(next.conduits.X).toBeNull();
    expect(next.history.at(-1)?.text).not.toContain('Dệt mạch');
  });
});

describe('skills and effect order', () => {
  it('moves two pieces atomically and exhausts precisely the three sources', () => {
    const state = skillFixture(), before = JSON.stringify(state);
    expect(canUseSkill(state)).toBe(true);
    const next = play(state, { type: 'shift', moves: [{ from: 90, to: 91 }, { from: 110, to: 111 }] });
    expect(JSON.stringify(state)).toBe(before);
    expect(next.board[90]).toBeNull(); expect(next.board[110]).toBeNull();
    expect(next.board[91]?.id).toBe(state.board[90]?.id); expect(next.board[111]?.id).toBe(state.board[110]?.id);
    expect(next.board.filter(Boolean)).toHaveLength(5);
    expect([31, 32, 33].map(index => next.board[index]?.sleepUntil)).toEqual([7, 7, 7]);
    expect(next.conduits.X).toBeNull(); expect(next.ply).toBe(9);
  });
  it('rejects partial moves, moving source stones, duplicate targets and malformed payloads', () => {
    const state = skillFixture(), before = JSON.stringify(state);
    const invalid: unknown[] = [
      { type: 'shift', moves: [{ from: 90, to: 91 }, { from: 110, to: 200 }] },
      { type: 'shift', moves: [{ from: 31, to: 46 }, { from: 110, to: 111 }] },
      { type: 'shift', moves: [{ from: 90, to: 91 }, { from: 110, to: 91 }] },
      { type: 'shift', moves: [{ to: 90 }, { to: 110 }] },
      { type: 'shift', moves: [null, null] },
    ];
    for (const action of invalid) expect(applyAction(state, action as GameAction).ok).toBe(false);
    expect(JSON.stringify(state)).toBe(before);
  });
  it('wakes sources at own k+2, not on the next turn or opponent clock', () => {
    let state = play(skillFixture(), { type: 'shift', moves: [{ from: 90, to: 91 }, { from: 110, to: 111 }] });
    state = play(state, { type: 'place', at: 224 });
    expect(state.turns.X).toBe(6); expect(state.board[31]?.sleepUntil).toBe(7);
    state = play(state, { type: 'place', at: 150 });
    state = play(state, { type: 'place', at: 223 });
    expect(state.turns.X).toBe(7); expect(state.board[31]?.sleepUntil).toBeNull();
  });
  it('seals two points through the opponent turn and expires before caster action', () => {
    const initial = skillFixture('warden'), targets = getSkillTargets(initial);
    let state = play(initial, { type: 'seal', targets: [targets[0], targets[1]] });
    expect(state.seals).toHaveLength(2);
    expect(applyAction(state, { type: 'place', at: targets[0] }).ok).toBe(false);
    state = play(state, { type: 'place', at: 224 });
    expect(state.turn).toBe('X'); expect(state.seals).toEqual([]);
    expect(state.board[31]?.sleepUntil).toBe(7);
  });
  it('never charges for an invalid seal or the wrong hero skill', () => {
    const state = skillFixture('warden'), before = JSON.stringify(state);
    expect(applyAction(state, { type: 'seal', targets: [16, 224] }).ok).toBe(false);
    expect(applyAction(state, { type: 'shift', moves: [{ from: 90, to: 91 }, { from: 110, to: 111 }] }).ok).toBe(false);
    expect(JSON.stringify(state)).toBe(before);
  });
  it('talents expand reach and add fatigue cost, including boss fatigue', () => {
    const state = skillFixture(); state.players.X.talents = ['long-weave', 'diagonal-weave']; state.rules.fatigueExtra = 1;
    expect(getSkillTargets(state, 90)).toContain(122);
    const next = play(state, { type: 'shift', moves: [{ from: 90, to: 122 }, { from: 110, to: 142 }] });
    expect(next.board[31]?.sleepUntil).toBe(10);
  });
  it('finds a win after moving two pieces, far away from the conduit', () => {
    const state = skillFixture(); put(state, [150, 151, 152, 168, 169]);
    const next = play(state, { type: 'shift', moves: [{ from: 168, to: 153 }, { from: 169, to: 154 }] });
    expect(next.result?.winner).toBe('X'); expect(next.result?.lines).toContainEqual([150, 151, 152, 153, 154]);
  });
  it('evaluates a wake-up victory before receiving the next action', () => {
    const state = put(createGame(), [150, 151, 152, 153, 154], 'O', 1);
    const next = play(state, { type: 'place', at: 0 });
    expect(next.result?.winner).toBe('O'); expect(next.turn).toBe('O');
  });
});

describe('ending conditions and legal actions', () => {
  function fullNonwinning(): GameState {
    const state = createGame({ rules: { size: 5 } });
    for (let row = 0; row < 5; row++) for (let col = 0; col < 5; col++) put(state, [row * 5 + col], (row + col * 2) % 4 < 2 ? 'X' : 'O');
    return state;
  }
  it('draws a full nonwinning board', () => {
    const state = fullNonwinning(); state.board[0] = null;
    expect(play(state, { type: 'place', at: 0 }).result).toEqual({ winner: null, reason: 'full', lines: [] });
  });
  it('prioritizes a winning final cell over a full-board draw', () => {
    const state = fullNonwinning(); put(state, [0, 1, 2, 3]); state.board[4] = null;
    expect(play(state, { type: 'place', at: 4 }).result?.winner).toBe('X');
  });
  it('allows forced wait with a full sleeping board until a due win appears', () => {
    let state = fullNonwinning(); put(state, [0, 1, 2, 3, 4], 'X', 2);
    expect(getLegalActions(state)).toEqual([{ type: 'wait' }]);
    state = play(state, { type: 'wait' });
    expect(state.result).toBeNull(); expect(state.turn).toBe('O');
    state = play(state, { type: 'wait' });
    expect(state.result?.winner).toBe('X');
  });
  it('handles limit only after next-turn wake-up resolution', () => {
    const state = put(createGame({ rules: { maxTurns: 1 } }), [150, 151, 152, 153, 154], 'O', 1);
    expect(play(state, { type: 'place', at: 0 }).result?.winner).toBe('O');
    const noWin = play(createGame({ rules: { maxTurns: 1 } }), { type: 'place', at: 0 });
    expect(noWin.result?.reason).toBe('limit');
    expect(getLegalActions(noWin)).toEqual([]);
  });
  it('every listed action is accepted, deterministic and immutable', () => {
    for (const state of [createGame(), skillFixture(), skillFixture('warden')]) {
      const before = JSON.stringify(state), actions = getLegalActions(state);
      expect(actions.length).toBeGreaterThan(0);
      for (const action of actions) {
        const a = applyAction(state, action), b = applyAction(state, action);
        expect(a.ok).toBe(true); expect(a).toEqual(b);
      }
      expect(JSON.stringify(state)).toBe(before);
    }
  });
});
