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
  ['var(--h-f6a8bb)', 'var(--h-d9708a)'],
  ['var(--h-ffd08a)', 'var(--h-dd9a3f)'],
  ['var(--h-ffe596)', 'var(--h-d4af37)'],
  ['var(--h-97e2ac)', 'var(--h-43ac67)'],
  ['var(--h-9fe4d7)', 'var(--h-3fb0a0)'],
  ['var(--h-a3d2f7)', 'var(--h-4f96da)'],
  ['var(--h-c7bdf3)', 'var(--h-8577d0)'],
  ['var(--h-f7a3a3)', 'var(--h-d96a6a)'],
  ['var(--h-d3ea8f)', 'var(--h-9dbb3c)'],
  ['var(--h-8fe0f5)', 'var(--h-3fa9cd)'],
  ['var(--h-f7b3d2)', 'var(--h-d2649c)'],
  ['var(--h-ffc287)', 'var(--h-d98f42)'],
  ['var(--h-a9eec6)', 'var(--h-54bf8c)'],
  ['var(--h-b7e0fb)', 'var(--h-5f9fd6)'],
];

const RAW_GAMES: Array<{ id: string; e: string; n: string; d: string; grp: GroupId }> = [
  { id: 'calc', e: '➕', n: 'Calcul rapid', d: 'Rezolvă cât mai multe în 30 s — greșelile costă puncte', grp: 'free' },
  { id: 'flash', e: '⚡', n: 'Suma fulger', d: 'Numerele apar și dispar. Adună în minte!', grp: 'free' },
  { id: 'read', e: '👀', n: 'Citire rapidă', d: 'Recunoaște cuvântul văzut într-o clipă', grp: 'free' },
  { id: 'pairs', e: '🃏', n: 'Perechi', d: 'Găsește toate perechile', grp: 'free' },
  { id: 'color', e: '🎨', n: 'Culorile', d: 'Alege culoarea literelor, nu cuvântul', grp: 'att' },
  { id: 'digits', e: '🔢', n: 'Ține minte cifrele', d: 'Repetă șirul de cifre', grp: 'num' },
  { id: 'react', e: '🎈', n: 'Prinde-l!', d: 'Atinge cât mai repede ce apare', grp: 'att' },
  { id: 'odd', e: '🔍', n: 'Găsește intrusul', d: 'Intrusul printre litere', grp: 'att' },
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
  { id: 'logic', e: '🧐', n: 'Care nu se potrivește?', d: 'Intrusul printre imagini', grp: 'spec' },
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
  { id: 'sent', e: '📖', n: 'Propoziția', d: 'Completează cuvântul lipsă', grp: 'let' },
  { id: 'syn', e: '🤝', n: 'Sinonime', d: 'Care cuvânt înseamnă la fel?', grp: 'let' },
  { id: 'pattern', e: '🔷', n: 'Ce urmează?', d: 'Ghicește forma din șir', grp: 'num' },
  { id: 'money', e: '🛒', n: 'La magazin', d: 'Calculează prețul și restul', grp: 'spec' },
  { id: 'cal', e: '📅', n: 'Calendarul', d: 'Zile, luni și date', grp: 'spec' },
  { id: 'chess', e: '♟️', n: 'Șah', d: 'Tutorial, robot, joc online', grp: 'online' },
  { id: 'dame', e: '🔴', n: 'Dame', d: 'Tutorial, robot, joc online', grp: 'online' },
  { id: 'duel', e: '⚔️', n: 'Duelul minții', d: 'Calcule rapide, față în față', grp: 'online' },
  { id: 'redball', e: '⚽', n: 'Bila Roșie', d: 'Urmărește biluța roșie printre schimbări', grp: 'att' },
];

export const GAMES: GameDef[] = RAW_GAMES.map((g, i) => ({
  ...g,
  color: CARD_PALETTE[i % CARD_PALETTE.length][0],
  lip: CARD_PALETTE[i % CARD_PALETTE.length][1],
}));

export const GAME_MAP: Record<string, GameDef> = Object.fromEntries(GAMES.map((g) => [g.id, g]));

