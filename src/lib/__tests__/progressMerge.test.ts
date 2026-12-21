import { describe, expect, it } from 'vitest';
import {
  deriveHighlights,
  emptyProgress,
  estimateTrainingMinutes,
  mergeProgress,
  serverProgressToData,
  type ProgressData,
  type RecentPlay,
} from '../progress';

const at = (d: number) => 1700000000000 + d * 86400000;

function recent(p: Partial<RecentPlay>): RecentPlay {
  return { gameId: 'calc', level: 0, score: 10, stars: 1, isRecord: false, at: at(0), ...p };
}

describe('mergeProgress', () => {
  it('ia maximul numerărătorilor și reuniunea seturilor', () => {
    const a: ProgressData = { ...emptyProgress(), plays: 3, totalPoints: 10, gamesPlayed: ['calc'], unlockedBadges: ['b1'] };
    const b: ProgressData = { ...emptyProgress(), plays: 5, totalPoints: 7, gamesPlayed: ['read'], unlockedBadges: ['b2'] };
    const m = mergeProgress(a, b);
    expect(m.plays).toBe(5);
    expect(m.totalPoints).toBe(10);
    expect(m.gamesPlayed.sort()).toEqual(['calc', 'read']);
    expect(m.unlockedBadges.sort()).toEqual(['b1', 'b2']);
  });

  it('deduplică și sortează „recent”, păstrând maximum 8', () => {
    const a: ProgressData = { ...emptyProgress(), recent: [recent({ score: 1, at: at(2) })] };
    const b: ProgressData = { ...emptyProgress(), recent: [recent({ score: 1, at: at(2) }), recent({ score: 3, at: at(5) })] };
    const m = mergeProgress(a, b);
    // dublura (score 1, at(2)) apare o singură dată, ordine descrescătoare
    expect(m.recent.filter((r) => r.score === 1 && r.at === at(2)).length).toBe(1);
    expect(m.recent.map((r) => r.score)).toEqual([3, 1]);
    // peste 8 intrări unice → se păstrează cele mai noi 8
    const big: ProgressData = { ...emptyProgress(), recent: Array.from({ length: 12 }, (_, i) => recent({ score: 100 + i, at: at(20 + i) })) };
    const capped = mergeProgress(emptyProgress(), big);
    expect(capped.recent.length).toBe(8);
    expect(capped.recent[0].at).toBe(at(31));
    for (let i = 1; i < capped.recent.length; i++) expect(capped.recent[i - 1].at).toBeGreaterThanOrEqual(capped.recent[i].at);
  });

  it('fuzionează „daily” pe zi și pe joc, cu maxim', () => {
    const a: ProgressData = {
      ...emptyProgress(),
      daily: { '2026-12-01': { plays: 2, records: 1, starsEarned: 3, bestByGame: { calc: 50, read: 20 } } },
    };
    const b: ProgressData = {
      ...emptyProgress(),
      daily: {
        '2026-12-01': { plays: 5, records: 0, starsEarned: 2, bestByGame: { calc: 40, flash: 10 } },
        '2026-12-02': { plays: 1, records: 1, starsEarned: 1, bestByGame: { calc: 5 } },
      },
    };
    const m = mergeProgress(a, b);
    expect(m.daily['2026-12-01'].plays).toBe(5);
    expect(m.daily['2026-12-01'].records).toBe(1);
    expect(m.daily['2026-12-01'].bestByGame).toEqual({ calc: 50, read: 20, flash: 10 });
    expect(m.daily['2026-12-02'].plays).toBe(1);
  });

  it('este idempotent și acceptă sursă goală/lipsă', () => {
    const a: ProgressData = { ...emptyProgress(), plays: 2, recent: [recent({ score: 3 })] };
    expect(mergeProgress(a, null)).toEqual(a);
    expect(mergeProgress(a, undefined)).toEqual(a);
    const once = mergeProgress(a, a);
    const twice = mergeProgress(once, a);
    expect(twice).toEqual(once);
    expect(twice.recent.length).toBe(1);
  });
});

describe('serverProgressToData', () => {
  it('mapează câmpurile cunoscute și ignoră restul', () => {
    const data = serverProgressToData({
      plays: 4,
      totalPoints: 40,
      recordsBroken: 1,
      perfectRounds: 2,
      bestCombo: 3,
      gamesPlayed: ['calc', 7],
      unlockedBadges: ['b1'],
      activeDays: ['2026-12-01'],
      favorites: ['calc'],
      recent: [
        { gameId: 'calc', level: 1, score: 22, stars: 2, isRecord: true, at: 1700000000000 },
        { junk: true },
      ],
      daily: { '2026-12-01': { plays: 1, records: 1, starsEarned: 2, bestByGame: { calc: 22 } } },
      prefs: { sound: true },
      cevaNou: 1,
    });
    expect(data?.plays).toBe(4);
    expect(data?.gamesPlayed).toEqual(['calc']);
    expect(data?.recent?.length).toBe(1);
    expect(data?.recent?.[0]).toMatchObject({ gameId: 'calc', at: 1700000000000 });
    expect(data?.daily?.['2026-12-01'].bestByGame).toEqual({ calc: 22 });
    expect((data as Record<string, unknown>).prefs).toBeUndefined();
  });

  it('tolerează intrări invalide', () => {
    expect(serverProgressToData(null)).toBeNull();
    expect(serverProgressToData('x')).toBeNull();
    expect(serverProgressToData({})?.plays).toBe(0);
  });
});

describe('estimateTrainingMinutes', () => {
  it('estimează ~1 minut pe rundă, rotunjit, niciodată negativ', () => {
    expect(estimateTrainingMinutes(0)).toBe(0);
    expect(estimateTrainingMinutes(7)).toBe(7);
    expect(estimateTrainingMinutes(-3)).toBe(0);
  });
});

describe('deriveHighlights', () => {
  it('identifică punctele tari (≥2 niveluri cu ≥2 stele) și jocurile de exersat', () => {
    const best: Record<string, number> = {
      // calc: două niveluri cu scoruri de ≥2 stele (praguri relativ scăzute per nivel)
      calc_0: 9999,
      calc_1: 9999,
      // read: jucat, dar fără scoruri de stele mari
      read_0: 1,
      read_1: 1,
    };
    const h = deriveHighlights(best, ['calc', 'read', 'ghost']);
    expect(h.strengths).toContain('calc');
    expect(h.practice).toContain('read');
    expect(h.strengths).not.toContain('ghost');
    expect(h.practice).not.toContain('ghost');
  });

  it('rămâne gol fără date (fără date inventate)', () => {
    const h = deriveHighlights({}, []);
    expect(h.strengths).toEqual([]);
    expect(h.practice).toEqual([]);
  });
});
