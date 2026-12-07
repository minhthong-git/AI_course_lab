import { describe, expect, it } from 'vitest';
import { applyAction } from './engine';
import { chooseBotAction } from './bot';
import { createRun, recordMatch, selectReward } from './run';
import { BACKUP_KEY, clearRun, loadRun, SAVE_KEY, saveRun, validateRunState } from './storage';
import type { GameAction, HeroId, RunState } from './types';

class MemoryStorage implements Storage {
  data = new Map<string, string>();
  get length() { return this.data.size; }
  clear() { this.data.clear(); }
  getItem(key: string) { return this.data.get(key) ?? null; }
  key(index: number) { return [...this.data.keys()][index] ?? null; }
  removeItem(key: string) { this.data.delete(key); }
  setItem(key: string, value: string) { this.data.set(key, value); }
}
function act(run: RunState, action: GameAction): RunState {
  const result = applyAction(run.match, action);
  if (!result.ok) throw new Error(result.error);
  return recordMatch(run, result.state);
}
function winningRun(run = createRun('weaver', 'journey', 9)): RunState {
  const own = { X: 0, O: 0 };
  while (!run.match.result) {
    const side = run.match.turn;
    run = act(run, { type: 'place', at: side === 'X' ? 105 + own[side] : own[side] * 2 });
    own[side]++;
  }
  return run;
}