export const GROUPS: GroupDef[] = [
  { id: 'online', e: '🌐', n: 'Jocuri online', desc: 'Șah, Dame & Duel live', color: 'var(--h-a3d2f7)', lip: 'var(--h-4f96da)' },
  { id: 'num', e: '🔢', n: 'Jocuri cu cifre', desc: 'Matematică și logică', color: 'var(--h-ffe596)', lip: 'var(--h-d4af37)' },
  { id: 'let', e: '🔤', n: 'Jocuri cu litere', desc: 'Cuvinte, propoziții, sinonime', color: 'var(--h-97e2ac)', lip: 'var(--h-43ac67)' },
  { id: 'mem', e: '🧠', n: 'Jocuri de memorie', desc: 'Modele, culori, liste', color: 'var(--h-c7bdf3)', lip: 'var(--h-8577d0)' },
  { id: 'att', e: '🎯', n: 'Atenție și reflexe', desc: 'Viteză și concentrare', color: 'var(--h-f7a3a3)', lip: 'var(--h-d96a6a)' },
  { id: 'spec', e: '✨', n: 'Jocuri deosebite', desc: 'Ceas, bani, calendar, zaruri', color: 'var(--h-8fe0f5)', lip: 'var(--h-3fa9cd)' },
];

export interface TestCategoryDef {
  id: string;
  e: string;
  n: string;
  desc: string;
  color: string;
  lip: string;
  meta: string;
}

// Categorii de teste (ca la jocuri). Adaugă aici viitoarele teste.
export const TEST_CATEGORIES: TestCategoryDef[] = [
  {
    id: 'read-speed',
    e: '📖',
    n: 'Teste de viteză de citire',
    desc: 'Află cât de repede citești · 6 niveluri · 90 de texte cu întrebări',
    color: 'var(--h-8fe0f5)',
    lip: 'var(--h-3fa9cd)',
    meta: '6 niveluri',
  },
];

export const FREE_IDS = ['calc', 'flash', 'read', 'pairs'] as const;
export const isFreeGame = (id: string) => (FREE_IDS as readonly string[]).includes(id);

/**
 * Sistemul centralizat de asociere activitate ↔ ilustrație (etapa 4).
 * Un singur punct de adevăr pentru HomeView, huburi și componentele conexe.
 * Prioritate: identificatorul jocului > conceptul educativ > familia vizuală.
 * NICIODATĂ poziția în listă (recomandările sunt dinamice și se reordonează).
 *
 * Familii (indici toy): 2=carte+diplomă · 3=bare (refugiu/online) ·
 * 4=blocuri calcule · 5=fulger · 6=carte+cuvinte · 7=perechi (Perechi) ·
 * 8=abac (numere) · 9=blocuri litere · 10=plăci memorie · 11=țintă (atenție) ·
 * 12=zaruri · 13=trofeu · 14=coroană · 15=mascotă-sărbătoare · 16=plantă ·
 * 17=cutie-surpriză · 18=mascotă-încurajare · 19=puzzle (logică) · 21=ceas ·
 * 22=magazin · 23=calendar.
 * Reutilizarea e permisă doar cu justificare semantică reală (aceeași idee =
 * aceeași imagine, ex. „record" = coroană în rezultate ȘI la insignă).
 */
const ART_BY_GAME: Record<string, number> = {
  // jocuri-reper gratuite — identitate proprie
  calc: 4,
  flash: 5,
  read: 6,
  pairs: 7,
  // numere: calcule → blocuri; logică de șiruri → puzzle; numărare → obiecte
  tbl: 4,
  tf: 4,
  cmp: 4,
  pattern: 19,
  count: 24,
  est: 24,
  // cuvinte/propoziții → carte; mecanică pe litere → blocuri litere
  anag: 6,
  sent: 6,
  syn: 6,
  syl: 6,
  pic: 6,
  hunt: 9,
  // speciale: concepte proprii (nu zaruri generice)
  logic: 19,
  clock: 21,
  money: 22,
  cal: 23,
};
const ART_BY_GROUP: Record<string, number> = {
  num: 8,
  let: 9,
  mem: 10,
  att: 11,
  spec: 12,
  online: 3,
  free: 3,
};
export function artIndexForGame(id: string): number {
  const byGame = ART_BY_GAME[id];
  if (byGame !== undefined) return byGame;
  const grp = GAME_MAP[id]?.grp;
  const byGroup = grp !== undefined ? ART_BY_GROUP[grp] : undefined;
  return byGroup !== undefined ? byGroup : 3;
}
export function artIndexForGroup(grp: string): number {
  return ART_BY_GROUP[grp] ?? 3;
}

