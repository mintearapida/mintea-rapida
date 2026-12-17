import { describe, expect, it } from 'vitest';
import { mulberry32, seedFromKey, withSeed } from '../seedRandom';

describe('seedRandom', () => {
  it('seedFromKey e determinist și diferă pentru chei diferite', () => {
    expect(seedFromKey('2026-12-16')).toBe(seedFromKey('2026-12-16'));
    expect(seedFromKey('2026-12-16')).not.toBe(seedFromKey('2026-12-17'));
  });

  it('mulberry32 produce aceeași secvență pentru aceeași semință', () => {
    const a = mulberry32(12345);
    const b = mulberry32(12345);
    const c = mulberry32(999);
    const seqA = [a(), a(), a()];
    const seqB = [b(), b(), b()];
    const seqC = [c(), c(), c()];
    expect(seqA).toEqual(seqB);
    expect(seqA).not.toEqual(seqC);
    for (const v of seqA) {
      expect(v).toBeGreaterThanOrEqual(0);
      expect(v).toBeLessThan(1);
    }
  });

  it('withSeed face Math.random reproductibil', () => {
    const run = () =>
      withSeed(42, () => [Math.random(), Math.random(), Math.random()]);
    expect(run()).toEqual(run());
  });

  it('withSeed restaurează Math.random chiar dacă funcția aruncă', () => {
    const before = Math.random;
    expect(() =>
      withSeed(7, () => {
        throw new Error('boom');
      })
    ).toThrow('boom');
    expect(Math.random).toBe(before);
  });
});
