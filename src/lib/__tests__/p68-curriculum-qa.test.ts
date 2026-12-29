import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { MATH_COURSE } from '../courseMathContent';
import { generateQuizQuestion } from '../quizGenerators';

/**
 * P68 — Calitatea întrebărilor (Curriculum QA).
 * Verifică:
 *  1) cursul de matematică: opțiuni distincte, indice corect valid, opțiuni numerice echivalente,
 *     enunțuri „a + b = ?” cu răspuns imposibil (opțiunea corectă ≠ rezultatul), enunțuri duplicate;
 *  2) generatoarele quiz: pentru fiecare joc, eșantion de 400 de întrebări (niveluri 0–2):
 *     opțiuni distincte, indice corect valid, valori numerice duble.
 * Scrie raportul în audit-ui/p68-curriculum/raport.json (setul și identificatorul fiecărei probleme).
 */

type Issue = { set: string; id: string; tip: string; detaliu: string };
const issues: Issue[] = [];
const stats = { exercitiiCurs: 0, esantioaneGeneratoare: 0, jocuri: 0, enunturiAritmeticeVerificate: 0 };
const add = (set: string, id: string, tip: string, detaliu: string) => issues.push({ set, id, tip, detaliu });

const numeric = (s: string): number | null => {
  const clean = s.replace(/\s/g, '').replace(',', '.');
  if (/^-?\d+(\.\d+)?$/.test(clean)) return Number(clean);
  // fracții: 2/6 și 1/3 sunt valori egale
  const f = clean.match(/^(-?\d+)\/(\d+)$/);
  if (f && Number(f[2]) !== 0) return Number(f[1]) / Number(f[2]);
  return null;
};

const OPS: Record<string, (a: number, b: number) => number> = {
  '+': (a, b) => a + b, '-': (a, b) => a - b, '−': (a, b) => a - b,
  '×': (a, b) => a * b, 'x': (a, b) => a * b, '*': (a, b) => a * b,
  ':': (a, b) => a / b, '÷': (a, b) => a / b,
};

/**
 * Rezolvă doar enunțurile aritmetice simple; întoarce { valoare, forma } sau null.
 * Forme: „Cât face A op B?”, „A op B = ?”, „? op B = C”, „Cât este F din N?” (fracție 1/2 din 24).
 */
function solve(q: string): { valoare: number; forma: string } | null {
  let m = q.match(/Cât (?:face|este) (-?\d+)\s*([+−\-×x*:÷])\s*(-?\d+)\s*\?/);
  if (m) return { valoare: OPS[m[2]](Number(m[1]), Number(m[3])), forma: 'cât face' };
  m = q.match(/(-?\d+)\s*([+−\-×x*:÷])\s*(-?\d+)\s*=\s*\?/);
  if (m) return { valoare: OPS[m[2]](Number(m[1]), Number(m[3])), forma: 'a op b = ?' };
  // „300 + ? + 6 = 306” are două operații: nu le rezolvăm aici (ar da fals pozitiv).
  const multiOp = /\d\s*[+−\-×x*:÷]\s*\?\s*[+−\-×x*:÷]/.test(q);
  m = multiOp ? null : q.match(/\?\s*([+−\-×x*:÷])\s*(\d+)\s*=\s*(\d+)/);
  if (m) {
    const b = Number(m[2]), c = Number(m[3]);
    const inv: Record<string, number> = {
      '+': c - b, '-': c + b, '−': c + b, '×': b === 0 ? NaN : c / b, 'x': b === 0 ? NaN : c / b,
      '*': b === 0 ? NaN : c / b, ':': c * b, '÷': c * b,
    };
    const v = inv[m[1]];
    return Number.isFinite(v) ? { valoare: v, forma: '? op b = c' } : null;
  }
  m = q.match(/Cât este (\d+)\/(\d+) din (\d+)\s*\?/);
  if (m) return { valoare: (Number(m[1]) / Number(m[2])) * Number(m[3]), forma: 'fracție din număr' };
  return null;
}