/** P22 — registrul ilustrațiilor `toyN.webp`. Indicii disponibili sunt cei cu fișier
 * în public/ (toy0–toy24, fără toy20). Verificat de testul art-stabilitate. */
export const ART_AVAILABLE: readonly number[] = Array.from({ length: 25 }, (_, n) => n).filter((n) => n !== 20);
/** Refugiu pentru jocuri/grupe necunoscute (are propria ilustrație, toy3). */
export const ART_FALLBACK_INDEX = 3;
/** true doar pentru un indice întreg care are fișier real. */
export function isArtAvailable(index: number): boolean {
  return Number.isInteger(index) && ART_AVAILABLE.includes(index);
}
/** Calea ilustrației, sau null când indexul nu are fișier (activează rezerva în UI). */
export function artSrc(index: number): string | null {
  return isArtAvailable(index) ? `/toy${index}.webp` : null;
}
/** P22 — ilustrația cardurilor din HomeView, pe ID-ul secțiunii (nu pe poziția din listă).
 * Valorile sunt cele vizuale de până acum (games→toy0, tests→toy1, cursuri→toy2). */
export const SECTION_ART_BY_ROUTE: Record<string, number> = { games: 0, tests: 1, cursuri: 2 };
export function sectionArtIndex(route: string): number {
  return SECTION_ART_BY_ROUTE[route] ?? ART_FALLBACK_INDEX;
}
/** P25 — ilustrația fiecărui test, pe ID-ul testului (nu pe titlu sau poziție), ca să rămână
 * aceeași după schimbarea limbii. Testul de citire folosește obiecte recognoscibile
 * (cărți, cronometru, lupă) fără text, cifre sau indicii. */
export const TEST_ILLUSTRATIONS: Readonly<Record<string, string>> = {
  citire: '/tests/citire-448.webp',
};

/** Momentul vizual al ecranului de rezultate (o singură ilustrație principală). */
export type ResultMoment = 'record' | 'excelent' | 'deblocare' | 'finalizat' | 'modest';
export const RESULT_MOMENT_ART: Record<ResultMoment, number> = {
  record: 14, // coroană — doar când recordul chiar s-a obținut
  excelent: 13, // trofeu
  deblocare: 17, // cutie-surpriză
  finalizat: 15, // mascotă care sărbătorește
  modest: 18, // mascotă care încurajează (niciodată expresii negative)
};
/** Prioritate la situații simultane: record > excelent > deblocare > finalizat > modest. */
export function resultMoment(s: {
  isRecord?: boolean;
  stars?: number;
  newBadges?: readonly unknown[];
}): ResultMoment {
  if (s.isRecord) return 'record';
  if ((s.stars ?? 0) >= 3) return 'excelent';
  if (s.newBadges && s.newBadges.length > 0) return 'deblocare';
  if ((s.stars ?? 0) >= 1) return 'finalizat';
  return 'modest';
}

/** Insigne-ilustrații (PR2): doar realizările importante; restul rămân Glyph. */
export const BADGE_ART: Record<string, number> = {
  marathon_30: 2, // Super elev → carte+diplomă
  record_hunter: 14, // Vânător de recorduri → coroană (ca recordul)
  combo_5: 5, // Fulger → fulger (ca Suma fulger)
  advanced_hero: 13, // Campion Avansat → trofeu
};

export const LV: LevelDef[] = [
  { n: 'Ușor', e: '🟢', m: 1, sub: 'Încălzire · ×1 pct', color: 'var(--h-83eba6)', lip: 'var(--h-46bc70)' },
  { n: 'Mediu', e: '🟡', m: 1.5, sub: 'Echilibrat · ×1,5 pct', color: 'var(--h-ffe470)', lip: 'var(--h-dfb930)' },
  { n: 'Greu', e: '🟠', m: 2, sub: 'Provocare · ×2 pct', color: 'var(--h-ffc882)', lip: 'var(--h-e09a45)' },
  { n: 'Avansat', e: '🔴', m: 3, sub: 'Campion · ×3 pct', color: 'var(--h-ffa4a4)', lip: 'var(--h-dc6c6c)' },
];

