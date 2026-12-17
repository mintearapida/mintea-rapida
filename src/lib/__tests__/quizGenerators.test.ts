import { describe, expect, it } from 'vitest';
import { generateQuizQuestion, misspell } from '../quizGenerators';
import { SYL, WORDS, PIC, SENT, SYN } from '../constants';
import { RU } from '../translations';
import { WORDS_RU } from '../contentRu';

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
        if (txt.includes('mai mic')) sawSmall = true;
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
      expect(t).not.toContain('Câte zile are o săptămână');
      expect(t).not.toContain('Câte luni are');
    }
  });

  it('even: nivelul 1 aduce și „multiplu de 3", nu doar par/impar ca nivelul 0', () => {
    const seen = new Set<string>();
    for (let i = 0; i < 60; i++) {
      const q = generateQuizQuestion('even', 1, 0);
      const t = textOf(q.prompt);
      expect(t).not.toContain('exact la 7'); // L1 nu sare la divizorii grei de la L3
      expect(t).not.toContain('exact la 9');
      expect(t).not.toContain('exact la 11');
      seen.add(t.includes('Par sau impar') ? 'par' : 'mult');
    }
    expect(seen.has('par')).toBe(true);
    expect(seen.has('mult')).toBe(true);
    // nivelul 0 rămâne pur par/impar (doar numere mai mici)
    for (let i = 0; i < 30; i++) {
      expect(textOf(generateQuizQuestion('even', 0, 0).prompt)).toContain('Par sau impar');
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

describe('limbă română — băncile de cuvinte (reguli DOOM3)', () => {
  const VOWELS = 'aăâîioue';
  const ONSETS = ['bl', 'br', 'cl', 'cr', 'dr', 'fl', 'fr', 'gl', 'gr', 'pl', 'pr', 'tr', 'ch', 'gh'];

  it('SYL: silabele recompun cuvântul și fiecare conține o vocală', () => {
    for (const entry of SYL.flat()) {
      const word = entry.join('');
      if (!/^[a-zăâîșț]+$/.test(word)) throw new Error(`cuvânt invalid: "${word}"`);
      for (const s of entry) {
        if (!s) throw new Error(`silabă goală în "${word}"`);
        if (![...s].some((c) => VOWELS.includes(c))) throw new Error(`silabă fără vocală: "${s}" (${word})`);
      }
    }
  });

  it('SYL: orice silabă neinițială are un atac valid (prinde „mor-cov", „pi-a-tră")', () => {
    for (const entry of SYL.flat()) {
      const word = entry.join('-');
      for (let i = 1; i < entry.length; i++) {
        const s = entry[i];
        const ok =
          VOWELS.includes(s[0]) ||
          ONSETS.includes(s.slice(0, 2)) ||
          (!VOWELS.includes(s[0]) && VOWELS.includes(s[1] ?? ''));
        if (!ok) throw new Error(`atac invalid: silaba "${s}" în ${word}`);
      }
    }
  });

  it('SYL: despărțiri corecte verificate DOOM3 (regresie)', () => {
    const all = new Map(SYL.flat().map((e) => [e.join(''), e.join('-')]));
    const expected: Record<string, string> = {
      morcov: 'mor-cov', piatră: 'pia-tră', pălărie: 'pă-lă-ri-e',
      bibliotecă: 'bi-bli-o-te-că', călătorie: 'că-lă-to-ri-e',
      expediție: 'ex-pe-di-ți-e', invitație: 'in-vi-ta-ți-e',
      salcie: 'sal-ci-e', lămâie: 'lă-mâ-ie', găină: 'gă-i-nă',
      curcubeu: 'cur-cu-beu', lămâia: 'lă-mâ-ia', curcubeie: 'cur-cu-be-ie',
    };
    for (const [word, split] of Object.entries(expected)) {
      expect(`${word}=${all.get(word) ?? 'LIPSĂ'}`).toBe(`${word}=${split}`);
    }
  });

  it('SENT: șabloane cu ordine firească și variante valide', () => {
    for (const [t, a, wrongs] of SENT) {
      expect(t).toMatch(/^[A-ZĂÂÎȘȚ].*[.?!]$/);
      expect(t).toContain('___');
      expect(t.startsWith('___')).toBe(false);
      expect(wrongs).toHaveLength(3);
      expect(wrongs).not.toContain(a);
    }
  });

  it('SYN: perechi și distractori valizi', () => {
    for (const [a, s, wrongs] of SYN) {
      expect(a).not.toBe(s);
      expect(wrongs).toHaveLength(3);
      expect(wrongs).not.toContain(s);
    }
  });

  it('nicio formă veche cu sedilă (Ş ş Ţ ţ) în bănci', () => {
    const blob = JSON.stringify({ SYL, WORDS, PIC, SENT, SYN });
    for (const c of ['\u015E', '\u015F', '\u0162', '\u0163']) {
      expect(blob.includes(c)).toBe(false);
    }
  });
});

describe('generateQuizQuestion — verificări suplimentare (2026-12-15)', () => {
  const ALL_IDS = [
    'calc', 'cmp', 'blank', 'color', 'est', 'pic', 'lcount', 'back', 'clock',
    'seq', 'even', 'tbl', 'tf', 'mx', 'miss', 'typo', 'vow', 'dice', 'logic',
    'sent', 'syn', 'pattern', 'money', 'cal',
  ];

  it('fuzz: fără NaN/undefined în prompt sau opțiuni; opțiuni unice (toate jocurile)', () => {
    for (const id of ALL_IDS) {
      for (const lv of LEVELS) {
        for (let i = 0; i < 20; i++) {
          const q = generateQuizQuestion(id, lv, 12);
          const promptText = textOf(q.prompt);
          expect(promptText).not.toMatch(/NaN|undefined|Infinity/);
          const texts = q.options.map((o) => textOf(o));
          for (const t of texts) {
            expect(t.trim().length).toBeGreaterThan(0);
            expect(t).not.toMatch(/NaN|undefined|Infinity/);
          }
          expect(new Set(texts).size).toBe(texts.length);
          expect(q.correctIdx).toBeGreaterThanOrEqual(0);
          expect(q.correctIdx).toBeLessThan(q.options.length);
        }
      }
    }
  });

  it('even: opțiunile sunt chei de traducere (nu text brut în RU)', () => {
    for (const lv of LEVELS) {
      for (let i = 0; i < 15; i++) {
        const q = generateQuizQuestion('even', lv, 0);
        for (const o of q.options as string[]) {
          expect(Object.keys(RU)).toContain(o);
        }
      }
    }
  });

  it('miss: litera lipsă e mereu în INTERIORUL cuvântului (nici la capete)', () => {
    for (const lv of LEVELS) {
      for (let i = 0; i < 30; i++) {
        const q = generateQuizQuestion('miss', lv, 0);
        const txt = textOf(q.prompt);
        const wordPart = txt.slice(txt.indexOf(':') + 1);
        expect(wordPart).toMatch(/\S\s*_\s*\S/);
      }
    }
  });
});

describe('WORDS — paritate RO ↔ RU (2026-12-15)', () => {
  it('WORDS_RU: exact ca RO — 129 cuvinte unice, aceleași găleate de lungime', () => {
    expect(WORDS_RU.length).toBe(WORDS.length);
    expect(new Set(WORDS_RU).size).toBe(WORDS_RU.length);
    expect(new Set(WORDS).size).toBe(WORDS.length);
    const buckets = (ws: string[]) => [
      ws.filter((w) => w.length <= 6).length,
      ws.filter((w) => w.length >= 7).length,
      ws.filter((w) => w.length >= 8).length,
    ];
    expect(buckets(WORDS_RU)).toEqual(buckets(WORDS));
    // RU: zero litere latine
    expect(/[a-zA-Z]/.test(WORDS_RU.join(''))).toBe(false);
  });
});
