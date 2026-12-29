// P45 — calea „greșeală → indiciu → reîncercare sau răspuns”, o ramură per test.
// Regula: un singur punct, numai la prima încercare; răspunsul ajutat nu punctează.
import { describe, expect, it } from 'vitest';
import { applyPick, type PickState } from '../courseMath';

const fresh: PickState = { attempts: [], attempted: false, revealed: false };

describe('P45 — ramurile căii de răspuns', () => {
  it('1) corect din prima: un punct, „direct”', () => {
    const r = applyPick(fresh, true, true);
    expect(r.awardPoint).toBe(true);
    expect(r.revealed).toBe(false);
    expect(r.attempts).toEqual([true]);
  });

  it('2) greșeală cu indiciu: fără punct, indiciul apare, răspunsul NU e deschis', () => {
    const r = applyPick(fresh, false, true);
    expect(r.awardPoint).toBe(false);
    expect(r.revealed).toBe(false);
    expect(r.attempted).toBe(true);
  });

  it('3) greșeală → reîncercare corectă: fără punct (răspuns asistat)', () => {
    const afterMiss = applyPick(fresh, false, true);
    const r = applyPick(afterMiss, true, true);
    expect(r.awardPoint).toBe(false);
    expect(r.attempts).toEqual([false, true]);
  });

  it('4) greșeală → a doua greșeală cu indiciu: răspunsul se deschide, fără punct', () => {
    const afterMiss = applyPick(fresh, false, true);
    const r = applyPick(afterMiss, false, true);
    expect(r.revealed).toBe(true);
    expect(r.awardPoint).toBe(false);
    expect(r.attempts).toEqual([false, false]);
  });

  it('5) greșeală fără indiciu: nu se deschide „reveal” prin flag (răspunsul e arătat de UI)', () => {
    const r = applyPick(fresh, false, false);
    expect(r.revealed).toBe(false);
    expect(r.awardPoint).toBe(false);
  });

  it('6) după „Vezi răspunsul” și „Încearcă din nou”, răspunsul corect nu mai punctează', () => {
    // UI (retryQuestion) resetează „revealed” la reîncercare, dar `attempted` rămâne adevărat
    const revealedState = applyPick(applyPick(fresh, false, true), false, true);
    expect(revealedState.revealed).toBe(true);
    const afterRetry = { ...revealedState, revealed: false };
    const retry = applyPick(afterRetry, true, true);
    expect(retry.awardPoint).toBe(false);
  });

  it('7) un singur punct per întrebare: a doua reușită nu mai aduce punct', () => {
    const first = applyPick(fresh, true, true);
    const again = applyPick({ ...first, attempted: first.attempted }, true, true);
    expect(again.awardPoint).toBe(false);
  });
});