export const WORDS = [
  // existente
  'soare', 'mașină', 'pisică', 'fereastră', 'prietenie', 'calculator', 'bibliotecă', 'curcubeu',
  'ciocolată', 'telefon', 'grădină', 'aventură', 'pădure', 'minge', 'castel', 'zmeu',
  'planetă', 'înghețată', 'școală', 'vacanță', 'dinozaur', 'călătorie', 'floare', 'pește',
  'carte', 'lună', 'mare', 'casă', 'copac', 'rață',
  // scurte (≤ 6 litere)
  'munte', 'râu', 'lac', 'nor', 'vânt', 'zăpadă', 'gheață', 'frig', 'cald', 'sticlă',
  'lămâie', 'pară', 'nucă', 'miere', 'unt', 'sare', 'piper', 'supă', 'ciorbă', 'papuc',
  'șosetă', 'cămașă', 'fustă', 'rochie', 'bluză', 'haină', 'geacă', 'fes', 'mănușă', 'fular',
  'pat', 'masă', 'scaun', 'dulap', 'pernă', 'covor', 'bec', 'ușă', 'horn', 'poartă',
  'gard', 'drum', 'sat', 'țară', 'cal', 'leu', 'lup', 'urs', 'iepure', 'vulpe',
  'găină', 'porc', 'oaie', 'morcov', 'cartof', 'porumb', 'ceas', 'vișină', 'banană', 'ardei',
  // lungi (≥ 7 litere)
  'prieten', 'poveste', 'coridor', 'fântână', 'plăcintă', 'prăjitură', 'scrisoare', 'grădiniță',
  'excursie', 'jucărie', 'medalie', 'campion', 'pastilă', 'vitamină', 'mâncare', 'băutură',
  'parașută', 'explorator', 'fluture', 'bicicletă', 'portocală', 'căpșună', 'pălărie', 'umbrelă',
  'elicopter', 'rachetă', 'ciupercă', 'strugure', 'piersică', 'maimuță', 'șoarece',
  'albină', 'țestoasă', 'elefant', 'ghiozdan', 'creion', 'carnet', 'peștișor', 'cărămidă',
];

export const PIC: Array<[string, string]> = [
  // existente
  ['🐱', 'pisică'], ['🐶', 'câine'], ['🏠', 'casă'], ['☀️', 'soare'], ['🌳', 'copac'],
  ['🚗', 'mașină'], ['🍎', 'măr'], ['🌙', 'lună'], ['📖', 'carte'], ['⚽', 'minge'],
  ['🐟', 'pește'], ['🌸', 'floare'], ['✈️', 'avion'], ['🚲', 'bicicletă'], ['🐴', 'cal'],
  ['🐄', 'vacă'], ['🍌', 'banană'], ['🍞', 'pâine'], ['⭐', 'stea'], ['🔑', 'cheie'],
  ['🎈', 'balon'], ['🦋', 'fluture'], ['🎄', 'brad'], ['🎁', 'cadou'], ['❄️', 'fulg'], ['🔔', 'clopot'],
  // animale
  ['🐻', 'urs'], ['🐰', 'iepure'], ['🦁', 'leu'], ['🐯', 'tigru'], ['🦊', 'vulpe'],
  ['🐺', 'lup'], ['🦆', 'rață'], ['🐔', 'găină'], ['🐖', 'porc'], ['🐑', 'oaie'],
  ['🐘', 'elefant'], ['🐒', 'maimuță'], ['🐭', 'șoarece'], ['🐝', 'albină'], ['🐢', 'țestoasă'],
  // fructe și legume
  ['🍇', 'strugure'], ['🍑', 'piersică'], ['🍒', 'vișină'], ['🍋', 'lămâie'], ['🍊', 'portocală'],
  ['🍓', 'căpșună'], ['🥕', 'morcov'], ['🌽', 'porumb'], ['🥔', 'cartof'], ['🍄', 'ciupercă'],
  ['🫑', 'ardei'], ['🍅', 'roșie'],
  // obiecte și mâncare
  ['📱', 'telefon'], ['⌚', 'ceas'], ['💡', 'bec'], ['☂️', 'umbrelă'], ['🎩', 'pălărie'],
  ['✏️', 'creion'], ['🍫', 'ciocolată'], ['🍦', 'înghețată'], ['🧀', 'brânză'], ['🥛', 'lapte'],
  ['🍯', 'miere'], ['🍕', 'pizza'], ['📚', 'bibliotecă'], ['💻', 'calculator'],
  // locuri și natură
  ['🏰', 'castel'], ['🏫', 'școală'], ['🌈', 'curcubeu'], ['🪐', 'planetă'], ['🏔️', 'munte'],
  ['🌊', 'mare'], ['💧', 'strop'], ['⚡', 'fulger'], ['❤️', 'inimă'], ['🚌', 'autobuz'],
  ['🚢', 'vapor'], ['🚁', 'elicopter'], ['🚀', 'rachetă'], ['🦕', 'dinozaur'], ['🌪️', 'vârtej'],
];

