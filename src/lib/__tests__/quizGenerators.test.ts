import { describe, expect, it } from 'vitest';
import { generateQuizQuestion, misspell } from '../quizGenerators';

const LEVELS = [0, 1, 2, 3];

/** Concatenează textul dintr-un arbore React (prompt JSX). */
function textOf(node: unknown): string {
  if (node === null || node === undefined || typeof node === 'boolean') return '';
  if (typeof node === 'string' || typeof node === 'number') return String(node);
  if (Array.isArray(node)) return node.map(textOf).join('');
  const el = node as { props?: { children?: unknown } };
  return textOf(el.props?.children);
}

describe('generateQuizQuestion — invariant oferte', () => {
  it('typo: opțiunea corectă e un cuvânt real, greșelile diferă de el', () => {
    for (const lv of LEVELS) {
      for (let i = 0; i < 25; i++) {
        const q = generateQuizQuestion('typo', lv, 0);
        const opts = q.options as string[];
        expect(opts).toHaveLength(2);
        expect(opts[0]).not.toBe(opts[1]);
        expect(opts[q.correctIdx]).toBeTruthy();
        const wrong = opts[1 - q.correctIdx];
        expect(wrong).not.toBe(opts[q.correctIdx]);
        expect([...wrong].length).toBeGreaterThan(1);
      }
    }
  });

  it('pic: 4 opțiuni distincte, indice valid', () => {
    for (const lv of LEVELS) {
      for (let i = 0; i < 25; i++) {
        const q = generateQuizQuestion('pic', lv, 0);
        const opts = q.options as string[];
        expect(opts).toHaveLength(4);
        expect(new Set(opts).size).toBe(4);
        expect(q.correctIdx).toBeGreaterThanOrEqual(0);
        expect(q.correctIdx).toBeLessThan(4);
      }
    }
  });

  it('miss: opțiuni distincte (litere), câte 4 sau 6', () => {
    for (const lv of LEVELS) {
      for (let i = 0; i < 25; i++) {
        const q = generateQuizQuestion('miss', lv, 0);
        const opts = q.options as string[];
        expect(opts).toHaveLength(lv > 1 ? 6 : 4);
        expect(new Set(opts).size).toBe(opts.length);
        for (const o of opts) expect([...o]).toHaveLength(1);
      }
    }
  });

  it('cmp: două expresii, răspuns corect calculabil, ambele direcții cerute', () => {
    let sawBig = false;
    let sawSmall = false;
    for (const lv of LEVELS) {
      for (let i = 0; i < 40; i++) {
        const q = generateQuizQuestion('cmp', lv, 0);
        expect(q.options).toHaveLength(2);
        expect(q.options[0]).not.toBe(q.options[1]);
        expect([0, 1]).toContain(q.correctIdx);
        const txt = textOf(q.prompt);
        if (txt.includes('mai mare')) sawBig = true;
        if (txt.includes('mai MIC')) sawSmall = true;
      }
    }
    expect(sawBig).toBe(true);
    expect(sawSmall).toBe(true);
  });

  it('tf: generatorul funcționează pe toate nivelele, 2 opțiuni', () => {
    for (const lv of LEVELS) {
      for (let i = 0; i < 40; i++) {
        const q = generateQuizQuestion('tf', lv, 0);
        expect([0, 1]).toContain(q.correctIdx);
        expect(q.options).toHaveLength(2);
      }
    }
  });

  it('smoke: toate jocurile de tip quiz generează întrebări valide', () => {
    const ids = [
      'calc', 'cmp', 'blank', 'color', 'est', 'pic', 'lcount', 'back', 'clock',
      'seq', 'even', 'tbl', 'tf', 'mx', 'miss', 'typo', 'vow', 'dice', 'logic',
      'sent', 'syn', 'pattern', 'money', 'cal',
    ];
    for (const id of ids) {
      for (const lv of LEVELS) {
        const q = generateQuizQuestion(id, lv, 12);
        expect(q.options.length).toBeGreaterThanOrEqual(2);
        expect(q.correctIdx).toBeGreaterThanOrEqual(0);
        expect(q.correctIdx).toBeLessThan(q.options.length);
      }
    }
  });

  it('sent & syn: 4 opțiuni distincte, răspunsul prezent', () => {
    for (const id of ['sent', 'syn']) {
      for (const lv of LEVELS) {
        for (let i = 0; i < 15; i++) {
          const q = generateQuizQuestion(id, lv, 0);
          const opts = q.options as string[];
          expect(opts).toHaveLength(4);
          expect(new Set(opts).size).toBe(4);
          expect(opts[q.correctIdx]).toBeTruthy();
        }
      }
    }
  });

  it('pattern: 4 forme distincte pentru „Ce urmează?”', () => {
    for (const lv of LEVELS) {
      for (let i = 0; i < 15; i++) {
        const q = generateQuizQuestion('pattern', lv, 0);
        const texts = q.options.map((o) => textOf(o));
        expect(texts).toHaveLength(4);
        expect(new Set(texts).size).toBe(4);
      }
    }
  });

  it('money & cal: opțiuni numerice/șiruri distincte', () => {
    for (const id of ['money', 'cal']) {
      for (const lv of LEVELS) {
        for (let i = 0; i < 15; i++) {
          const q = generateQuizQuestion(id, lv, 0);
          const texts = q.options.map((o) => String(textOf(o)));
          expect(texts).toHaveLength(4);
          expect(new Set(texts).size).toBe(4);
        }
      }
    }
  });
});

