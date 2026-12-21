// P2-2: digestul săptămânal — sumar declarativ din date reale, fără interpretare.
import { describe, expect, it } from 'vitest';
import { buildDigest, type DigestInput } from '../weeklyDigest';
import { emptyProgress } from '../progress';

const NOW = new Date('2026-12-21T12:00:00Z').getTime();
const DAY = 24 * 60 * 60 * 1000;

const daily = (
  spec: Array<{ plays: number; records?: number; stars?: number }>,
): DigestInput['daily'] => {
  const out: DigestInput['daily'] = {};
  spec.forEach((s, i) => {
    out[`2026-12-${String(15 + i).padStart(2, '0')}`] = {
      plays: s.plays,
      records: s.records ?? 0,
      starsEarned: s.stars ?? 0,
      bestByGame: {},
    };
  });
  return out;
};

describe('weeklyDigest (P2-2)', () => {
  it('sumează corect ultimele 7 zile și raportează doar cifre reale', () => {
    const summary = buildDigest(
      {
        daily: daily([
          { plays: 2, records: 1, stars: 3 },
          { plays: 0 },
          { plays: 4, stars: 1 },
          { plays: 1 },
          { plays: 0 },
          { plays: 5, records: 1, stars: 2 },
          { plays: 3, stars: 4 },
        ]),
        recent: [],
      },
      undefined,
      NOW,
    );
    expect(summary.hasData).toBe(true);
    expect(summary.lines).toContain('Runde jucate: 15');
    expect(summary.lines).toContain('Recorduri doborâte: 2');
    expect(summary.lines).toContain('Stele câștigate: 10');
    expect(summary.periodLabel).toContain('Perioada:');
  });

  it('fără date în săptămână → mesaj declarativ, fără concluzii', () => {
    const summary = buildDigest({ daily: daily([{ plays: 0 }, { plays: 0 }]), recent: [] }, undefined, NOW);
    expect(summary.hasData).toBe(false);
    expect(summary.lines).toEqual(['Fără date pentru această săptămână.']);
    expect(summary.topGame).toBeNull();
  });

  it('cel mai jucat joc se alege din rundele recente (7 zile), nu din tot istoricul', () => {
    const recent = [
      { at: NOW - DAY, gameId: 'cal' },
      { at: NOW - 2 * DAY, gameId: 'cal' },
      { at: NOW - 3 * DAY, gameId: 'sc' },
      { at: NOW - 20 * DAY, gameId: 'mem' }, // în afara ferestrei
    ];
    const summary = buildDigest({ daily: emptyProgress().daily, recent }, undefined, NOW);
    expect(summary.topGame).toBe('cal');
  });
});