export const SYL: string[][][] = [
  // 2 silabe
  [
    ['soa', 're'], ['floa', 're'], ['car', 'te'], ['min', 'ge'],
    ['cas', 'tel'], ['școa', 'lă'], ['co', 'pac'],
    ['mun', 'te'], ['lun', 'ă'], ['cas', 'ă'], ['mas', 'ă'], ['ghea', 'ță'],
    ['sa', 're'], ['noap', 'te'], ['frun', 'ză'], ['o', 'chi'],
    ['vul', 'pe'], ['mie', 're'], ['po', 'rumb'], ['mor', 'cov'], ['car', 'tof'],
    ['pia', 'tră'],
  ],
  // 3 silabe
  [
    ['pi', 'si', 'că'], ['ma', 'și', 'nă'], ['te', 'le', 'fon'], ['gră', 'di', 'nă'],
    ['pla', 'ne', 'tă'], ['va', 'can', 'ță'], ['pă', 'du', 're'], ['cur', 'cu', 'beu'],
    ['ză', 'pa', 'dă'], ['ca', 'me', 'ră'], ['pic', 'tu', 'ră'],
    ['na', 'tu', 'ră'], ['co', 'pi', 'lă'], ['ie', 'pu', 're'], ['vi', 'și', 'nă'],
    ['ra', 'che', 'tă'], ['șoa', 're', 'ce'], ['gă', 'i', 'nă'], ['lă', 'mâ', 'ie'],
    ['pier', 'si', 'că'], ['stru', 'gu', 're'], ['ciu', 'per', 'că'], ['um', 'bre', 'lă'],
    ['e', 'le', 'fant'], ['căp', 'șu', 'nă'], ['sal', 'ci', 'e'], ['lă', 'mâ', 'ia'],
  ],
  // 4 silabe
  [
    ['cio', 'co', 'la', 'tă'], ['a', 'ven', 'tu', 'ră'], ['în', 'ghe', 'ța', 'tă'],
    ['cal', 'cu', 'la', 'tor'], ['li', 'mo', 'na', 'dă'], ['pă', 'lă', 'ri', 'e'],
    ['bi', 'ci', 'cle', 'tă'], ['e', 'li', 'cop', 'ter'],
    ['por', 'to', 'ca', 'lă'], ['pa', 'ra', 'șu', 'tă'], ['ex', 'plo', 'ra', 'tor'],
    ['cur', 'cu', 'be', 'ie'],
  ],
  // 5 silabe (DOOM3: „ie" și „io" neaccentuate se despart — bi-bli-o, ri-e, ți-e)
  [
    ['bi', 'bli', 'o', 'te', 'că'], ['că', 'lă', 'to', 'ri', 'e'],
    ['ex', 'pe', 'di', 'ți', 'e'], ['in', 'vi', 'ta', 'ți', 'e'],
    ['lă', 'mu', 'ri', 'toa', 're'],
  ],
];