describe('P68 — cursul de matematică', () => {
  it('fiecare exercițiu are opțiuni distincte, indice valid și răspuns posibil', () => {
    const seenQ = new Map<string, string>();
    for (const ch of MATH_COURSE.chapters) {
      ch.practice.forEach((ex, i) => {
        stats.exercitiiCurs++;
        const id = `${ch.id}#${i}`;
        const set = `curs:${ch.id}`;
        const ro = ex.options.map((o) => o.ro.trim());
        if (ex.correctIdx < 0 || ex.correctIdx >= ro.length) add(set, id, 'indice invalid', String(ex.correctIdx));
        if (new Set(ro).size !== ro.length) add(set, id, 'opțiuni duplicate', JSON.stringify(ro));
        // „3 rest 1” — pentru împărțire comparăm câtul.
        const restRe = /^(\d+) rest (\d+)$/;
        const quot = (o: string) => { const r = o.match(restRe); return r ? Number(r[1]) : numeric(o); };
        // opțiunile cu rest sunt distincte prin rest (verificat mai jos); aici comparăm doar numerele simple
        const nums = ro.filter((o) => !restRe.test(o)).map(quot).filter((n): n is number => n !== null);
        if (new Set(nums).size !== nums.length) add(set, id, 'opțiuni numerice echivalente', JSON.stringify(ro));
        const sol = solve(ex.q.ro);
        if (sol !== null) stats.enunturiAritmeticeVerificate++;
        if (sol !== null && ex.correctIdx >= 0 && ex.correctIdx < ro.length) {
          const correct = quot(ro[ex.correctIdx]);
          if (correct === null) add(set, id, 'răspuns corect nenumeric', ro[ex.correctIdx]);
          else if (restRe.test(ro[ex.correctIdx])) {
            // împărțire cu rest: A = câtul·D + restul, iar restul < D
            const d = ex.q.ro.match(/(\d+)\s*[:÷]\s*(\d+)/);
            const r = Number(ro[ex.correctIdx].match(restRe)![2]);
            if (d) {
              const a = Number(d[1]), dv = Number(d[2]);
              if (Math.floor(a / dv) * dv + r !== a || r >= dv) add(set, id, 'soluție imposibilă', `${ex.q.ro} → ${Math.floor(a / dv)} rest ${a % dv}, marcat ${ro[ex.correctIdx]}`);
            } else if (Math.floor(sol.valoare) !== correct) add(set, id, 'soluție imposibilă', `${ex.q.ro} → cât ${Math.floor(sol.valoare)}, marcat ${ro[ex.correctIdx]}`);
          } else if (Math.abs(correct - sol.valoare) > 1e-9) add(set, id, 'soluție imposibilă', `${ex.q.ro} → ${sol.valoare}, marcat ${correct}`);
        }
        const key = ex.q.ro.trim();
        if (seenQ.has(key)) add(set, id, 'enunț duplicat', `identic cu ${seenQ.get(key)}`);
        else seenQ.set(key, id);
      });
    }
    expect(issues.filter((x) => x.tip === 'indice invalid' || x.tip === 'soluție imposibilă')).toEqual([]);
  });
});

describe('P68 — generatoarele de întrebări', () => {
  const ids = ['calc', 'cmp', 'blank', 'color', 'est', 'pic', 'lcount', 'back', 'clock', 'seq', 'even', 'tbl', 'tf', 'mx', 'miss', 'typo', 'vow', 'dice', 'sent', 'syn', 'pattern', 'money', 'cal', 'logic'];
  const textOf = (node: unknown): string => {
    if (node === null || node === undefined || typeof node === 'boolean') return '';
    if (typeof node === 'string' || typeof node === 'number') return String(node);
    if (Array.isArray(node)) return node.map(textOf).join('');
    const el = node as { props?: { children?: unknown } };
    return el.props ? textOf(el.props.children) : '';
  };
  it('opțiunile sunt distincte și indicele corect e valid (400 eșantioane / joc)', () => {
    stats.jocuri = ids.length;
    for (const id of ids) {
      const seen = new Set<string>();
      for (let lv = 0; lv < 3; lv++) {
        for (let k = 0; k < 400 / 3; k++) {
          const q = generateQuizQuestion(id, lv, k * 3);
          stats.esantioaneGeneratoare++;
          const opts = q.options.map((o) => textOf(o).trim());
          const sig = `${textOf(q.prompt).trim()}|${opts.join('|')}`;
          if (seen.has(sig)) continue;
          seen.add(sig);
          if (q.correctIdx < 0 || q.correctIdx >= opts.length) add(`joc:${id}`, `lv${lv}`, 'indice invalid', String(q.correctIdx));
          if (new Set(opts).size !== opts.length) add(`joc:${id}`, `lv${lv}`, 'opțiuni duplicate', JSON.stringify(opts));
          const nums = opts.map(numeric).filter((n): n is number => n !== null);
          if (new Set(nums).size !== nums.length) add(`joc:${id}`, `lv${lv}`, 'opțiuni numerice echivalente', JSON.stringify(opts));
        }
      }
    }
    const grave = issues.filter((x) => x.tip === 'indice invalid');
    expect(grave).toEqual([]);
  });

  it('scrie raportul', () => {
    const out = path.resolve(__dirname, '../../../audit-ui/p68-curriculum/raport.json');
    fs.writeFileSync(out, JSON.stringify({ total: issues.length, verificat: stats, probleme: issues }, null, 2));
    expect(true).toBe(true);
  });
});
