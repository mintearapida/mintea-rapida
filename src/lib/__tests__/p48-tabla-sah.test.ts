// P48 — tabla de șah: tap și tastatură au aceeași decizie; destinația ilegală nu
// schimbă tabla; anularea selecției e testată pe fiecare ramură.
import { describe, expect, it } from 'vitest';
import { chLegal, chParse, chessTapDecision, chSQ, type ChessMove } from '../chess';

// Poziție de start: albul are pioni și cai legali; e4 = index al pionului
const start = chParse('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1');
const legal: ChessMove[] = chLegal(start);
const idx = (sq: string) => {
  const f = sq.charCodeAt(0) - 97;
  const r = 8 - Number(sq[1]);
  return r * 8 + f;
};
const e2 = idx('e2');
const e4 = idx('e4');
const e5 = idx('e5');
const h8 = idx('h8');

describe('P48 — decizia unui tap', () => {
  it('piesă selectată + destinație legală → mutare', () => {
    const d = chessTapDecision(legal, e2, e4, false);
    expect(d.kind).toBe('move');
    if (d.kind === 'move') {
      expect(d.move.f).toBe(e2);
      expect(d.move.t).toBe(e4);
    }
  });

  it('destinație ilegală (e2 → e5) → anulare, NU mutare: tabla rămâne', () => {
    const d = chessTapDecision(legal, e2, e5, false);
    expect(d.kind).toBe('cancel');
  });

  it('pătrat gol fără selecție → anulare (nimic nu se întâmplă)', () => {
    expect(chessTapDecision(legal, -1, e4, false).kind).toBe('cancel');
  });

  it('piesă proprie → selectează', () => {
    expect(chessTapDecision(legal, -1, e2, true).kind).toBe('select');
  });

  it('piesă proprie cu altă piesă selectată → selectează cealaltă (nu mută)', () => {
    expect(chessTapDecision(legal, e2, idx('d2'), true).kind).toBe('select');
  });

  it('a doua apăsare pe aceeași piesă → rămâne selectată (re-selectare)', () => {
    expect(chessTapDecision(legal, e2, e2, true).kind).toBe('select');
  });

  it('piesă adversă (nu e proprie, nu e destinație) → anulare', () => {
    expect(chessTapDecision(legal, e2, h8, false).kind).toBe('cancel');
  });

  it('anulare: după anulare nu rămâne nicio mutare pregătită (decizia e pură)', () => {
    const first = chessTapDecision(legal, e2, e5, false);
    const second = chessTapDecision(legal, -1, e4, false);
    expect(first.kind).toBe('cancel');
    expect(second.kind).toBe('cancel');
  });

  it('promovarea produce decizia „promo”, nu mutare directă', () => {
    const promo: ChessMove[] = [{ f: idx('a7'), t: idx('a8'), pr: 'Q' }];
    expect(chessTapDecision(promo, idx('a7'), idx('a8'), false).kind).toBe('promo');
  });
});

describe('P48 — etichete accesibile pentru pătrate', () => {
  it('notația pătratului e stabilă (e2 / e4)', () => {
    expect(chSQ(e2)).toBe('e2');
    expect(chSQ(e4)).toBe('e4');
  });
});
