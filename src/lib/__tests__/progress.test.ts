import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { applyReadingResult, applyRoundProgress, applySpecialWin, loadProgress, saveProgress, todayKey } from '../progress';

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

  it('unlocks perseverance for completed rounds with mistakes, without requiring a high score', () => {
    const previous = loadProgress(null);
    previous.effortRounds = 2;
    const { next, newBadges } = applyRoundProgress(previous, {}, {
      gameId: 'calc',
      level: 0,
      score: 0,
      isRecord: false,
      meta: { correct: 1, mistakes: 1, maxCombo: 0 },
      hasAccount: false,
    });

    expect(next.effortRounds).toBe(3);
    expect(newBadges.map((badge) => badge.id)).toContain('effort_3');
  });

  it('unlocks a consistency badge after five consecutive practice days', () => {
    const previous = loadProgress(null);
    previous.activeDays = Array.from({ length: 4 }, (_, index) => makeDay(index - 4));
    previous.bestStreak = 4;
    const { next, newBadges } = applyRoundProgress(previous, {}, {
      gameId: 'calc',
      level: 0,
      score: 0,
      isRecord: false,
      meta: { correct: 0, mistakes: 0, maxCombo: 0 },
      hasAccount: false,
    });

    expect(next.bestStreak).toBe(5);
    expect(newBadges.map((badge) => badge.id)).toContain('practice_5');
  });

  it('updates and preserves the best streak after a board-game win', () => {
    store.set('mr_prog_guest', JSON.stringify({ activeDays: [makeDay(-1)], bestStreak: 1 }));
    const previous = loadProgress(null);
    const { next } = applySpecialWin(previous, {}, 'board');

    expect(next.bestStreak).toBe(2);
  });
});

describe('applyReadingResult (testele de viteză de citire)', () => {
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

  const fresh = () => loadProgress(null);

  it('actualizează media, recordul și nivelele', () => {
    const first = applyReadingResult(fresh(), {}, { speed: 120, level: 2 });
    expect(first.next.readTests).toBe(1);
    expect(first.next.readSpeedSum).toBe(120);
    expect(first.next.readBest).toBe(120);
    expect(first.next.readLevels).toEqual([2]);

    const second = applyReadingResult(first.next, {}, { speed: 180, level: 5 });
    expect(second.next.readTests).toBe(2);
    expect(second.next.readSpeedSum).toBe(300);
    expect(Math.round(second.next.readSpeedSum / second.next.readTests)).toBe(150);
    expect(second.next.readBest).toBe(180);
    expect(second.next.readLevels).toEqual([2, 5]);
  });

  it('nu duplică același nivel și marchează ziua ca activă', () => {
    const first = applyReadingResult(fresh(), {}, { speed: 100, level: 1 });
    const second = applyReadingResult(first.next, {}, { speed: 140, level: 1 });
    expect(second.next.readLevels).toEqual([1]);
    expect(second.next.activeDays).toContain(todayKey(new Date()));
  });

  it('acordă insignile de citire la praguri', () => {
    let p = fresh();
    const ids = (res: { newBadges: { id: string }[] }) => res.newBadges.map((b) => b.id);

    const r1 = applyReadingResult(p, {}, { speed: 90, level: 1 });
    expect(ids(r1)).toContain('read_first');
    p = r1.next;

    let last = r1;
    for (let i = 2; i <= 5; i++) {
      last = applyReadingResult(p, {}, { speed: 90 + i, level: 1 });
      p = last.next;
    }
    expect(ids(last)).toContain('read_5');

    const r3 = applyReadingResult(p, {}, { speed: 210, level: 3 });
    expect(ids(r3)).toContain('read_fast_200');
    p = r3.next;

    const r4 = applyReadingResult(p, {}, { speed: 150, level: 6 });
    expect(ids(r4)).toContain('read_levels_3');
  });

  it('insigna „De neclintit” cere 7 zile de activitate', () => {
    const days = Array.from({ length: 7 }, (_, index) => {
      const date = new Date();
      date.setDate(date.getDate() - (6 - index));
      return todayKey(date);
    });
    const prev = { ...fresh(), activeDays: days };
    const { next, newBadges } = applyReadingResult(prev, {}, { speed: 100, level: 1 });
    expect(newBadges.map((b) => b.id)).toContain('streak_7');
    expect(Math.max(next.bestStreak, 0)).toBeGreaterThanOrEqual(7);
  });

  it('loadProgress sanitizează valorile invalide pentru câmpurile de citire', () => {
    store.set('mr_prog_guest', JSON.stringify({ readTests: -3, readSpeedSum: 'x', readBest: 2.7, readLevels: [0, 2, 9, 'a'] }));
    const p = loadProgress(null);
    expect(p.readTests).toBe(0);
    expect(p.readSpeedSum).toBe(0);
    expect(p.readBest).toBe(2);
    expect(p.readLevels).toEqual([2]);
  });
});
