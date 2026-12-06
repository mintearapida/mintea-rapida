import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { applyRoundProgress, applySpecialWin, loadProgress, saveProgress, todayKey } from '../progress';

function makeDay(offset: number): string {
  const date = new Date();
  date.setDate(date.getDate() + offset);
  return todayKey(date);
}

describe('progress streak history', () => {
  let store: Map<string, string>;

  beforeEach(() => {
    store = new Map();
    vi.stubGlobal('localStorage', {
      getItem: (key: string) => store.get(key) ?? null,
      setItem: (key: string, value: string) => store.set(key, value),
      removeItem: (key: string) => store.delete(key),
      clear: () => store.clear(),
    });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('migrates the longest streak in an existing active-days history', () => {
    const days = Array.from({ length: 7 }, (_, index) => {
      const date = new Date(2026, 0, index + 1);
      return todayKey(date);
    });
    store.set('mr_prog_guest', JSON.stringify({ activeDays: days }));

    expect(loadProgress(null).bestStreak).toBe(7);
  });

  it('preserves a saved best streak when a new round prunes old active days', () => {
    store.set('mr_prog_guest', JSON.stringify({ activeDays: [], bestStreak: 14 }));
    const previous = loadProgress(null);
    const { next } = applyRoundProgress(previous, {}, {
      gameId: 'calc',
      level: 0,
      score: 0,
      isRecord: false,
      meta: { correct: 0, mistakes: 0, maxCombo: 0 },
      hasAccount: false,
    });

    saveProgress(null, next);
    expect(loadProgress(null).bestStreak).toBe(14);
  });

  it('updates and preserves the best streak after a board-game win', () => {
    store.set('mr_prog_guest', JSON.stringify({ activeDays: [makeDay(-1)], bestStreak: 1 }));
    const previous = loadProgress(null);
    const { next } = applySpecialWin(previous, {}, 'board');

    expect(next.bestStreak).toBe(2);
  });
});
