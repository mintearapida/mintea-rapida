export type GroupId = 'free' | 'online' | 'num' | 'let' | 'mem' | 'att' | 'spec';

export interface GameDef {
  id: string;
  e: string;
  n: string;
  d: string;
  grp: GroupId;
  color: string;
  lip: string;
}

export interface GroupDef {
  id: Exclude<GroupId, 'free'>;
  e: string;
  n: string;
  desc: string;
  color: string;
  lip: string;
}

export interface LevelDef {
  n: string;
  e: string;
  m: number;
  sub: string;
  color: string;
  lip: string;
}

export const CARD_PALETTE: Array<[string, string]> = [
  ['#ffa8cc', '#e173a1'],
  ['#ffc882', '#e09a45'],
  ['#ffe470', '#dfb930'],
  ['#83eba6', '#46bc70'],
  ['#7ee3d4', '#40b3a2'],
  ['#94c8ff', '#5796de'],
  ['#c9beff', '#9282dc'],
  ['#ffa4a4', '#dc6c6c'],
  ['#d8ee7f', '#a2bd3f'],
  ['#82e0fa', '#46afd1'],
  ['#fcb0d8', '#d778ac'],
  ['#fdbe7d', '#da8f44'],
  ['#9cf2c6', '#56c28c'],
  ['#b2e2fd', '#6eb0dc'],
];

const RAW_GAMES: Array<{ id: string; e: string; n: string; d: string; grp: GroupId }> = [
  { id: 'calc', e: '➕', n: 'Calcul rapid', d: 'Rezolvă cât mai multe în 30 s', grp: 'free' },
  { id: 'flash', e: '⚡', n: 'Suma fulger', d: 'Numerele apar și dispar. Adună în minte!', grp: 'free' },
  { id: 'read', e: '👀', n: 'Citire rapidă', d: 'Citește cuvântul într-o clipă', grp: 'free' },
  { id: 'pairs', e: '🃏', n: 'Perechi', d: 'Găsește toate perechile', grp: 'free' },
  { id: 'color', e: '🎨', n: 'Culorile', d: 'Alege culoarea literelor, nu cuvântul', grp: 'att' },
  { id: 'digits', e: '🔢', n: 'Ține minte cifrele', d: 'Repetă șirul de cifre', grp: 'num' },
  { id: 'react', e: '🎈', n: 'Prinde-l!', d: 'Atinge cât mai repede ce apare', grp: 'att' },
  { id: 'odd', e: '🔍', n: 'Găsește intrusul', d: 'Care e diferit de ceilalți?', grp: 'att' },
  { id: 'order', e: '🏁', n: 'În ordine!', d: 'Atinge numerele în ordine crescătoare', grp: 'num' },
  { id: 'cmp', e: '⚖️', n: 'Mai mare sau mai mic', d: 'Compară două calcule', grp: 'num' },
  { id: 'simon', e: '🎵', n: 'Culori în ordine', d: 'Repetă ordinea luminilor', grp: 'mem' },
  { id: 'count', e: '🍎', n: 'Câte sunt?', d: 'Numără obiectele dintr-o privire', grp: 'num' },
  { id: 'blank', e: '❓', n: 'Numărul lipsă', d: 'Completează calculul', grp: 'num' },
  { id: 'green', e: '🟢', n: 'Doar verde!', d: 'Atinge doar cercul verde', grp: 'att' },
  { id: 'seq', e: '📈', n: 'Șirul continuă', d: 'Care număr urmează?', grp: 'num' },
  { id: 'even', e: '🔁', n: 'Par sau impar', d: 'Par, impar sau multiplu', grp: 'num' },
  { id: 'tbl', e: '✖️', n: 'Tabla înmulțirii', d: 'Răspunde cât mai repede', grp: 'num' },
  { id: 'tf', e: '✅', n: 'Adevărat sau fals', d: 'Este calculul corect?', grp: 'num' },
  { id: 'mx', e: '🏔️', n: 'Cel mai mare număr', d: 'Găsește numărul cerut', grp: 'num' },
  { id: 'miss', e: '🔤', n: 'Litera lipsă', d: 'Completează cuvântul', grp: 'let' },
  { id: 'typo', e: '📝', n: 'Scris corect', d: 'Care cuvânt e fără greșeală?', grp: 'let' },
  { id: 'vow', e: '🅰️', n: 'Vocale și consoane', d: 'Vocală sau consoană?', grp: 'let' },
  { id: 'abc', e: '🔠', n: 'Ordine alfabetică', d: 'Atinge literele de la A la Z', grp: 'let' },
  { id: 'recall', e: '📋', n: 'Ce cuvânt a fost?', d: 'Memorează lista de cuvinte', grp: 'mem' },
  { id: 'size', e: '⭕', n: 'Cel mai mare cerc', d: 'Atinge cercul cel mai mare', grp: 'att' },
  { id: 'dice', e: '🎲', n: 'Zaruri', d: 'Adună punctele de pe zaruri', grp: 'spec' },
  { id: 'logic', e: '🧐', n: 'Care nu se potrivește?', d: 'Găsește intrusul din grup', grp: 'spec' },
  { id: 'est', e: '🔭', n: 'Estimare', d: 'Rotunjește și alege repede', grp: 'num' },
  { id: 'rev', e: '🔙', n: 'Cifre pe dos', d: 'Scrie cifrele în ordine inversă', grp: 'num' },
  { id: 'anag', e: '🔀', n: 'Cuvinte amestecate', d: 'Pune literele la loc', grp: 'let' },
  { id: 'pic', e: '🖼️', n: 'Ce e în imagine?', d: 'Alege cuvântul potrivit', grp: 'let' },
  { id: 'syl', e: '🧱', n: 'Silabe', d: 'Pune silabele în ordine', grp: 'let' },
  { id: 'lcount', e: '🔡', n: 'Numără literele', d: 'Câte litere sunt în cuvânt?', grp: 'let' },
  { id: 'back', e: '↩️', n: 'Cuvântul pe dos', d: 'Citește de la coadă la cap', grp: 'let' },
  { id: 'where', e: '📍', n: 'Unde era?', d: 'Ține minte locul obiectelor', grp: 'mem' },
  { id: 'pat', e: '🔲', n: 'Modelul', d: 'Repetă modelul din pătrățele', grp: 'mem' },
  { id: 'nback', e: '🔂', n: 'La fel ca înainte?', d: 'Ține minte litera de dinainte', grp: 'mem' },
  { id: 'gone', e: '🕵️', n: 'Ce lipsește?', d: 'Care obiect a dispărut?', grp: 'mem' },
  { id: 'hunt', e: '🔎', n: 'Vânătoare de litere', d: 'Găsește toate literele cerute', grp: 'att' },
  { id: 'clock', e: '🕒', n: 'Citește ceasul', d: 'Cât arată ceasul?', grp: 'spec' },
  { id: 'chess', e: '♟️', n: 'Șah', d: 'Tutorial, robot, joc online', grp: 'online' },
  { id: 'dame', e: '🔴', n: 'Dame', d: 'Tutorial, robot, joc online', grp: 'online' },
  { id: 'duel', e: '⚔️', n: 'Duelul minții', d: 'Calcule rapide, față în față', grp: 'online' },
];

