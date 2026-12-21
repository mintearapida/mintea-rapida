// Tabel de mapping 49 jocuri → artă (din sursa de adevăr constants.ts)
import { readFileSync } from 'fs';
const src = readFileSync('src/lib/constants.ts', 'utf8');
// parse GAME_IDS groups + ART_BY_GAME + artIndexForGame logic manually via import would need ts-node; parse statically:
const groups = {};
for (const m of src.matchAll(/export const (FREE|ATTENTION|NUMBERS|MEMORY|LETTERS|SPECIAL|ONLINE)_IDS = \[([^\]]+)\]/g)) {
  groups[m[1]] = [...m[2].matchAll(/'([^']+)'/g)].map((x) => x[1]);
}
const artByGame = {};
for (const m of src.matchAll(/(\w+):\s*(\d+),/g)) artByGame[m[1]] = Number(m[2]);
// fallback + defaults:
const fallback = Number((src.match(/const ART_FALLBACK = (\d+)/) || [])[1] || 3);
const defaultByGroup = {};
for (const m of src.matchAll(/(\w+):\s*(\d+),\s*(?:\/\/.*)?$/gm)) defaultByGroup[m[1]] = Number(m[2]);
const GAME_GROUP = {
  free4: 'FREE', att7: 'ATTENTION', num13: 'NUMBERS', mem6: 'MEMORY', let11: 'LETTERS', spec5: 'SPECIAL', online3: 'ONLINE',
};
const GROUP_ART_DEFAULT = { FREE: 3, ATTENTION: 11, NUMBERS: 8, MEMORY: 10, LETTERS: 9, SPECIAL: 12, ONLINE: 3 };
const rows = [];
const counts = {};
for (const [gk, ids] of Object.entries(groups)) {
  for (const id of ids) {
    const art = artByGame[id] ?? GROUP_ART_DEFAULT[gk] ?? fallback;
    rows.push([id, gk, art]);
    counts[art] = (counts[art] || 0) + 1;
  }
}
rows.sort((a, b) => a[2] - b[2] || a[0].localeCompare(b[0]));
console.log(rows.map((r) => `${r[0]}\t${r[1]}\ttoy${r[2]}`).join('\n'));
console.log('TOTAL', rows.length, 'distribuție:', JSON.stringify(counts));
