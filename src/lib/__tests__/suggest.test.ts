// P1-5: sugestii „Încearcă și asta” — deterministe, din datele reale ale copilului.
import { describe, expect, it } from 'vitest';
import { suggestGames } from '../progress';

describe('suggestGames (P1-5)', () => {
  it('pentru vizitatori sugerează doar jocuri gratuite', () => {
    const out = suggestGames([], {}, false, 3);
    expect(out.length).toBeGreaterThan(0);
    expect(out.length).toBeLessThanOrEqual(3);
    for (const s of out) {
      expect(['calc', 'flash', 'read', 'pairs']).toContain(s.id);
      expect(s.isNew).toBe(true);
    }
  });

  it('jocurile noi vin primele, cu badge „Nou”; cele slabe după', () => {
    // calc jucat fără stele → „slab”; celelalte rămân noi.
    const best = { calc_0: 10 }; // sub pragul de stele
    const out = suggestGames(['calc'], best, true, 60);
    const calcIdx = out.findIndex((s) => s.id === 'calc');
    expect(calcIdx).toBeGreaterThan(0); // după jocurile noi
    for (let i = 0; i < calcIdx; i++) expect(out[i].isNew).toBe(true);
    expect(out[calcIdx].isNew).toBe(false);
    // toate dinaintea lui calc sunt într-adevăr jocuri noi (niciodată jucate)
    expect(out.slice(0, calcIdx).every((s) => s.isNew)).toBe(true);
  });

  it('jocurile cu stele nu mai sunt sugerate ca slabe; tutorialul nu se sugerează', () => {
    // calc: nivele cu stele → puternic; mem: jucat fără stele → slab.
    const best = { calc_0: 1000, calc_1: 1000 };
    const out = suggestGames(['calc', 'digits'], best, true, 60);
    const ids = out.map((s) => s.id);
    expect(ids).not.toContain('calc');
    expect(ids).toContain('digits');
    expect(ids).not.toContain('chess'); // tutorial dedicat, nu se sugerează aici
  });

  it('respectă limita', () => {
    expect(suggestGames([], {}, true, 2)).toHaveLength(2);
  });
});

// P2-4: recomandarea de nivel după ultima rundă (anti-frustrare).
import { emptyProgress, levelAdvice } from '../progress';

describe('levelAdvice (P2-4)', () => {
  const withRecent = (stars: number, level: number) => ({
    ...emptyProgress(),
    recent: [{ gameId: 'cal', level, score: 10, stars, isRecord: false, at: 1 }],
  });

  it('0 stele → „mai ușor puțin” (un nivel mai jos)', () => {
    expect(levelAdvice(withRecent(0, 2), {}, 'cal')).toEqual({ level: 1, kind: 'easier' });
    expect(levelAdvice(withRecent(0, 0), {}, 'cal')).toEqual({ level: 0, kind: 'easier' });
  });

  it('3 stele → „poți încerca mai greu” (un nivel mai sus)', () => {
    expect(levelAdvice(withRecent(3, 1), {}, 'cal')).toEqual({ level: 2, kind: 'harder' });
    expect(levelAdvice(withRecent(3, 3), {}, 'cal')).toEqual({ level: 3, kind: 'harder' });
  });

  it('1–2 stele sau fără istoric → fără recomandare', () => {
    expect(levelAdvice(withRecent(2, 1), {}, 'cal').kind).toBe('none');
    expect(levelAdvice(emptyProgress(), {}, 'cal').kind).toBe('none');
  });
});
