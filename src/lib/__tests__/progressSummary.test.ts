import { describe, expect, it } from 'vitest';
import { bestLevelOf, gameSummary } from '../progress';

describe('gameSummary / bestLevelOf — rezumatul unui joc din recordurile salvate', () => {
  it('fără date: zero stele, zero record, niciun nivel', () => {
    const s = gameSummary({}, 'calc');
    expect(s).toEqual({ stars: 0, maxRecord: 0, doneLevels: [] });
    expect(bestLevelOf({}, 'calc')).toBe(0);
  });

  it('adună stelele și recordul maxim pe toate nivelurile', () => {
    const best = { calc_0: 20, calc_2: 80, flash_0: 999 };
    const s = gameSummary(best, 'calc');
    // calc: nivel 0 (20 pct → 1 stea la praguri), nivel 2 (80 pct), restul goale
    expect(s.maxRecord).toBe(80);
    expect(s.doneLevels).toEqual([0, 2]);
    expect(s.stars).toBeGreaterThanOrEqual(1);
    // jocul străin (flash) nu influențează rezumatul
    expect(s.maxRecord).toBeLessThan(999);
  });

  it('bestLevelOf alege nivelul cu cel mai mare record', () => {
    const best = { calc_0: 20, calc_2: 80, calc_1: 50 };
    expect(bestLevelOf(best, 'calc')).toBe(2);
  });

  it('recordul de 0 (rundă jucată fără puncte) nu apare ca nivel terminat', () => {
    const s = gameSummary({ calc_0: 0 }, 'calc');
    expect(s.doneLevels).toEqual([]);
    expect(s.maxRecord).toBe(0);
    expect(s.stars).toBe(0);
  });
});
