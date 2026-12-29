// P46 — simulare pentru echilibrarea nivelurilor (jocul „Calcul rapid”, jocul gratuit).
// NU modifică nimic din joc: generează 4 000 de întrebări pe nivel și scor și scrie
// un rezumat în audit-ui/p46-echilibrare/simulare.json. Model de timp: presupunere
// explicită (vezi RAPORT-P46.md), nu date reale de jucători.
import { describe, expect, it } from 'vitest';
import { writeFileSync, mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { generateQuizQuestion } from '../quizGenerators';

const N = 4000;
const SCORES = [0, 30, 60];

/** Promptul e un element React: props.children = [expresia, " = ?"]. */
function exprOf(prompt: unknown): string {
  const el = prompt as { props?: { children?: unknown } };
  const ch = el?.props?.children;
  if (Array.isArray(ch)) return String(ch[0]);
  return typeof prompt === 'string' ? prompt : String(ch ?? '');
}

describe('P46 — simulare „Calcul rapid” pe niveluri', () => {
  it('produce rezumat per nivel și scor (fără a schimba jocul)', () => {
    const report: Record<string, unknown> = { joc: 'calc', n: N, scoruri: SCORES, niveluri: {} as Record<string, unknown> };
    const levels: Record<string, unknown> = {};
    for (let lv = 0; lv < 4; lv++) {
      const perScore: Record<string, unknown> = {};
      for (const score of SCORES) {
        let sumOptions = 0;
        let sumAnswerDigits = 0;
        let subtractions = 0;
        let twoOps = 0;
        let maxOperand = 0;
        let sumOperand = 0;
        for (let i = 0; i < N; i++) {
          const q = generateQuizQuestion('calc', lv, score);
          const text = exprOf(q.prompt);
          sumOptions += q.options.length;
          const ans = Number(q.options[q.correctIdx]);
          sumAnswerDigits += String(Math.abs(ans)).length;
          if (text.includes('−')) subtractions++;
          const ops = (text.match(/[+−×]/g) || []).length;
          if (ops >= 2) twoOps++;
          const nums = (text.match(/\d+/g) || []).map(Number);
          const top = Math.max(0, ...nums);
          maxOperand = Math.max(maxOperand, top);
          sumOperand += top;
        }
        perScore[String(score)] = {
          optiuni_medii: +(sumOptions / N).toFixed(2),
          cifre_raspuns_medii: +(sumAnswerDigits / N).toFixed(2),
          procent_scadere: +((100 * subtractions) / N).toFixed(1),
          procent_cu_doua_operatii_sau_mai_mult: +((100 * twoOps) / N).toFixed(1),
          operand_max_observat: maxOperand,
          operand_mediu_maxim: +(sumOperand / N).toFixed(1),
        };
      }
      const ex = generateQuizQuestion('calc', lv, 30);
      perScore.exemplu = `${exprOf(ex.prompt)} = ?  → răspuns ${ex.options[ex.correctIdx]} (variante: ${ex.options.join(', ')})`;
      levels[`nivel_${lv}`] = perScore;
    }
    report.niveluri = levels;
    const dir = resolve(process.cwd(), 'audit-ui/p46-echilibrare');
    mkdirSync(dir, { recursive: true });
    writeFileSync(resolve(dir, 'simulare.json'), JSON.stringify(report, null, 2));
    expect(Object.keys(levels)).toHaveLength(4);
  }, 120_000);
});