/** Propoziții cu cuvântul lipsă: [propoziție, răspuns, greșeli, dificultate 0-2] */
export const SENT: Array<[string, string, string[], number]> = [
  ['Am cumpărat un ___.', 'creion', ['munte', 'nor', 'vânt'], 0],
  ['Am cumpărat o ___.', 'pâine', ['stâncă', 'fântână', 'grădină'], 0],
  ['Pisica stă pe ___.', 'masă', ['cer', 'vânt', 'foc'], 0],
  ['Bea apă din ___.', 'pahar', ['munte', 'cer', 'acoperiș'], 0],
  ['Păsările ___ pe cer.', 'zboară', ['înoată', 'aleargă', 'dorm'], 0],
  ['Peștii ___ în apă.', 'înoată', ['zboară', 'cântă', 'gătesc'], 0],
  ['Albina face ___.', 'miere', ['lapte', 'pâine', 'foc'], 0],
  ['Vaca bea ___.', 'apă', ['miere', 'foc', 'piatră'], 0],
  ['În clasă sunt ___.', 'bănci', ['munți', 'valuri', 'nori'], 0],
  ['Oul vine de la ___.', 'găină', ['cal', 'pește', 'câine'], 0],
  ['Renul trage ___.', 'sania', ['barca', 'mașina', 'bicicleta'], 0],
  ['Fratele meu învață la ___.', 'școală', ['magazin', 'gară', 'stadion'], 1],
  ['Doctorul lucrează la ___.', 'spital', ['magazin', 'bucătărie', 'stadion'], 1],
  ['Scriem în ___.', 'caiet', ['pahar', 'mătură', 'cort'], 1],
  ['Mergem la culcare ___.', 'seara', ['la prânz', 'la școală', 'în apă'], 1],
  ['Îmi place să mănânc ___.', 'înghețată', ['frunze', 'pietre', 'creioane'], 1],
  ['Bunica face o ___.', 'plăcintă', ['fereastră', 'ușă', 'munte'], 1],
  ['În grădină cresc ___.', 'flori', ['pești', 'mașini', 'trenuri'], 1],
  ['Câinele e cel mai bun ___ al omului.', 'prieten', ['dușman', 'vecin', 'frate'], 1],
  ['Apa mării e ___.', 'sărată', ['dulce', 'verde', 'uscată'], 2],
  ['Frunzele cad toamna din ___.', 'copaci', ['flori', 'mașini', 'nori'], 2],
  ['Înainte de miercuri e ___.', 'marți', ['joi', 'vineri', 'luni'], 3],
  ['Ziua de naștere o sărbătorim o dată pe ___.', 'an', ['zi', 'lună', 'săptămână'], 2],
  ['Cartea are multe ___.', 'pagini', ['copaci', 'roți', 'dinți'], 1],
  ['Bicicleta are două ___.', 'roți', ['aripi', 'cozi', 'urechi'], 1],
  ['Ca să nu ne udăm pe ploaie luăm ___.', 'umbrelă', ['minge', 'televizor', 'farfurie'], 2],
  ['Elevul ridică mâna la ___.', 'școală', ['somn', 'plajă', 'baie'], 2],
  // ── nivel avansat (3): inferențe, capcane, cunoștințe ──
  ['Toamna, copacii își pierd ___.', 'frunzele', ['ramurile', 'rădăcinile', 'scoarța'], 3],
  ['Creionul este folosit pentru a ___.', 'scrie', ['șterge', 'tăia', 'lipi'], 3],
  ['Ploaia vine din ___.', 'nori', ['râu', 'pământ', 'copac'], 3],
  ['După-amiaza vine după ___.', 'prânz', ['dimineață', 'seară', 'miezul nopții'], 3],
  ['Al doilea anotimp al anului este ___.', 'vara', ['primăvara', 'toamna', 'iarna'], 3],
  ['Pentru a tăia hârtia folosim ___.', 'foarfeca', ['lipiciul', 'rigla', 'penarul'], 3],
  ['Un sfert de oră are ___.', 'cincisprezece minute', ['zece minute', 'douăzeci de minute', 'o jumătate de oră'], 3],
  ['Luna februarie are, de obicei, ___.', 'douăzeci și opt de zile', ['treizeci de zile', 'douăzeci și nouă de zile', 'treizeci și una de zile'], 3],
];

