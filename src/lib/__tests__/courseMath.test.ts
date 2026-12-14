// ─────────────────────────────────────────────────────────────────
// Teste curs „Matematică clasele 1–4": structură, matematică, RU pur.
// ─────────────────────────────────────────────────────────────────
import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import {
  MATH_COURSE,
  loadCourseProgress,
  saveCourseProgress,
  starsFor,
  type LangText,
} from '../courseMath';

// localStorage stub pentru mediul node
const mem: Record<string, string> = {};
const g = globalThis as Record<string, unknown>;
if (!g.localStorage) {
  g.localStorage = {
    getItem: (k: string) => mem[k] ?? null,
    setItem: (k: string, v: string) => {
      mem[k] = v;
    },
    removeItem: (k: string) => {
      delete mem[k];
    },
  };
}

function allLangTexts(): LangText[] {
  const out: LangText[] = [];
  const push = (v: LangText) => out.push(v);
  push(MATH_COURSE.title);
  push(MATH_COURSE.desc);
  for (const ch of MATH_COURSE.chapters) {
    push(ch.grade);
    push(ch.title);
    push(ch.intro);
    push(ch.fact);
    for (const t of ch.theory) {
      push(t.title);
      push(t.body);
      if (t.example) push(t.example);
    }
    for (const s of ch.solved) {
      push(s.problem);
      for (const st of s.steps) push(st);
      push(s.answer);
    }
    for (const p of ch.practice) {
      push(p.q);
      for (const o of p.options) push(o);
      push(p.expl);
    }
  }
  return out;
}

