// P63 — paritatea traducerilor RO/RU. Rulare: node audit-ui/p63-paritate/paritate.mjs
// Scrie raport.json și raport.md lângă acest script.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const outDir = path.dirname(fileURLToPath(import.meta.url));
const tsrc = fs.readFileSync(path.join(root, 'src/lib/translations.ts'), 'utf8');
const unq = (s) => s.replace(/\\'/g, "'").replace(/\\n/g, '\n').replace(/\\\\/g, '\\');

// 1) dicționarul RU: 'RO': 'RU'
const RU = new Map();
const pairRe = /'((?:[^'\\\n]|\\.)*)'\s*:\s*'((?:[^'\\\n]|\\.)*)'/g;
const ruStart = tsrc.indexOf('export const RU');
for (const m of tsrc.slice(ruStart).matchAll(pairRe)) RU.set(unq(m[1]), unq(m[2]));

// 2) apeluri statice tr('…') din sursă (fără teste)
const used = new Map(); // text -> [fișiere]
function walk(d) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, e.name);
    if (e.isDirectory()) { if (!['__tests__', 'design-gallery', 'app'].includes(e.name) || e.name === 'app') walk(p); continue; }
    if (!/\.(tsx?|jsx?)$/.test(e.name) || /\.test\./.test(e.name) || e.name === 'i18n.tsx') continue;
    const src = fs.readFileSync(p, 'utf8');
    for (const m of src.matchAll(/\btr\(\s*'((?:[^'\\\n]|\\.)*)'\s*\)/g)) {
      const k = unq(m[1]);
      if (!used.has(k)) used.set(k, []);
      used.get(k).push(path.relative(root, p));
    }
  }
}
walk(path.join(root, 'src'));

// 3) chei folosite fără traducere RU
const missingRU = [...used.keys()].filter((k) => !RU.has(k));

// 4) variabile {x} care nu coincid între RO și RU
const vars = (s) => new Set([...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]));
const varMismatch = [];
for (const [ro, ru] of RU) {
  const a = vars(ro), b = vars(ru);
  const miss = [...a].filter((x) => !b.has(x));
  const extra = [...b].filter((x) => !a.has(x));
  if (miss.length || extra.length) varMismatch.push({ ro, ru, lipsesteInRU: miss, inPlusInRU: extra });
}

// 4b) text direct în JSX (RO, cu majusculă sau diacritice) care nu trece prin tr()
const jsxDirect = [];
function walkJsx(d) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, e.name);
    if (e.isDirectory()) { if (e.name !== '__tests__' && e.name !== 'design-gallery') walkJsx(p); continue; }
    if (!/\.tsx$/.test(e.name) || /\.test\./.test(e.name)) continue;
    const src = fs.readFileSync(p, 'utf8');
    for (const m of src.matchAll(/>\s*([A-ZĂÂÎȘȚ][^<>{}\n]{3,})\s*</g)) {
      const t = m[1].trim();
      if (/[a-zăâîșțA-Z]/.test(t)) jsxDirect.push({ text: t, fisier: path.relative(root, p) });
    }
  }
}
walkJsx(path.join(root, 'src'));

// 5) chei RU care nu mai sunt folosite (posibil orfane)
const orphan = [...RU.keys()].filter((k) => !used.has(k));

const report = {
  chei_ru: RU.size,
  apeluri_tr_statice_distincte: used.size,
  lipsa_traducere_ru: missingRU.map((k) => ({ text: k, fisiere: used.get(k) })),
  variabile_nepotrivite: varMismatch,
  chei_ru_neapelate_static: orphan.length,
  jsx_direct_posibil: jsxDirect,
};
fs.writeFileSync(path.join(outDir, 'raport.json'), JSON.stringify(report, null, 2));
const md = [
  '# P63 — raport automat de paritate RO/RU', '',
  `- Chei în dicționarul RU: **${report.chei_ru}**`,
  `- Șiruri distincte în apeluri statice \`tr('…')\`: **${report.apeluri_tr_statice_distincte}**`,
  `- Șiruri fără traducere RU: **${missingRU.length}**`,
  `- Variabile \`{x}\` nepotrivite între RO și RU: **${varMismatch.length}**`,
  `- Chei RU fără apel static (majoritatea sunt chei dinamice, de ex. tr(g.n), nu orfane): **${orphan.length}**`,
  `- Text RO posibil direct în JSX (fără tr()): **${jsxDirect.length}**`, '',
  '## Șiruri fără traducere RU', '',
  ...missingRU.map((k) => `- \`${k}\` — ${used.get(k).join(', ')}`), '',
  '## Variabile nepotrivite', '',
  ...varMismatch.map((v) => `- \`${v.ro}\` ↔ \`${v.ru}\`: lipsește în RU ${JSON.stringify(v.lipsesteInRU)}, în plus în RU ${JSON.stringify(v.inPlusInRU)}`), '',
  '## Text posibil direct în JSX (fără tr())', '',
  ...jsxDirect.map((j) => `- \`${j.text}\` — ${j.fisier}`), '',
  '> Șirurile scrise direct în JSX (fără `tr()`) nu sunt extrase de acest script; vezi raportul P63 pentru limită.',
].join('\n');
fs.writeFileSync(path.join(outDir, 'raport.md'), md + '\n');
console.log(JSON.stringify({ chei_ru: report.chei_ru, statice: report.apeluri_tr_statice_distincte, lipsa_ru: missingRU.length, variabile: varMismatch.length, orfane: orphan.length, jsx_direct: jsxDirect.length }));
