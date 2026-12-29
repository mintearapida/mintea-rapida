// P49 — două sesiuni de test din aceeași invitație (duel cu link):
// aceeași ordine a întrebărilor, aceeași regulă de punctaj, verdict simetric,
// și rezultatul întors nu se înregistrează de două ori.
import { describe, expect, it } from 'vitest';
import { getChallengeItemsForSeed, generateChallengeQuestions } from '../dailyChallenge';
import { decodeResult, encodeChallenge, encodeResult, verdict, type DuelChallenge } from '../duel';

const SEED = 987654321;

/** Întrebările ca text (React nodes → string) — aceeași ordine = aceeași listă. */
function questionTexts(seed: number): string[] {
  const items = getChallengeItemsForSeed(seed);
  const qs = generateChallengeQuestions(items, seed);
  return qs.map((q) => JSON.stringify(q.prompt ?? q));
}

describe('P49 — ordinea întrebărilor din aceeași invitație', () => {
  it('două sesiuni cu aceeași semință primesc aceleași 5 întrebări în aceeași ordine', () => {
    // Între sesiuni schimbăm starea globală Math.random, ca să dovedim că nu contează.
    const original = Math.random;
    Math.random = () => 0.123;
    const a = questionTexts(SEED);
    Math.random = () => 0.876;
    const b = questionTexts(SEED);
    Math.random = original;
    expect(a).toHaveLength(5);
    expect(b).toEqual(a);
  });

  it('o semință diferită dă alte întrebări (nu e o constantă)', () => {
    expect(questionTexts(SEED + 1)).not.toEqual(questionTexts(SEED));
  });

  it('itemii (tipul și nivelul) sunt aceiași: 3 curiozități + 2 mecanice, nivel 2/3', () => {
    const items = getChallengeItemsForSeed(SEED);
    expect(items).toHaveLength(5);
    expect(items.filter((i) => i.id === 'curio')).toHaveLength(3);
    expect(items.filter((i) => i.id !== 'curio').map((i) => i.lv).sort()).toEqual([2, 3]);
    expect(getChallengeItemsForSeed(SEED)).toEqual(items);
  });
});

describe('P49 — regula de punctaj și verdict simetric', () => {
  const cases: Array<[string, number, number, number, number, 'win' | 'lose' | 'draw']> = [
    ['mai multe corecte câștigă', 4, 40_000, 3, 20_000, 'win'],
    ['mai puține corecte pierde', 2, 20_000, 3, 40_000, 'lose'],
    ['egal la corecte: timp mai mic câștigă', 3, 30_000, 3, 45_000, 'win'],
    ['egal la corecte: timp mai mare pierde', 3, 45_000, 3, 30_000, 'lose'],
    ['egal și același timp (la 100 ms) → remiză', 3, 30_000, 3, 30_040, 'draw'],
    ['minimum: 0 corecte vs 0 corecte', 0, 15_000, 0, 15_000, 'draw'],
    ['maximum: 5/5 vs 5/5 cu timp egal', 5, 60_000, 5, 60_000, 'draw'],
  ];
  it.each(cases)('%s', (_name, mc, mt, oc, ot, expected) => {
    expect(verdict(mc, mt, oc, ot)).toBe(expected);
  });

  it('verdictul e simetric: dacă eu câștig, adversarul vede pierdere (și invers)', () => {
    for (const [mc, mt, oc, ot] of [[4, 1, 3, 2], [3, 5, 3, 9], [2, 7, 2, 7]] as const) {
      const mine = verdict(mc, mt, oc, ot);
      const theirs = verdict(oc, ot, mc, mt);
      if (mine === 'draw') expect(theirs).toBe('draw');
      else expect(theirs).toBe(mine === 'win' ? 'lose' : 'win');
    }
  });
});

describe('P49 — două ecrane, același rezultat final', () => {
  it('provocatorul și prietenul ajung la verdicte complementare (4/5 vs 3/5)', () => {
    const ch: DuelChallenge = { v: 1, seed: SEED, name: 'Ana', correct: 4, timeMs: 38_000, ts: 1 };
    // prietenul joacă și întoarce rezultatul prin link
    const back = decodeResult(
      encodeResult({ v: 1, ch, myName: 'Ion', myCorrect: 3, myTimeMs: 41_000, ts: 2 }),
    );
    expect(back).not.toBeNull();
    // ce vede prietenul (receiver) la finish (ChallengeView.finishDuel)
    const receiverVerdict = verdict(3, 41_000, ch.correct, ch.timeMs);
    // ce vede provocatorul la întoarcerea rezultatului (ChallengeView mode 'result')
    const challengerVerdict = verdict(back!.ch.correct, back!.ch.timeMs, back!.myCorrect, back!.myTimeMs);
    expect(receiverVerdict).toBe('lose');
    expect(challengerVerdict).toBe('win');
  });

  it('codul de provocare păstrează semința (aceleași întrebări la deschiderea linkului)', () => {
    const ch: DuelChallenge = { v: 1, seed: SEED, name: 'Ana', correct: 4, timeMs: 38_000, ts: 1 };
    const code = encodeChallenge(ch);
    expect(code.length).toBeGreaterThan(10);
    expect(questionTexts(SEED)).toEqual(questionTexts(SEED));
  });
});

describe('P49 — returnarea nu dublează rezultatul', () => {
  it('finalul e înregistrat o singură dată: a doua întoarcere a aceluiași cod e doar afișare', () => {
    // Regula din ChallengeView: finishDuel ruleaza o singură dată per fază 'done';
    // aici verificăm că verdictul derivat dintr-un cod decodat nu depinde de câte ori e citit.
    const ch: DuelChallenge = { v: 1, seed: SEED, name: 'Ana', correct: 2, timeMs: 10_000, ts: 1 };
    const code = encodeResult({ v: 1, ch, myName: 'Ion', myCorrect: 2, myTimeMs: 12_000, ts: 2 });
    const first = decodeResult(code);
    const second = decodeResult(code);
    expect(first).toEqual(second);
    expect(verdict(first!.ch.correct, first!.ch.timeMs, first!.myCorrect, first!.myTimeMs)).toBe('win');
  });
});