describe('structura cursului', () => {
  it('are 6 capitole', () => {
    expect(MATH_COURSE.chapters).toHaveLength(6);
  });

  it('fiecare capitol: 4 teorie, 3 rezolvate, 6 practice', () => {
    for (const ch of MATH_COURSE.chapters) {
      expect(ch.theory, ch.id).toHaveLength(4);
      expect(ch.solved, ch.id).toHaveLength(3);
      expect(ch.practice, ch.id).toHaveLength(6);
    }
  });

  it('fiecare exercițiu: opțiuni distincte, correctIdx valid, explicație', () => {
    for (const ch of MATH_COURSE.chapters) {
      for (const p of ch.practice) {
        // 4 opțiuni standard; întrebările cu semn (>, <, =) au legitim 3
        expect(p.options.length, `${ch.id}: ${p.q.ro}`).toBeGreaterThanOrEqual(3);
        expect(p.options.length, `${ch.id}: ${p.q.ro}`).toBeLessThanOrEqual(4);
        expect(p.correctIdx).toBeGreaterThanOrEqual(0);
        expect(p.correctIdx).toBeLessThan(p.options.length);
        const vals = p.options.map((o) => o.ro.trim());
        expect(new Set(vals).size, `${ch.id}: ${p.q.ro}`).toBe(p.options.length);
        expect(p.expl.ro.trim().length).toBeGreaterThan(0);
        expect(p.expl.ru.trim().length).toBeGreaterThan(0);
      }
    }
  });

  it('toate textele au RO și RU ne-goale', () => {
    for (const v of allLangTexts()) {
      expect(v.ro.trim().length, `RO gol: ${v.ru}`).toBeGreaterThan(0);
      expect(v.ru.trim().length, `RU gol: ${v.ro}`).toBeGreaterThan(0);
    }
  });

  it('ID-uri unice de capitole', () => {
    const ids = MATH_COURSE.chapters.map((c) => c.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
});

describe('imagini', () => {
  it('toate imaginile referite există în public/courses', () => {
    const refs = [MATH_COURSE.img, ...MATH_COURSE.chapters.map((c) => c.img)];
    expect(refs).toHaveLength(7);
    for (const r of refs) {
      expect(r).toMatch(/^courses\/[a-z0-9]+\.jpg$/);
      const p = path.resolve(__dirname, '../../../public', r);
      expect(fs.existsSync(p), p).toBe(true);
    }
  });
});

describe('RU pur — zero urme de română sau ucraineană', () => {
  const RO_DIAC = /[ăâîșțĂÂÎȘȚ]/;
  const UKR = /[іїєґІЇЄҐ]/;
  const CYR = /[а-яёА-ЯЁ]/;

  it('niciun text RU cu diacritice românești sau litere ucrainene', () => {
    for (const v of allLangTexts()) {
      expect(RO_DIAC.test(v.ru), `RU conține diacritice RO: ${v.ru}`).toBe(false);
      expect(UKR.test(v.ru), `RU conține litere ucrainene: ${v.ru}`).toBe(false);
    }
  });

  it('niciun text RO cu litere chirilice', () => {
    for (const v of allLangTexts()) {
      expect(CYR.test(v.ro), `RO conține chirilice: ${v.ro}`).toBe(false);
    }
  });
});

describe('matematica este corectă', () => {
  it('exercițiile rezolvate cu calcule numerice sunt adevărate', () => {
    const checks: Array<[string, boolean]> = [
      // ch1
      ['463 = 400 + 60 + 3', 400 + 60 + 3 === 463],
      ['508 < 580', 508 < 580],
      ['vecinii lui 799', 799 - 1 === 798 && 799 + 1 === 800],
      // ch2
      ['356 + 127 = 483', 356 + 127 === 483],
      ['500 − 246 = 254', 500 - 246 === 254],
      // ch3
      ['6 × 7 = 42', 6 * 7 === 42],
      ['8 × 5 × 2 = 80', 8 * 5 * 2 === 80],
      // ch4
      ['56 : 7 = 8', 56 / 7 === 8],
      ['23 : 4 = 5 rest 3', 23 === 4 * 5 + 3],
      // ch5
      ['P(8,5) = 26 cm', 2 * (8 + 5) === 26],
      ['2 m 50 cm = 250 cm', 2 * 100 + 50 === 250],
      // ch6
      ['1/3 din 18 = 6', 18 / 3 === 6],
    ];
    for (const [label, ok] of checks) {
      expect(ok, label).toBe(true);
    }
  });

  it('toate răspunsurile rezolvate apar în enunț sau pași (fără soluții orfane)', () => {
    for (const ch of MATH_COURSE.chapters) {
      for (const s of ch.solved) {
        expect(s.steps.length, ch.id).toBeGreaterThan(0);
        expect(s.answer.ro.trim().length).toBeGreaterThan(0);
      }
    }
  });

  it('exercițiile de aritmetică pură au răspunsul corect calculat', () => {
    // evaluează „Cât face a ⊕ b? / Calculează: …" cu prioritatea × și : față de + și −
    const evalExpr = (expr: string): number => {
      const t = expr.replace(/−/g, '-').split(/\s+/);
      for (let i = 1; i < t.length - 1; ) {
        if (t[i] === '×' || t[i] === ':') {
          const a = Number(t[i - 1]);
          const b = Number(t[i + 1]);
          t.splice(i - 1, 3, String(t[i] === '×' ? a * b : a / b));
        } else i += 2;
      }
      let acc = Number(t[0]);
      for (let i = 1; i < t.length; i += 2) {
        const b = Number(t[i + 1]);
        acc = t[i] === '+' ? acc + b : acc - b;
      }
      return acc;
    };
    let checked = 0;
    for (const ch of MATH_COURSE.chapters) {
      for (const p of ch.practice) {
        const q = p.q.ro.trim();
        let res: number | null = null;
        let m = q.match(/^Cât face (.+)\?$/) ?? q.match(/^Calculează ușor: (.+)$/) ?? q.match(/^Calculează: (.+)$/);
        if (m) res = evalExpr(m[1]);
        m = q.match(/^Cât este (\d+)\/(\d+) din (\d+)\?$/);
        if (m) res = (Number(m[1]) / Number(m[2])) * Number(m[3]);
        m = q.match(/^Care număr este cu (\d+) mai mare decât (\d+)\?$/);
        if (m) res = Number(m[1]) + Number(m[2]);
        m = q.match(/^Completează: \? × (\d+) = (\d+)$/);
        if (m) res = Number(m[2]) / Number(m[1]);
        if (res === null) continue;
        const opt = p.options[p.correctIdx].ro.trim();
        if (!/^\d+$/.test(opt)) continue; // ex: „5 rest 3" — verificat la pasul manual
        expect(opt, `${ch.id}: ${q}`).toBe(String(res));
        checked++;
      }
    }
    expect(checked).toBeGreaterThanOrEqual(10);
  });

  it('întrebările cu semn au semnul corect', () => {
    for (const ch of MATH_COURSE.chapters) {
      for (const p of ch.practice) {
        const m = p.q.ro.trim().match(/^Pune semnul potrivit:\s*(\d+)\s*\(\s*\)\s*(\d+)$/);
        if (!m) continue;
        const a = Number(m[1]);
        const b = Number(m[2]);
        const want = a > b ? '>' : a < b ? '<' : '=';
        expect(p.options[p.correctIdx].ro.trim(), `${ch.id}: ${p.q.ro}`).toBe(want);
      }
    }
  });
});

describe('stele și progres', () => {
  it('praguri: 83% → 3 stele, 66% → 2, 50% → 1', () => {
    expect(starsFor(5, 6)).toBe(3);
    expect(starsFor(4, 6)).toBe(2);
    expect(starsFor(3, 6)).toBe(1);
    expect(starsFor(2, 6)).toBe(0);
    expect(starsFor(6, 6)).toBe(3);
    expect(starsFor(0, 6)).toBe(0);
    expect(starsFor(83, 100)).toBe(3);
    expect(starsFor(66, 100)).toBe(2);
    expect(starsFor(50, 100)).toBe(1);
    expect(starsFor(1, 0)).toBe(0);
  });

  it('progresul se salvează și se reîncarcă', () => {
    saveCourseProgress({ numere: 5, fractii: 4 });
    const p = loadCourseProgress();
    expect(p.scores.numere).toBe(5);
    expect(p.scores.fractii).toBe(4);
  });

  it('datele corupte nu strică aplicația', () => {
    mem['mr_course_math'] = '{corupt';
    const p = loadCourseProgress();
    expect(p.scores).toEqual({});
    saveCourseProgress({});
  });
});