export const GAMES: GameDef[] = RAW_GAMES.map((g, i) => ({
  ...g,
  color: CARD_PALETTE[i % CARD_PALETTE.length][0],
  lip: CARD_PALETTE[i % CARD_PALETTE.length][1],
}));

export const GAME_MAP: Record<string, GameDef> = Object.fromEntries(GAMES.map((g) => [g.id, g]));

export const GROUPS: GroupDef[] = [
  { id: 'online', e: '🌐', n: 'Jocuri online', desc: 'Șah, Dame & Duel live', color: '#94c8ff', lip: '#5796de' },
  { id: 'num', e: '🔢', n: 'Jocuri cu cifre', desc: 'Matematică și logică', color: '#ffe470', lip: '#dfb930' },
  { id: 'let', e: '🔤', n: 'Jocuri cu litere', desc: 'Cuvinte, silabe, vocale', color: '#83eba6', lip: '#46bc70' },
  { id: 'mem', e: '🧠', n: 'Jocuri de memorie', desc: 'Modele, culori, liste', color: '#c9beff', lip: '#9282dc' },
  { id: 'att', e: '🎯', n: 'Atenție și reflexe', desc: 'Viteză și concentrare', color: '#ffa8cc', lip: '#e173a1' },
  { id: 'spec', e: '✨', n: 'Jocuri deosebite', desc: 'Ceas, zaruri, intrus', color: '#82e0fa', lip: '#46afd1' },
];

export const FREE_IDS = ['calc', 'flash', 'read', 'pairs'] as const;
export const isFreeGame = (id: string) => (FREE_IDS as readonly string[]).includes(id);

export const LV: LevelDef[] = [
  { n: 'Ușor', e: '🟢', m: 1, sub: 'Încălzire · ×1 pct', color: '#83eba6', lip: '#46bc70' },
  { n: 'Mediu', e: '🟡', m: 1.5, sub: 'Echilibrat · ×1,5 pct', color: '#ffe470', lip: '#dfb930' },
  { n: 'Greu', e: '🟠', m: 2, sub: 'Provocare · ×2 pct', color: '#ffc882', lip: '#e09a45' },
  { n: 'Avansat', e: '🔴', m: 3, sub: 'Campion · ×3 pct', color: '#ffa4a4', lip: '#dc6c6c' },
];

