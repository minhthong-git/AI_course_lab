import { describe, expect, it } from 'vitest';
import { chooseBotAction } from './bot';
import { applyAction, createGame } from './engine';
import type { Player } from './types';

describe('bot uses the shared game contract', () => {
  it('is deterministic, legal and keeps its input unchanged', () => {
    const state = createGame(), before = JSON.stringify(state);
    const action = chooseBotAction(state);
    expect(action).toEqual(chooseBotAction(state));
    expect(applyAction(state, action).ok).toBe(true);
    expect(JSON.stringify(state)).toBe(before);
  });
  it.each(['X', 'O'] as Player[])('takes an immediate win for %s', owner => {
    const state = createGame({ rules: { startingPlayer: owner } });
    for (const index of [0, 1, 2, 3]) state.board[index] = { id: `${owner}-${index}`, owner, sleepUntil: null };
    const action = chooseBotAction(state);
    const result = applyAction(state, action);
    expect(result.ok && result.state.result?.winner).toBe(owner);
  });
  it('blocks the only immediate enemy winning point', () => {
    const state = createGame();
    for (const index of [0, 1, 2, 3]) state.board[index] = { id: `O-${index}`, owner: 'O', sleepUntil: null };
    expect(chooseBotAction(state)).toEqual({ type: 'place', at: 4 });
  });
  it('uses a two-point shift to answer a fork that one placement cannot stop', () => {
    const state = createGame();
    for (const index of [31, 32, 33, 139, 184]) state.board[index] = { id: `X-${index}`, owner: 'X', sleepUntil: null };
    for (const index of [120, 121, 122, 123, 165, 166, 167, 168]) state.board[index] = { id: `O-${index}`, owner: 'O', sleepUntil: null };
    state.conduits.X = { cells: [31, 32, 33], readyAt: 1 };
    const action = chooseBotAction(state, 2);
    expect(action.type).toBe('shift');
    const result = applyAction(state, action);
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.state.board[124]?.owner).toBe('X');
      expect(result.state.board[169]?.owner).toBe('X');
    }
  });
  it('finds a winning skill beyond the first neutral source pairs', () => {
    const state = createGame();
    for (const index of [31, 32, 33, 60, 80, 100, 120, 150, 151, 152, 168, 169]) state.board[index] = { id: `X-${index}`, owner: 'X', sleepUntil: null };
    state.conduits.X = { cells: [31, 32, 33], readyAt: 1 };
    const action = chooseBotAction(state, 2);
    const result = applyAction(state, action);
    expect(action.type).toBe('shift');
    expect(result.ok && result.state.result?.winner).toBe('X');
  });
  it('uses a two-point seal to answer distinct immediate threats', () => {
    const state = createGame({ players: { X: { hero: 'warden', talents: ['diagonal-seal'] } } });
    for (const index of [31, 32, 33]) state.board[index] = { id: `X-${index}`, owner: 'X', sleepUntil: null };
    for (const index of [15, 16, 17, 18, 45, 46, 47, 48]) state.board[index] = { id: `O-${index}`, owner: 'O', sleepUntil: null };
    state.conduits.X = { cells: [31, 32, 33], readyAt: 1 };
    const action = chooseBotAction(state, 2);
    expect(action.type).toBe('seal');
    if (action.type === 'seal') expect(new Set(action.targets)).toEqual(new Set([19, 49]));
  });
  it('can play a complete deterministic duel without invalid actions', () => {
    let state = createGame({ rules: { size: 7, maxTurns: 70 } });
    for (let count = 0; count < 70 && !state.result; count++) {
      const next = applyAction(state, chooseBotAction(state, 2));
      expect(next.ok).toBe(true);
      if (next.ok) state = next.state;
    }
    expect(state.result).not.toBeNull();
  });
});
