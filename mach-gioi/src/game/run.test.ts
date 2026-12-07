import { describe, expect, it } from 'vitest';
import { applyAction } from './engine';
import { createRun, getRewardChoices, recordMatch, resetMatch, retryStage, selectReward } from './run';
import type { Player, RunState } from './types';

function finish(run: RunState, winner: Player = 'X'): RunState {
  let match = run.match;
  const counts = { X: 0, O: 0 };
  for (let i = 0; i < 10 && !match.result; i++) {
    const side = match.turn;
    const at = side === winner ? 105 + counts[side] : counts[side] * 2;
    const result = applyAction(match, { type: 'place', at });
    if (!result.ok) throw new Error(result.error);
    counts[side]++;
    match = result.state;
  }
  expect(match.result?.winner).toBe(winner);
  return recordMatch(run, match);
}

describe('journey progression', () => {
  it('finishes all three encounters and carries deliberate choices into the boss rule', () => {
    let run = createRun('weaver', 'journey', 1234);
    const first = finish(run);
    expect(first.status).toBe('reward');
    expect(first.completedStages).toBe(1);
    expect(getRewardChoices(first)).toEqual(['long-weave', 'diagonal-weave']);
    run = selectReward(first, 'long-weave');
    expect(run.stage).toBe(1);
    expect(run.match.players.X.talents).toEqual(['long-weave']);
    expect(run.match.players.O.hero).toBe('warden');
    run = finish(run);
    expect(getRewardChoices(run)).toEqual(['diagonal-weave']);
    run = selectReward(run, null);
    expect(run.talents).toEqual(['long-weave']);
    expect(run.match.turn).toBe('O');
    expect(run.match.rules.fatigueExtra).toBe(1);
    run = finish(run);
    expect(run.status).toBe('complete');
    expect(run.completedStages).toBe(3);
    expect(run.seed).toBe(1234);
    expect(getRewardChoices(run)).toEqual([]);
    expect(() => retryStage(run)).toThrow();
  });

  it('offers a real opt-out and never grants a foreign or duplicate talent', () => {
    let run = finish(createRun('warden', 'journey', 42));
    expect(getRewardChoices(run)).toEqual(['wide-seal', 'diagonal-seal']);
    expect(() => selectReward(run, 'long-weave')).toThrow();
    run = selectReward(run, null);
    expect(run.talents).toEqual([]);
    expect(run.match.players.X.talents).toEqual([]);
    run = finish(run);
    expect(getRewardChoices(run)).toEqual(['wide-seal', 'diagonal-seal']);
    expect(() => selectReward(createRun('warden'), null)).toThrow();
    const selected = selectReward(run, 'wide-seal');
    expect(selected.talents).toEqual(['wide-seal']);
  });

  it('does not duplicate rewards when a finished match is observed again', () => {
    const won = finish(createRun('weaver'));
    expect(recordMatch(won, won.match)).toBe(won);
    expect(won.completedStages).toBe(1);
  });

  it('loss and draw allow a retry without losing a chosen build or skipping an encounter', () => {
    const second = selectReward(finish(createRun('warden', 'journey', 17)), 'wide-seal');
    const lost = finish(second, 'O');
    expect(lost.status).toBe('defeat');
    const retry = retryStage(lost);
    expect(retry.stage).toBe(1);
    expect(retry.completedStages).toBe(1);
    expect(retry.talents).toEqual(['wide-seal']);
    expect(retry.match.players.X.talents).toEqual(['wide-seal']);
    expect(retry.seed).toBe(17);
    expect(retry.retryCount).toBe(1);
    expect(retry.match.board.every(cell => cell === null)).toBe(true);
    const draw = recordMatch(retry, { ...retry.match, result: { winner: null, reason: 'limit', lines: [] } });
    expect(draw.status).toBe('defeat');
    expect(retryStage(draw).stage).toBe(1);
  });

  it('keeps local duels and practice separate from the reward loop', () => {
    const duel = finish(createRun('weaver', 'duel', 1), 'O');
    expect(duel.status).toBe('complete');
    expect(getRewardChoices(duel)).toEqual([]);
    expect(retryStage(duel).match.players.O.hero).toBe('warden');
    const practice = finish(createRun('warden', 'practice', 1));
    expect(practice.status).toBe('complete');
    expect(() => selectReward(practice, 'wide-seal')).toThrow();
    expect(retryStage(practice).status).toBe('playing');
  });

  it('resets only the current encounter without mutating its input', () => {
    const run = selectReward(finish(createRun('weaver', 'journey', 99)), 'long-weave');
    const placed = applyAction(run.match, { type: 'place', at: 112 });
    if (!placed.ok) throw new Error(placed.error);
    const playing = recordMatch(run, placed.state);
    const original = structuredClone(playing);
    const restarted = resetMatch(playing);
    expect(playing).toEqual(original);
    expect(restarted.stage).toBe(1);
    expect(restarted.talents).toEqual(['long-weave']);
    expect(restarted.match.ply).toBe(0);
    expect(restarted.seed).toBe(99);
    expect(() => retryStage(playing)).toThrow();
  });
});
