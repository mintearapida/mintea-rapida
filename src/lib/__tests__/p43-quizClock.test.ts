// P43 — LightningQuiz: regula unică de expirare, cu ceas simulat.
// Limita e 15 000 ms (QUESTION_TIME_MS). Testăm exact la limită, pagină ascunsă,
// tick-uri întârziate (throttling) și cursa „răspuns vs. expirare”.
import { describe, expect, it } from 'vitest';
import { advanceClock, claimOutcome, isExpired, startClock, type QuizClock } from '../quizClock';

const LIMIT = 15_000;

/** Simulează o succesiune de evaluări: [timp absolut, pagina vizibilă?]. */
function run(steps: Array<[number, boolean]>, start = 1_000): QuizClock {
  let c = startClock(start);
  for (const [t, vis] of steps) c = advanceClock(c, t, vis, LIMIT);
  return c;
}

describe('P43 — expirarea la limită', () => {
  it('cu 1 ms sub limită NU expiră', () => {
    const c = run([[1_000 + LIMIT - 1, true]]);
    expect(c.elapsedMs).toBe(LIMIT - 1);
    expect(isExpired(c, LIMIT)).toBe(false);
  });

  it('exact la limită expiră', () => {
    const c = run([[1_000 + LIMIT, true]]);
    expect(c.elapsedMs).toBe(LIMIT);
    expect(isExpired(c, LIMIT)).toBe(true);
  });

  it('un salt mare (ex. sleep) e tăiat la limită — nu trece peste ea', () => {
    const c = run([[1_000 + 90_000, true]]);
    expect(c.elapsedMs).toBe(LIMIT);
  });
});

describe('P43 — pagina ascunsă nu consumă timp', () => {
  it('timpul cât pagina e ascunsă nu se numără', () => {
    // 4 s vizibil, 60 s ascuns, apoi 11 s vizibil => 15 s în total, expiră exact
    const c = run([
      [1_000 + 4_000, true],
      [1_000 + 64_000, false],
      [1_000 + 75_000, true],
    ]);
    expect(c.elapsedMs).toBe(15_000);
    expect(isExpired(c, LIMIT)).toBe(true);
  });

  it('revenirea nu resetează ceasul la zero', () => {
    const c = run([
      [1_000 + 6_000, true],
      [1_000 + 30_000, false],
      [1_000 + 31_000, true],
    ]);
    expect(c.elapsedMs).toBe(6_000 + 1_000);
    expect(isExpired(c, LIMIT)).toBe(false);
  });
});

describe('P43 — tick-uri întârziate (throttling) nu schimbă regula', () => {
  it('zece tick-uri de 1 s (în loc de 100 ms) dau același total ca 100 de tick-uri de 100 ms', () => {
    const fine: Array<[number, boolean]> = Array.from({ length: 100 }, (_, i) => [1_000 + (i + 1) * 100, true]);
    const coarse: Array<[number, boolean]> = Array.from({ length: 10 }, (_, i) => [1_000 + (i + 1) * 1_000, true]);
    expect(run(fine).elapsedMs).toBe(run(coarse).elapsedMs);
    expect(run(coarse).elapsedMs).toBe(10_000);
  });
});

describe('P43 — o singură înregistrare pentru răspuns și expirare', () => {
  it('expirare și click în același moment: un singur rezultat (expirarea, evaluată prima)', () => {
    // La 15 000 ms: măsurarea expiră și revendică poarta; click-ul ajunge după ea.
    let gate = { settled: false };
    const c = run([[1_000 + LIMIT, true]]);
    const expired = isExpired(c, LIMIT);
    if (expired) gate = claimOutcome(gate).gate;
    const clickClaim = claimOutcome(gate);
    expect(expired).toBe(true);
    expect(clickClaim.accepted).toBe(false);
  });

  it('click chiar înainte de limită, apoi expirare: răspunsul rămâne, expirarea e ignorată', () => {
    let gate = { settled: false };
    const clickClaim = claimOutcome(gate);
    expect(clickClaim.accepted).toBe(true);
    gate = clickClaim.gate;
    const c = run([[1_000 + LIMIT, true]]);
    expect(isExpired(c, LIMIT)).toBe(true);
    expect(claimOutcome(gate).accepted).toBe(false);
  });

  it('poarta se deschide din nou doar la întrebarea următoare', () => {
    const first = claimOutcome({ settled: false });
    expect(first.accepted).toBe(true);
    const next = claimOutcome({ settled: false }); // întrebare nouă => gate resetat
    expect(next.accepted).toBe(true);
  });
});