/** Perechi de sinonime: [cuvânt, sinonim, greșeli, dificultate 0-2] */
export const SYN: Array<[string, string, string[], number]> = [
  ['iute', 'rapid', ['rece', 'greu', 'trist'], 0],
  ['bucuros', 'fericit', ['flămând', 'obosit', 'speriat'], 0],
  ['frumos', 'drăguț', ['urât', 'trist', 'bolnav'], 0],
  ['mare', 'uriaș', ['mic', 'scund', 'subțire'], 0],
  ['greu', 'dificil', ['ușor', 'simplu', 'cald'], 0],
  ['ușor', 'simplu', ['greu', 'complicat', 'înalt'], 0],
  ['frig', 'rece', ['cald', 'mare', 'verde'], 0],
  ['cald', 'călduros', ['rece', 'ud', 'tare'], 0],
  ['copil', 'puști', ['bătrân', 'muncitor', 'șofer'], 0],
  ['casă', 'locuință', ['mașină', 'drum', 'grădină'], 0],
  ['a alerga', 'a fugi', ['a merge', 'a dormi', 'a sta'], 0],
  ['a privi', 'a vedea', ['a auzi', 'a mânca', 'a dormi'], 0],
  ['prieten', 'amic', ['dușman', 'rival', 'străin'], 1],
  ['vesel', 'voios', ['trist', 'mânios', 'obosit'], 1],
  ['isteț', 'deștept', ['uituc', 'lent', 'visător'], 1],
  ['curajos', 'viteaz', ['fricos', 'laș', 'timid'], 1],
  ['întuneric', 'beznă', ['lumină', 'soare', 'zi'], 1],
  ['zgomot', 'gălăgie', ['liniște', 'tăcere', 'pace'], 1],
  ['început', 'start', ['sfârșit', 'final', 'pauză'], 1],
  ['sfârșit', 'final', ['început', 'mijloc', 'start'], 1],
  ['liniște', 'pace', ['zgomot', 'ceartă', 'vuiet'], 1],
  ['doctor', 'medic', ['profesor', 'brutar', 'zidar'], 1],
  ['învățător', 'dascăl', ['elev', 'medic', 'inginer'], 1],
  ['vacanță', 'concediu', ['muncă', 'școală', 'examen'], 1],
  ['curat', 'imaculat', ['murdar', 'plin', 'prăfuit'], 2],
  ['vechi', 'antic', ['nou', 'modern', 'proaspăt'], 2],
  ['bogat', 'avut', ['sărac', 'trist', 'bolnav'], 2],
  ['furtună', 'vijelie', ['soare', 'ceață', 'lapoviță'], 2],
  // ── nivel avansat (3): sinonime mai puțin obișnuite ──
  ['a zăbovi', 'a întârzia', ['a grăbi', 'a pleca', 'a sosi'], 3],
  ['a îngădui', 'a permite', ['a interzice', 'a pedepsi', 'a uita'], 3],
  ['a iscodi', 'a cerceta', ['a ignora', 'a ascunde', 'a rupe'], 3],
  ['a dezmierda', 'a alinta', ['a certa', 'a lovi', 'a striga'], 3],
  ['a tărăgăna', 'a amâna', ['a termina', 'a începe', 'a grăbi'], 3],
  ['cumplit', 'groaznic', ['frumos', 'liniștit', 'vesel'], 3],
  ['a ocroti', 'a proteja', ['a răni', 'a alunga', 'a speria'], 3],
  ['șiret', 'viclean', ['cinstit', 'naiv', 'lent'], 3],
  ['a nădăjdui', 'a spera', ['a deznădăjdui', 'a se teme', 'a uita'], 3],
];

export const SB_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? '';
export const SB_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? '';
export const MAIL_DOMAIN = '@mintea.example';
export const LOCKMSG =
  'Acest joc e doar pentru conturi. Conectează-te, joacă un joc gratuit sau cere contul de la un adult.';
export const READING_LOCKMSG =
  'Testul de viteză de citire e doar pentru conturi. Conectează-te sau cere contul de la un adult.';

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

/** Detectează text în alfabet chirilic (pentru conținut RU). */
export const isCyr = (s: string): boolean => /[\u0400-\u04FF]/.test(s);

/** Alfabete pentru jocuri pe litere. RU: fără Ё/Ъ/Ь — sortarea alfabetică rămâne corectă. */
export const ALPHA_RO = 'ABCDEFGHIJLMNOPRSTUVZ';
export const ALPHA_RU = 'АБВГДЕЖЗИЙКЛМНОПРСТУФХЦЧШЩЫЭЮЯ';
export const SIMILAR_GROUPS_RO = ['OQCG', 'EFLT', 'MNWH', 'PRBD', 'IJLT', 'UVWY'];
export const SIMILAR_GROUPS_RU = ['БВДЗ', 'ПТНМ', 'ИЙЫЦ', 'ШЩЖЧ', 'ЕЁЭА', 'СОГЛ'];
export const VOWELS_RU = 'аеёиоуыэюя';
export const CONS_RU = 'бвгджзйклмнпрстфхцчшщ';

export function sim(word: string, k = 1): string {
  const cyr = /[\u0400-\u04FF]/.test(word);
  const letters = [...word];
  if (letters.length <= 2) return word + (cyr ? 'а' : 'a');
  const pool = cyr ? 'аеёиоуыэюялнрсткмвпдгзб' : 'aeioulnrstmcdpbfgv';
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
