// BL-9 (2026-12-21): praguri de stele PE NIVEL pentru familia de jocuri 30s
// (quiz + atenție) + neschimbate pentru jocurile cu formulă proprie.
// Paritate obligatorie cu mr_calc_stars din DB (verificat la migrare).
import { describe, expect, it } from 'vitest';
import { getStarThresholds, getStars } from '../progress';

describe('getStarThresholds — BL-9 praguri pe nivel (familia 30s)', () => {
  it('nivelul 0 rămâne neschimbat (15/40/75)', () => {
    expect(getStarThresholds('calc', 0)).toEqual([15, 40, 75]);
    expect(getStarThresholds('odd', 0)).toEqual([15, 40, 75]);
    expect(getStarThresholds('joc-nou', 0)).toEqual([15, 40, 75]);
  });

  it('pragurile coboară blând cu nivelul; maximul = 10/28/50', () => {
    expect(getStarThresholds('calc', 1)).toEqual([14, 36, 65]);
    expect(getStarThresholds('calc', 2)).toEqual([12, 32, 58]);
    expect(getStarThresholds('hunt', 3)).toEqual([10, 28, 50]);
  });

  it('la nivelul maxim, 50 de puncte = 3 stele (înainte: imposibil)', () => {
    expect(getStars('calc', 50, 3)).toBe(3);
    expect(getStars('calc', 50, 0)).toBe(2); // la nivelul 0 rămâne 2 stele
  });

  it('granițele sunt exacte pe nivelul maxim', () => {
    expect(getStars('calc', 9, 3)).toBe(0);
    expect(getStars('calc', 10, 3)).toBe(1);
    expect(getStars('calc', 27, 3)).toBe(1);
    expect(getStars('calc', 28, 3)).toBe(2);
    expect(getStars('calc', 49, 3)).toBe(2);
  });
});

describe('pragurile jocurilor cu formulă proprie rămân neschimbate', () => {
  it('flash/pairs/order/abc rămân pe scările lor per nivel', () => {
    expect(getStarThresholds('flash', 1)).toEqual([38, 61, 85]);
    expect(getStarThresholds('pairs', 3)).toEqual([56, 94, 125]);
    expect(getStarThresholds('order', 0)).toEqual([32, 52, 68]);
  });

  it('read/count/react/simon cu praguri fixe, neschimbate', () => {
    expect(getStarThresholds('read', 2)).toEqual([30, 60, 90]);
    expect(getStarThresholds('count', 3)).toEqual([15, 30, 50]);
    expect(getStarThresholds('react', 1)).toEqual([24, 52, 84]);
    expect(getStarThresholds('simon', 3)).toEqual([30, 50, 70]);
    expect(getStars('read', 90, 2)).toBe(3);
  });

  it('scorurile zero/negative nu primesc stele', () => {
    expect(getStars('calc', 0, 3)).toBe(0);
    expect(getStars('calc', -5, 0)).toBe(0);
  });
});