export const WORDS = [
  'soare', 'mașină', 'pisică', 'fereastră', 'prietenie', 'calculator', 'bibliotecă', 'curcubeu',
  'ciocolată', 'telefon', 'grădină', 'aventură', 'pădure', 'minge', 'castel', 'zmeu',
  'planetă', 'înghețată', 'școală', 'vacanță', 'dinozaur', 'călătorie', 'floare', 'pește',
  'carte', 'lună', 'mare', 'casă', 'copac', 'rață',
];

export const PIC: Array<[string, string]> = [
  ['🐱', 'pisică'], ['🐶', 'câine'], ['🏠', 'casă'], ['☀️', 'soare'], ['🌳', 'copac'],
  ['🚗', 'mașină'], ['🍎', 'măr'], ['🌙', 'lună'], ['📖', 'carte'], ['⚽', 'minge'],
  ['🐟', 'pește'], ['🌸', 'floare'], ['✈️', 'avion'], ['🚲', 'bicicletă'], ['🐴', 'cal'],
  ['🐄', 'vacă'], ['🍌', 'banană'], ['🍞', 'pâine'], ['⭐', 'stea'], ['🔑', 'cheie'],
  ['🎈', 'balon'], ['🦋', 'fluture'],
];

export const SYL: string[][][] = [
  [
    ['soa', 're'], ['floa', 're'], ['car', 'te'], ['min', 'ge'],
    ['cas', 'tel'], ['școa', 'lă'], ['co', 'pac'],
  ],
  [
    ['pi', 'si', 'că'], ['ma', 'și', 'nă'], ['te', 'le', 'fon'], ['gră', 'di', 'nă'],
    ['pla', 'ne', 'tă'], ['va', 'can', 'ță'], ['pă', 'du', 're'], ['cur', 'cu', 'beu'],
  ],
  [
    ['cio', 'co', 'la', 'tă'], ['a', 'ven', 'tu', 'ră'], ['în', 'ghe', 'ța', 'tă'],
    ['cal', 'cu', 'la', 'tor'], ['bi', 'blio', 'te', 'că'],
  ],
];

export const SB_URL = 'https://hqqdijquzafodbvxxlbl.supabase.co';
export const SB_KEY =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImhxcWRpanF1emFmb2Ridnh4bGJsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTYzOTE4OTYsImV4cCI6MjExMTk2Nzg5Nn0.Zhwd-1OY7S7_4dX5GPjUNJHtwdgsjYk1bzIuzBsozI8';
export const MAIL_DOMAIN = '@mintea.example';
export const LOCKMSG = 'Acest joc e doar pentru conturi. Conectează-te.';

export const WA_ACCESS_URL =
  'https://wa.me/37367385931?text=' +
  encodeURIComponent('Bună! Vreau acces la toate jocurile din Mintea Rapidă.');

export const WA_REPORT_URL =
  'https://wa.me/37367385931?text=' +
  encodeURIComponent(
    'Bună! Am găsit o problemă în Mintea Rapidă.\nJoc și nivel: \nCe s-a întâmplat: \nTelefon și browser: '
  );

export const rnd = (a: number, b: number) => a + Math.floor(Math.random() * (b - a + 1));

export function shuf<T>(arr: T[]): T[] {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export const sl = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

export function nums(correct: number): [number[], number] {
  const s = new Set<number>([correct]);
  let guard = 0;
  while (s.size < 4 && guard++ < 80) {
    const spread = guard > 30 ? 12 : 6;
    const x = correct + rnd(-spread, spread);
    if (x >= 0) s.add(x);
  }
  let fallback = 0;
  while (s.size < 4) {
    s.add(fallback++);
  }
  const a = shuf([...s]);
  return [a, a.indexOf(correct)];
}

export function sim(word: string, k = 1): string {
  const letters = [...word];
  if (letters.length <= 2) return word + 'a';
  const pool = 'aeioulnrstmcdpbfgv';
  let guard = 0;
  let result = word;
  while (result === word && guard++ < 30) {
    const a = letters.slice();
    const inner = Array.from({ length: a.length - 2 }, (_, idx) => idx + 1);
    const chosen = shuf(inner).slice(0, Math.min(k, inner.length));
    for (const idx of chosen) {
      let c = a[idx];
      let g2 = 0;
      while (c === a[idx] && g2++ < 20) {
        c = pool[rnd(0, pool.length - 1)];
      }
      a[idx] = c;
    }
    result = a.join('');
  }
  return result;
}
