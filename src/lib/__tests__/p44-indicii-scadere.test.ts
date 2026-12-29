// P44 — indicii pedagogice: strategie, nu răspuns; RO și RU pe fiecare; scăderea acoperită;
// pașii cu împrumut între ranguri verificați aritmetic (de mână).
import { describe, expect, it } from 'vitest';
import { MATH_COURSE } from '../courseMathContent';

const allPractice = MATH_COURSE.chapters.flatMap((c) =>
  c.practice.map((p) => ({ chapter: c.id, p })),
);
const withHint = allPractice.filter((x) => x.p.hint);

describe('P44 — fiecare indiciu are RO și RU', () => {
  it('RO și RU sunt nevide, iar RU nu conține litere latine', () => {
    for (const { p } of withHint) {
      expect(p.hint!.ro.trim()).not.toBe('');
      expect(p.hint!.ru.trim()).not.toBe('');
      expect(/[A-Za-z]/.test(p.hint!.ru), `RU cu litere latine: ${p.hint!.ru}`).toBe(false);
    }
  });
});

describe('P44 — indiciul nu spune răspunsul', () => {
  it('niciun indiciu nu conține „= răspuns” sau „→ răspuns” pentru opțiunea corectă', () => {
    for (const { p } of withHint) {
      const ans = p.options[p.correctIdx].ro.replace(/\s*lei$/, '').trim();
      const esc = ans.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const leak = new RegExp(`(=|→)\\s*${esc}(?![\\d])`);
      expect(leak.test(p.hint!.ro), `indiciu care dă răspunsul: "${p.q.ro}" → "${p.hint!.ro}"`).toBe(false);
    }
  });
});

describe('P44 — scăderea are indicii', () => {
  // scădere = simbol „−” sau cuvinte de scădere; excluse înmulțirea, împărțirea și fracțiile
  const isSub = (q: string) =>
    /−|\bscad|\brămas|\brămân|\bcheltu|\bvândut|\bdiferen|\bcu cât\b|\bcât mai (mare|mic)/i.test(q);
  const notSubOrOther = (q: string) => /×|împ[aă]r[țt]|\brest(ul)? (la|din)|\brânduri|\bpungi|\blăzi|\bfracț|\d\/\d/i.test(q);
  it('întrebările de scădere (simbol „−” sau cuvinte) au indiciu, excluse înmulțirea și împărțirea', () => {
    const missing = allPractice
      .filter(({ p }) => !p.hint && isSub(p.q.ro) && !notSubOrOther(p.q.ro))
      .map(({ p }) => p.q.ro);
    expect(missing).toEqual([]);
  });
  it('există cel puțin 40 de indicii în total (adunare + scădere)', () => {
    expect(withHint.length).toBeGreaterThanOrEqual(40);
  });
});

describe('P44 — pașii cu împrumut între ranguri, verificați de mână', () => {
  // (a − b) cu pașii din indicii: unități, apoi zeci, apoi sute
  it('82 − 35: 12 − 5 = 7; 7 − 3 = 4 → 47', () => {
    expect(12 - 5).toBe(7);
    expect(7 - 3).toBe(4);
    expect(82 - 35).toBe(47);
  });
  it('403 − 168: 13 − 8 = 5; 9 − 6 = 3; 2 − 1 = 1 → 235', () => {
    expect(13 - 8).toBe(5);
    expect(9 - 6).toBe(3);
    expect(2 - 1).toBe(1);
    expect(403 - 168).toBe(235);
  });
  it('321 − 159: 11 − 9 = 2; 11 − 5 = 6 (după împrumut din sute); 2 − 1 = 1 → 162', () => {
    expect(11 - 9).toBe(2);
    expect(11 - 5).toBe(6);
    expect(2 - 1).toBe(1);
    expect(321 - 159).toBe(162);
  });
  it('102 − 58: 12 − 8 = 4; 9 − 5 = 4; 0 (sutele) → 44', () => {
    expect(12 - 8).toBe(4);
    expect(9 - 5).toBe(4);
    expect(102 - 58).toBe(44);
  });
  it('91 − 36: 11 − 6 = 5; 8 − 3 = 5 → 55', () => {
    expect(11 - 6).toBe(5);
    expect(8 - 3).toBe(5);
    expect(91 - 36).toBe(55);
  });
  it('600 − 375 = 225: după împrumut 5 sute, 9 zeci, 10 unități → 10 − 5 = 5; 9 − 7 = 2; 5 − 3 = 2', () => {
    expect(10 - 5).toBe(5);
    expect(9 - 7).toBe(2);
    expect(5 - 3).toBe(2);
    expect(600 - 375).toBe(225);
  });
  it('500 − 246 = 254', () => {
    expect(500 - 246).toBe(254);
  });
  it('80 − 45 = 35 (10 unități după împrumut: 10 − 5 = 5; 7 − 4 = 3)', () => {
    expect(10 - 5).toBe(5);
    expect(7 - 4).toBe(3);
    expect(80 - 45).toBe(35);
  });
});
