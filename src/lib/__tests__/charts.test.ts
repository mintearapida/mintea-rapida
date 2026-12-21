// P1-1/P1-2/P1-7: seriile pentru grafice, comparația ultim-scor-vs-record
// și datele insignelor (badgeDates) — funcții pure, fără DOM.
import { describe, expect, it } from 'vitest';
import { gameBestSeries, lastVsRecord, sparkPoints, starsPerDay } from '../charts';
import { applyRoundProgress, emptyProgress, mergeProgress, type DailyBucket, type ProgressData } from '../progress';

const bucket = (over: Partial<DailyBucket> = {}): DailyBucket => ({
  plays: 1,
  records: 0,
  starsEarned: 1,
  bestByGame: {},
  ...over,
});

describe('charts — serii pentru grafice', () => {
  it('gameBestSeries acoperă exact N zile, cu zero unde nu sunt date', () => {
    const now = new Date('2026-12-20T12:00:00');
    const daily = { '2026-12-19': bucket({ bestByGame: { cal: 95 } }) };
    const s = gameBestSeries(daily, 'cal', 7, now);
    expect(s).toHaveLength(7);
    expect(s[6].day).toBe('2026-12-20'); // azi
    expect(s[5].day).toBe('2026-12-19');
    expect(s[5].value).toBe(95);
    expect(s[0].value).toBe(0); // zi fără date
  });

  it('starsPerDay adună stelele pe 14 zile', () => {
    const now = new Date('2026-12-20T12:00:00');
    const daily = {
      '2026-12-20': bucket({ starsEarned: 3 }),
      '2026-12-18': bucket({ starsEarned: 2 }),
    };
    const s = starsPerDay(daily, 14, now);
    expect(s).toHaveLength(14);
    expect(s[13].value).toBe(3);
    expect(s[12].value).toBe(0);
    expect(s[11].value).toBe(2);
  });

  it('sparkPoints produce un punct per zi, în coordonate pozitive', () => {
    const pts = sparkPoints(
      [
        { day: '2026-12-18', value: 0 },
        { day: '2026-12-19', value: 5 },
        { day: '2026-12-20', value: 10 },
      ],
      220,
      44,
    );
    expect(pts.split(' ')).toHaveLength(3);
    for (const pair of pts.split(' ')) {
      const [x, y] = pair.split(',').map(Number);
      expect(x).toBeGreaterThanOrEqual(0);
      expect(y).toBeGreaterThanOrEqual(0);
      expect(y).toBeLessThanOrEqual(44);
    }
  });
});

describe('charts — ultimul scor vs. record (P1-2)', () => {
  it('ține cel mai recent joc per joc, cu recordul corect', () => {
    const p: ProgressData = {
      ...emptyProgress(),
      recent: [
        { gameId: 'cal', level: 1, score: 40, stars: 1, isRecord: false, at: 300 },
        { gameId: 'mem', level: 0, score: 80, stars: 2, isRecord: true, at: 200 },
        { gameId: 'cal', level: 0, score: 95, stars: 3, isRecord: true, at: 100 }, // mai vechi → ignorat
      ],
    };
    const out = lastVsRecord(p, { cal_1: 55, mem_0: 80 });
    expect(out).toHaveLength(2);
    expect(out[0]).toMatchObject({ gameId: 'cal', lastScore: 40, record: 55 });
    expect(out[1]).toMatchObject({ gameId: 'mem', lastScore: 80, record: 80 });
  });
});

describe('badgeDates (P1-7)', () => {
  it('goal conține badgeDates, iar merge-ul păstrează cea mai veche dată', () => {
    expect(emptyProgress().badgeDates).toEqual({});
    const merged = mergeProgress(
      { ...emptyProgress(), badgeDates: { first: '2026-12-15', star: '2026-12-18' } },
      { badgeDates: { star: '2026-12-10', newone: '2026-12-19' } },
    );
    expect(merged.badgeDates).toEqual({ first: '2026-12-15', star: '2026-12-10', newone: '2026-12-19' });
  });

  it('applyRoundProgress marchează data pentru insignele noi', () => {
    const r = applyRoundProgress(emptyProgress(), { cal_0: 95 }, {
      gameId: 'cal',
      level: 0,
      score: 95,
      isRecord: true,
      meta: { correct: 10, mistakes: 0, maxCombo: 10 },
      hasAccount: false,
    });
    expect(r.newBadges.length).toBeGreaterThan(0);
    for (const b of r.newBadges) {
      expect(r.next.badgeDates[b.id]).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }
  });
});
