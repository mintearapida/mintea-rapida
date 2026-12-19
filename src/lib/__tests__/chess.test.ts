import { describe, expect, it } from 'vitest';
import { CHS, chLegal, chMake, chParse, chStatus } from '../chess';

describe('chess rules', () => {
  it('starts with the standard twenty legal moves', () => {
    expect(chLegal(chParse(CHS))).toHaveLength(20);
  });

  it('recognizes checkmate after Fool’s Mate', () => {
    let state = chParse(CHS);
    state = chMake(state, chLegal(state).find((move) => move.f === 53 && move.t === 45)!); // f2-f3
    state = chMake(state, chLegal(state).find((move) => move.f === 12 && move.t === 28)!); // e7-e5
    state = chMake(state, chLegal(state).find((move) => move.f === 54 && move.t === 38)!); // g2-g4
    state = chMake(state, chLegal(state).find((move) => move.f === 3 && move.t === 39)!); // Qd8-h4

    expect(chStatus(state)).toBe('mate');
  });
});