describe('misspell — greșeli plauzibile', () => {
  it('produce mereu un cuvânt diferit de original', () => {
    const words = ['pisică', 'mașină', 'soare', 'calculator', 'înghețată', 'măr', 'zmeu', 'școală'];
    for (const w of words) {
      for (const times of [1, 2, 3]) {
        const out = misspell(w, times);
        expect(out).not.toBe(w);
        expect(out.length).toBeGreaterThan(1);
      }
    }
  });
});

describe('generateQuizQuestion — invariante de dificultate (nivel greu/avansat)', () => {
  it('sent: nivelul 3 nu aduce propoziții ușoare (bandă de tag 2–3)', () => {
    for (let i = 0; i < 25; i++) {
      const q = generateQuizQuestion('sent', 3, 0);
      const t = textOf(q.prompt);
      expect(t).not.toContain('Am cumpărat'); // tag 0
      expect(t).not.toContain('Soarele răsare'); // tag 0
      expect(t).not.toContain('Pisica are'); // tag 1
      expect(t).not.toContain('Cartea are multe'); // tag 1 după reclasificare
    }
  });

  it('syn: nivelul 3 nu mai cere sinonime banale (bandă de tag 2–3)', () => {
    for (let i = 0; i < 25; i++) {
      const q = generateQuizQuestion('syn', 3, 0);
      const t = textOf(q.prompt);
      expect(t).not.toContain('iute');
      expect(t).not.toContain('frig');
      expect(t).not.toContain('bucuros');
      expect(t).not.toContain('copil');
    }
  });

  it('cal: nivelul 3 nu mai aduce întrebări de nivel începător', () => {
    for (let i = 0; i < 25; i++) {
      const q = generateQuizQuestion('cal', 3, 0);
      const t = textOf(q.prompt);
      expect(t).not.toContain('Câte zile are');
      expect(t).not.toContain('Câte luni are');
    }
  });

  it('dice: la avansat apare întrebarea cu diferența max−min', () => {
    let sawDiff = false;
    for (let i = 0; i < 60 && !sawDiff; i++) {
      const q = generateQuizQuestion('dice', 3, 0);
      if (textOf(q.prompt).includes('diferența')) sawDiff = true;
    }
    expect(sawDiff).toBe(true);
  });

  it('mx: la niveluri grele numerele au aceeași lungime (comparație reală)', () => {
    for (const lv of [2, 3]) {
      for (let i = 0; i < 25; i++) {
        const q = generateQuizQuestion('mx', lv, 0);
        const opts = q.options as number[];
        expect(opts).toHaveLength(lv === 3 ? 8 : 6);
        expect(new Set(opts.map((x) => String(x).length)).size).toBe(1);
      }
    }
  });

  it('clock: la avansat apar minute nenule, nu doar multipli de 5', () => {
    let sawOdd = false;
    for (let i = 0; i < 60 && !sawOdd; i++) {
      const q = generateQuizQuestion('clock', 3, 0);
      const correct = (q.options as string[])[q.correctIdx];
      const m = correct.match(/:(\d\d)$/);
      if (m && Number(m[1]) % 5 !== 0) sawOdd = true;
    }
    expect(sawOdd).toBe(true);
  });

  it('seq: la avansat apar șiruri cu pași crescători (diferență de ordinul 2)', () => {
    // frunzele JSX sunt span-uri separate — numerele trebuie citite bucată cu bucată
    const leaves: string[] = [];
    const walk = (n: unknown): void => {
      if (n === null || n === undefined || typeof n === 'boolean') return;
      if (typeof n === 'string' || typeof n === 'number') {
        leaves.push(String(n));
        return;
      }
      if (Array.isArray(n)) {
        n.forEach(walk);
        return;
      }
      walk((n as { props?: { children?: unknown } }).props?.children);
    };
    let sawSecondOrder = false;
    for (let i = 0; i < 80 && !sawSecondOrder; i++) {
      walk(generateQuizQuestion('seq', 3, 0).prompt);
      const nums = leaves
        .splice(0, leaves.length)
        .map((t) => Number(t))
        .filter((x) => Number.isFinite(x) && String(x).trim() !== '');
      if (nums.length < 4) continue;
      const [a, b, c, d] = nums.slice(0, 4);
      const d1 = b - a;
      const d2 = c - b;
      const d3 = d - c;
      // diferențe de ordinul 2 egale și nenule ⇒ pașii cresc constant (nu aritmetic, nu geometric)
      if (d2 - d1 === d3 - d2 && d2 - d1 > 0) sawSecondOrder = true;
    }
    expect(sawSecondOrder).toBe(true);
  });
});
