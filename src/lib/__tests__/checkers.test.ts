import { describe, expect, it } from 'vitest';
import { dkFenOf, dkMake, dkMoves, dkParse, DKS } from '../checkers';

describe('checkers rules', () => {
  it('generates legal opening moves', () => {
    expect(dkMoves(dkParse(DKS)).length).toBeGreaterThan(0);
  });

  it('requires a capture when one is available and removes the captured piece', () => {
    const state = dkParse('8/8/8/3p4/4P3/8/8/8 w 0');
    const moves = dkMoves(state);

    expect(moves).toHaveLength(1);
    expect(moves[0].caps).toEqual([27]);

    const next = dkMake(state, moves[0]);
    expect(next.b[27]).toBe('');
    expect(dkFenOf(next)).toContain(' b 0');
  });
});
