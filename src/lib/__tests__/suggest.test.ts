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
