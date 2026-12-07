import { CONTENT_VERSION, STAGES, TALENTS } from './content';
import { createGame } from './engine';
import type { GameState, HeroId, RunMode, RunState, TalentId } from './types';

const MODES: RunMode[] = ['journey', 'duel', 'practice'];

function createStageMatch(hero: HeroId, talents: TalentId[], mode: RunMode, stage: number): GameState {
  const encounter = STAGES[mode === 'journey' ? stage : 0];
  const boss = mode === 'journey' && encounter.boss;
  return createGame({
    rules: { id: 'mach', size: 15, winLength: 5, overlineWins: true,
      blockedEndsPreventWin: false, maxTurns: 200, fatigueExtra: boss ? 1 : 0,
      startingPlayer: boss ? 'O' : 'X' },
    players: {
      X: { hero, talents: [...talents] },
      O: { hero: mode === 'duel' ? (hero === 'weaver' ? 'warden' : 'weaver') : encounter.opponentHero, talents: [] },
    },
  });
}

export function createRun(hero: HeroId, mode: RunMode = 'journey', seed = Date.now() >>> 0): RunState {
  if (hero !== 'weaver' && hero !== 'warden') throw new Error('Trận sư không hợp lệ.');
  if (!MODES.includes(mode)) throw new Error('Chế độ chơi không hợp lệ.');
  if (!Number.isInteger(seed) || seed < 0 || seed > 0xffffffff) throw new Error('Mã hành trình không hợp lệ.');
  return {
    version: 1, contentVersion: CONTENT_VERSION, seed, mode, hero, stage: 0,
    talents: [], status: 'playing', match: createStageMatch(hero, [], mode, 0),
    completedStages: 0, retryCount: 0,
  };
}

export function recordMatch(run: RunState, match: GameState): RunState {
  // A finished encounter may be rendered repeatedly. Rewards must only be granted once.
  if (run.status !== 'playing') return run;
  if (!match.result) return { ...run, match };
  if (run.mode === 'duel') return { ...run, match, status: 'complete', completedStages: 1 };
  if (match.result.winner !== 'X') return { ...run, match, status: 'defeat' };
  const completedStages = run.mode === 'journey' ? run.stage + 1 : 1;
  return { ...run, match, completedStages,
    status: run.mode === 'journey' && run.stage < STAGES.length - 1 ? 'reward' : 'complete' };
}

export function getRewardChoices(run: RunState): TalentId[] {
  if (run.mode !== 'journey' || run.status !== 'reward') return [];
  return (Object.keys(TALENTS) as TalentId[]).filter(id =>
    TALENTS[id].hero === run.hero && !run.talents.includes(id));
}

export function selectReward(run: RunState, talent: TalentId | null): RunState {
  if (run.mode !== 'journey' || run.status !== 'reward' || run.stage >= STAGES.length - 1) {
    throw new Error('Chưa đến lúc chọn nâng cấp.');
  }
  if (talent !== null && !getRewardChoices(run).includes(talent)) {
    throw new Error('Nâng cấp này không phù hợp hoặc đã được chọn.');
  }
  // Keeping the current build is a real choice: it avoids additional recovery time.
  const talents = talent === null ? [...run.talents] : [...run.talents, talent];
  const stage = run.stage + 1;
  return { ...run, stage, talents, status: 'playing', match: createStageMatch(run.hero, talents, run.mode, stage) };
}

export function retryStage(run: RunState): RunState {
  if (run.status === 'playing' || run.status === 'reward') throw new Error('Trận này chưa kết thúc.');
  if (run.mode === 'journey' && run.status === 'complete') throw new Error('Hành trình đã hoàn thành. Hãy bắt đầu hành trình mới.');
  return { ...run, status: 'playing', retryCount: run.retryCount + 1,
    completedStages: run.mode === 'journey' ? run.stage : 0,
    match: createStageMatch(run.hero, run.talents, run.mode, run.stage) };
}

export function resetMatch(run: RunState): RunState {
  return { ...run, status: 'playing', retryCount: run.retryCount + 1,
    completedStages: run.mode === 'journey' ? run.stage : 0,
    match: createStageMatch(run.hero, run.talents, run.mode, run.stage) };
}