describe('persistent progress', () => {
  it('round-trips fresh, in-progress, reward and boss states', () => {
    const storage = new MemoryStorage();
    let run = createRun('weaver', 'journey', 0);
    const states = [run];
    run = act(run, { type: 'place', at: 112 });
    states.push(run);
    const won = winningRun();
    states.push(won);
    const second = selectReward(won, 'long-weave');
    states.push(second);
    const boss = selectReward(winningRun(second), 'diagonal-weave');
    states.push(boss, winningRun(boss));
    for (const state of states) {
      expect(saveRun(state, storage)).toEqual({ ok: true });
      expect(loadRun(storage)).toEqual({ run: state });
    }
  });

  it('preserves preparing conduits and sleeping pieces with exact recovery clocks', () => {
    const storage = new MemoryStorage();
    let run = createRun('weaver', 'journey', 123);
    const actions: GameAction[] = [
      { type: 'place', at: 105 }, { type: 'place', at: 0 },
      { type: 'place', at: 106 }, { type: 'place', at: 2 },
      { type: 'place', at: 107, conduit: [105, 106, 107] }, { type: 'place', at: 4 },
      { type: 'place', at: 120 }, { type: 'place', at: 6 },
      { type: 'place', at: 122 }, { type: 'place', at: 8 },
      { type: 'shift', moves: [{ from: 120, to: 135 }, { from: 122, to: 137 }] },
      { type: 'place', at: 10 }, { type: 'place', at: 150 }, { type: 'place', at: 12 },
    ];
    for (const action of actions) {
      run = act(run, action);
      expect(saveRun(run, storage)).toEqual({ ok: true });
      expect(loadRun(storage).run).toEqual(run);
    }
    expect(run.match.board[105]?.sleepUntil).toBe(null);
  });

  it('recovers the previous valid save and explains the fallback', () => {
    const storage = new MemoryStorage();
    const initial = createRun('warden', 'duel', 4);
    const next = act(initial, { type: 'place', at: 112 });
    saveRun(initial, storage);
    saveRun(next, storage);
    storage.setItem(SAVE_KEY, '{truncated');
    const loaded = loadRun(storage);
    expect(loaded.run).toEqual(initial);
    expect(loaded.warning).toContain('khôi phục');
    expect(storage.getItem(SAVE_KEY)).toBe('{truncated');
    saveRun(next, storage);
    expect(JSON.parse(storage.getItem(BACKUP_KEY)!).run).toEqual(initial);
  });

  it('does not erase data from unsupported schemas or content versions', () => {
    for (const change of [{ schemaVersion: 2 }, { contentVersion: 'future-content' }]) {
      const storage = new MemoryStorage();
      saveRun(createRun('weaver'), storage);
      const raw = JSON.stringify({ ...JSON.parse(storage.getItem(SAVE_KEY)!), ...change });
      storage.setItem(SAVE_KEY, raw);
      expect(loadRun(storage).run).toBe(null);
      expect(loadRun(storage).warning).toContain('không tương thích');
      expect(storage.getItem(SAVE_KEY)).toBe(raw);
    }
  });

  it('rejects malformed nested state before UI or game code uses it', () => {
    const initial = createRun('weaver');
    const corruptions: ((run: RunState) => void)[] = [
      run => { run.match.board = []; },
      run => { run.match.turns.X = 9; },
      run => { run.match.rules.id = 'classic'; },
      run => { run.match.rules.fatigueExtra = 1; },
      run => { run.match.players.X.talents = ['wide-seal']; },
      run => { run.talents = ['long-weave']; },
      run => { run.completedStages = 3; },
      run => { run.match.conduits.X = { cells: [0, 1, 225], readyAt: 2 }; },
      run => { run.match.seals = [{ index: -1, owner: 'O', expiresAt: 1 }]; },
      run => { run.match.board[0] = { id: 'x', owner: 'X', sleepUntil: -1 }; },
      run => { run.match.history = [{ ply: 1, player: 'X', cells: [], text: 'fake' }]; },
      run => { run.match.result = { winner: 'X', reason: 'line', lines: [[0, 1, 2, 3, 4]] }; run.status = 'reward'; },
    ];
    for (const corrupt of corruptions) {
      const changed = structuredClone(initial);
      corrupt(changed);
      expect(validateRunState(changed)).toBe(false);
      const storage = new MemoryStorage();
      saveRun(initial, storage);
      const original = storage.getItem(SAVE_KEY);
      expect(saveRun(changed, storage).ok).toBe(false);
      expect(storage.getItem(SAVE_KEY)).toBe(original);
    }
  });

  it('rejects a forged winner omitted from result while reusing core win rules', () => {
    const won = winningRun();
    const forged = structuredClone(won);
    forged.match.result = null;
    forged.status = 'playing';
    forged.completedStages = 0;
    expect(validateRunState(forged)).toBe(false);
  });

  it('reports storage failures and leaves the last primary intact', () => {
    const storage = new MemoryStorage();
    const initial = createRun('weaver');
    saveRun(initial, storage);
    const original = storage.getItem(SAVE_KEY);
    storage.setItem = () => { throw new Error('QuotaExceededError'); };
    expect(saveRun(act(initial, { type: 'place', at: 112 }), storage).ok).toBe(false);
    expect(storage.getItem(SAVE_KEY)).toBe(original);
    storage.getItem = () => { throw new Error('SecurityError'); };
    expect(loadRun(storage).warning).toContain('Không đọc được');
  });

  it('clears only this game’s two save keys', () => {
    const storage = new MemoryStorage();
    const run = createRun('weaver');
    saveRun(run, storage);
    saveRun(act(run, { type: 'place', at: 112 }), storage);
    storage.setItem('unrelated', 'keep');
    clearRun(storage);
    expect(loadRun(storage)).toEqual({ run: null });
    expect(storage.getItem('unrelated')).toBe('keep');
  });

  it.each([
    ['weaver', 0], ['weaver', 1], ['weaver', 2],
    ['warden', 0], ['warden', 1], ['warden', 2],
  ] as const)('persists every legal bot action for %s at journey stage %i', (hero: HeroId, stage: number) => {
    const storage = new MemoryStorage();
    let run = createRun(hero, 'journey', 2026);
    // Earlier wins select the encounter under test. The actual encounter below
    // runs to a natural result using only the production bot and core validator.
    for (let previous = 0; previous < stage; previous++) {
      const reward = previous === 0
        ? (hero === 'weaver' ? 'long-weave' : 'wide-seal')
        : (hero === 'weaver' ? 'diagonal-weave' : 'diagonal-seal');
      run = selectReward(winningRun(run), reward);
    }
    expect(saveRun(run, storage)).toEqual({ ok: true });
    let skillCount = 0;
    while (run.match.result === null && run.match.ply < run.match.rules.maxTurns) {
      const action = chooseBotAction(run.match, stage + 1);
      if (action.type === 'seal' || action.type === 'shift') skillCount++;
      run = act(run, action);
      expect(validateRunState(run), `Invalid legal state at ply ${run.match.ply} (${action.type})`).toBe(true);
      expect(saveRun(run, storage)).toEqual({ ok: true });
      const restored = loadRun(storage);
      expect(restored.warning).toBeUndefined();
      expect(restored.run).toEqual(run);
      run = restored.run!;
    }
    expect(run.match.result).not.toBe(null);
    expect(run.status).not.toBe('playing');
    console.info(`Persistence simulation: ${hero}, stage ${stage + 1}, ${run.match.ply} turns, ${skillCount} skills, winner ${run.match.result?.winner ?? 'draw'} (${run.match.result?.reason}).`);
  }, 60_000);
});
