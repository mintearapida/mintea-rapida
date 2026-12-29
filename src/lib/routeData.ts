import { GAMES, GAME_MAP, LV, isFreeGame } from './constants';
import { RU } from './translations';
import type { GameDef } from './constants';

// ===== Rutare cu URL-uri proprii pentru fiecare joc =====
// O singură sursă de adevăr: slug-urile SEO, maparea stare↔cale și meta pentru
// fiecare pagină. Folosită de aplicație (useApp) și de scripts/prerender.mjs
// (care citește acest fișier cu regex la build — testele verifică sincronizarea).

/** id joc → slug SEO (fără diacritice, prietenos cu URL-ul și cu Google). */
export const GAME_SLUGS: Record<string, string> = {
  calc: 'calcul-rapid',
  flash: 'suma-fulger',
  read: 'citire-rapida',
  pairs: 'perechi',
  color: 'culorile',
  digits: 'tine-minte-cifrele',
  react: 'prinde-l',
  odd: 'gaseste-intrusul',
  order: 'in-ordine',
  cmp: 'mai-mare-sau-mai-mic',
  simon: 'culori-in-ordine',
  count: 'cate-sunt',
  blank: 'numarul-lipsa',
  green: 'doar-verde',
  seq: 'sirul-continua',
  even: 'par-sau-impar',
  tbl: 'tabla-inmultirii',
  tf: 'adevarat-sau-fals',
  mx: 'cel-mai-mare-numar',
  miss: 'litera-lipsa',
  typo: 'scris-corect',
  vow: 'vocale-si-consoane',
  abc: 'ordine-alfabetica',
  recall: 'ce-cuvant-a-fost',
  size: 'cel-mai-mare-cerc',
  dice: 'zaruri',
  logic: 'care-nu-se-potriveste',
  est: 'estimare',
  rev: 'cifre-pe-dos',
  anag: 'cuvinte-amestecate',
  pic: 'ce-e-in-imagine',
  syl: 'silabe',
  lcount: 'numara-literele',
  back: 'cuvantul-pe-dos',
  where: 'unde-era',
  pat: 'modelul',
  nback: 'la-fel-ca-inainte',
  gone: 'ce-lipseste',
  hunt: 'vanatoare-de-litere',
  clock: 'citeste-ceasul',
  sent: 'propozitia',
  syn: 'sinonime',
  pattern: 'ce-urmeaza',
  money: 'la-magazin',
  cal: 'calendarul',
  chess: 'sah',
  dame: 'dame',
  duel: 'duelul-mintii',
  redball: 'bila-rosie',
};

/** slug → id joc (inversul lui GAME_SLUGS). */
export const SLUG_TO_GAME: Record<string, string> = Object.fromEntries(
  Object.entries(GAME_SLUGS).map(([id, slug]) => [slug, id]),
);

/** Vizualizări „speciale" care au calea lor fixă. */
export const SPECIAL_ROUTES: Record<string, string> = {
  challenge: 'provocarea-zilei',
  readtest: 'test-citire',
};

export const SECTION_PATHS = {
  home: '/',
  games: '/jocuri',
  tests: '/teste',
  cursuri: '/cursuri',
  lb: '/clasament',
  prog: '/progres',
  login: '/cont',
  parent: '/parinte',
  parentcode: '/parinte/cod',
  terms: '/termeni',
  privacy: '/confidentialitate',
  report: '/raporteaza',
} as const;

export const GROUP_IDS = ['online', 'num', 'let', 'mem', 'att', 'spec'] as const;

export const SITE_NAME = 'Mintea Rapidă';
export const SITE_URL = 'https://mintea-rapida.vercel.app';
export const OG_IMAGE = { url: '/og-mintea-1200x630.jpg', width: 1200, height: 630, alt: `${SITE_NAME} — universul jocurilor logice` };

/** Rădăcina site-ului ('' pe domeniu propriu, '/mintea-rapida' pe GitHub Pages). */
export function siteBase(): string {
  if (typeof location === 'undefined') return ''; // node (teste, prerender)
  const seg = location.pathname.split('/').filter(Boolean)[0];
  return seg === 'mintea-rapida' ? '/mintea-rapida' : '';
}

/** Calea completă (cu baza) pentru o cale de aplicație ('/adunare'). */
export function fullPath(appPath: string): string {
  return (siteBase() + appPath) || '/';
}

export interface RouteState {
  view: string;
  gameId?: string;
  level?: number;
  lbGame?: string;
  groupId?: string;
}

const slugOf = (id: string) => GAME_SLUGS[id] ?? id;

/** Starea aplicației → cale (null = nu atingem URL-ul, ex. 'loading'). */
export function pathForState(s: RouteState): string | null {
  const v = s.view;
  if (v === 'loading') return null;
  if (v === 'home') return SECTION_PATHS.home;
  if (v === 'games') return SECTION_PATHS.games;
  if (v === 'tests') return SECTION_PATHS.tests;
  if (v === 'cursuri') return SECTION_PATHS.cursuri;
  if (v === 'prog') return SECTION_PATHS.prog;
  if (v === 'login') return SECTION_PATHS.login;
  if (v === 'parent') return SECTION_PATHS.parent;
  if (v === 'parentcode') return SECTION_PATHS.parentcode;
  if (v === 'terms') return SECTION_PATHS.terms;
  if (v === 'privacy') return SECTION_PATHS.privacy;
  if (v === 'report') return SECTION_PATHS.report;
  if (v === 'challenge') return '/' + SPECIAL_ROUTES.challenge;
  if (v === 'readtest') return '/' + SPECIAL_ROUTES.readtest;
  if (v === 'grp') return SECTION_PATHS.games + '/' + (s.groupId ?? 'num');
  if (v === 'lb') return SECTION_PATHS.lb + (s.lbGame ? '/' + slugOf(s.lbGame) : '');
  if (v === 'chess') return '/sah';
  if (v === 'dame') return '/dame';
  if (v === 'duel') return '/duelul-mintii';
  if (v === 'pick') {
    return s.gameId ? '/' + slugOf(s.gameId) : SECTION_PATHS.games;
  }
  if (v === 'res') {
    // Rezultatul rămâne pe calea nivelului jucat (reîmprospătare = reluarea lui).
    if (!s.gameId) return SECTION_PATHS.games;
    return '/' + slugOf(s.gameId) + '/' + ((s.level ?? 0) + 1);
  }
  if (v === 'game') {
    if (!s.gameId) return SECTION_PATHS.games;
    return '/' + slugOf(s.gameId) + '/' + ((s.level ?? 0) + 1);
  }
  return null;
}

/** Cale → starea de boot (null = necunoscută → acasă). */
export function parsePath(pathname: string): RouteState | null {
  let p = pathname;
  const base = siteBase();
  if (base && p.startsWith(base)) p = p.slice(base.length);
  p = p.replace(/\/+$/, '') || '/';
  const seg = p.split('/').filter(Boolean);
  if (seg.length === 0) return { view: 'home' };

  // Secțiuni fixe
  const s0 = seg[0];
  if (s0 === 'jocuri') {
    if (seg.length === 1) return { view: 'games' };
    if ((GROUP_IDS as readonly string[]).includes(seg[1])) return { view: 'grp', groupId: seg[1] };
    return { view: 'games' };
  }
  if (s0 === 'teste') return { view: 'tests' };
  if (s0 === 'cursuri') return { view: 'cursuri' };
  if (s0 === 'progres') return { view: 'prog' };
  if (s0 === 'cont') return { view: 'login' };
  if (s0 === 'parinte') {
    if (seg.length > 1 && seg[1] === 'cod') return { view: 'parentcode' };
    return { view: 'parent' };
  }
  if (s0 === 'termeni') return { view: 'terms' };
  if (s0 === 'confidentialitate') return { view: 'privacy' };
  if (s0 === 'raporteaza') return { view: 'report' };
  if (s0 === 'clasament') {
    if (seg.length === 1) return { view: 'lb' };
    const id = SLUG_TO_GAME[seg[1]];
    return id ? { view: 'lb', lbGame: id } : { view: 'lb' };
  }
  if (s0 === SPECIAL_ROUTES.challenge) return { view: 'challenge' };
  if (s0 === SPECIAL_ROUTES.readtest) return { view: 'readtest' };

  // Jocuri: /{slug} sau /{slug}/{nivel}
  const id = SLUG_TO_GAME[s0];
  if (!id) return null;
  if (id === 'chess') return { view: 'chess', gameId: id };
  if (id === 'dame') return { view: 'dame', gameId: id };
  if (id === 'duel') return { view: 'duel', gameId: id };
  const lvRaw = /^\d+$/.test(seg[1]) ? Number(seg[1]) : NaN;
  if (Number.isFinite(lvRaw) && lvRaw >= 1 && lvRaw <= LV.length) {
    const level = lvRaw - 1;
    // Doar jocurile libere pornesc direct în joc la boot (fără cont);
    // restul ajung la alegerea nivelului, unde se aplică deblocarea.
    if (isFreeGame(id)) return { view: 'game', gameId: id, level };
    return { view: 'pick', gameId: id, level };
  }
  return { view: 'pick', gameId: id };
}

/**
 * P79 — adrese canonice: doar rutele care există. Segmente în plus, niveluri inexistente
 * sau secțiuni necunoscute dau 404 (nu „soft 404” cu 200).
 */
export function isCanonicalPath(pathname: string): boolean {
  let p = pathname;
  const base = siteBase();
  if (base && p.startsWith(base)) p = p.slice(base.length);
  p = p.replace(/\/+$/, '') || '/';
  const seg = p.split('/').filter(Boolean);
  if (seg.length === 0) return true;
  if (seg.length > 2) return false;
  const s0 = seg[0];
  const one = seg.length === 1;
  if (s0 === 'jocuri') return one || (seg.length === 2 && (GROUP_IDS as readonly string[]).includes(seg[1]));
  if (s0 === 'parinte') return one || (seg.length === 2 && seg[1] === 'cod');
  if (s0 === 'clasament') return one || (seg.length === 2 && !!SLUG_TO_GAME[seg[1]]);
  if (['teste', 'cursuri', 'progres', 'cont', 'termeni', 'confidentialitate', 'raporteaza'].includes(s0)) return one;
  if (s0 === SPECIAL_ROUTES.challenge || s0 === SPECIAL_ROUTES.readtest) return one;
  const id = SLUG_TO_GAME[s0];
  if (!id) return false;
  if (one) return true;
  if (id === 'chess' || id === 'dame' || id === 'duel') return false;
  return /^\d+$/.test(seg[1]) && Number(seg[1]) >= 1 && Number(seg[1]) <= LV.length;
}

// P79 — pagini private sau cu date ale copilului: nu se indexează.
const NOINDEX_VIEWS = new Set(['prog', 'login', 'parent', 'parentcode', 'lb', 'report']);

export interface PageMeta {
  title: string;
  description: string;
}

const DESC_SUFFIX = ' Joacă pe telefon sau calculator. Alege nivelul și depășește-ți recordul!';

/** Meta (titlu + descriere) pentru o cale — pentru document.title, OG și prerender. */
export function metaFor(pathname: string): PageMeta {
  let p = pathname;
  const base = siteBase();
  if (base && p.startsWith(base)) p = p.slice(base.length);
  p = p.replace(/\/+$/, '') || '/';
  const seg = p.split('/').filter(Boolean);

  const gameMeta = (g: GameDef, level?: number): PageMeta => ({
    title:
      level !== undefined
        ? `${g.n} — nivelul ${level + 1} | ${SITE_NAME}`
        : `${g.n} — joc online pentru copii | ${SITE_NAME}`,
    description: `${g.d.replace(/[.!?]$/, '')}.${DESC_SUFFIX}`,
  });

  if (seg.length === 0) {
    return {
      title: `${SITE_NAME} – jocuri educative pentru copii`,
      description:
        'Jocuri educative pentru copii: matematică, memorie, atenție, citire și logică. Învață jucându-te, gratuit, pe telefon sau calculator.',
    };
  }
  const s0 = seg[0];
  const fixed: Record<string, PageMeta> = {
    jocuri: { title: `Jocuri de logică, memorie și atenție | ${SITE_NAME}`, description: 'Jocuri de matematică, citire, memorie și atenție. Încearcă primele patru jocuri fără cont.' },
    teste: { title: `Teste rapide pentru copii | ${SITE_NAME}`, description: 'Află câte cuvinte citești pe minut și cât de bine înțelegi textul.' },
    cursuri: { title: `Cursuri pentru copii — lecții și exerciții | ${SITE_NAME}`, description: 'Lecții și exerciții captivante pentru copii: matematică pas cu pas.' },
    clasament: { title: `Clasament | ${SITE_NAME}`, description: 'Cei mai rapizi jucători. Urcă în clasament și câștigă insigne!' },
    progres: { title: `Progresul tău | ${SITE_NAME}`, description: 'Niveluri, stele și insigne — urmărește-ți evoluția!' },
    cont: { title: `Intră în cont | ${SITE_NAME}`, description: 'Conectează-te cu datele primite pentru a accesa toate jocurile.' },
    parinte: { title: `Zona părintelui | ${SITE_NAME}`, description: 'Raport pentru părinți: activitatea și progresul copilului, doar vizualizare.' },
    termeni: { title: `Termeni și condiții | ${SITE_NAME}`, description: 'Termenii și condițiile de utilizare ale platformei Mintea Rapidă.' },
    confidentialitate: { title: `Confidențialitate | ${SITE_NAME}`, description: 'Politica de confidențialitate Mintea Rapidă.' },
    raporteaza: { title: `Raportează o problemă | ${SITE_NAME}`, description: 'Semnalează o problemă sau o greșeală. Mulțumim!' },
    'provocarea-zilei': { title: `Provocarea zilei | ${SITE_NAME}`, description: 'Curiozități de ghicit și provocări identice pentru toți. Care e seria ta?' },
    'test-citire': { title: `Test de viteză de citire | ${SITE_NAME}`, description: 'Cât de repede citești? Un test rapid și distractiv.' },
    sah: { title: `Șah online pentru copii | ${SITE_NAME}`, description: 'Învață șah: tutorial, robot și joc online.' },
    dame: { title: `Dame online pentru copii | ${SITE_NAME}`, description: 'Învață dame: tutorial, robot și joc online.' },
    'duelul-mintii': { title: `Duelul minții — joc în doi | ${SITE_NAME}`, description: 'Calcule rapide, față în față. Provocă-ți prietenul!' },
  };
  if (fixed[s0]) {
    if (s0 === 'clasament' && seg[1]) {
      const g = SLUG_TO_GAME[seg[1]] ? GAME_MAP[SLUG_TO_GAME[seg[1]]] : null;
      if (g) return { title: `Clasament — ${g.n} | ${SITE_NAME}`, description: `Cei mai buni jucători la ${g.n}. Urcă în clasament!` };
    }
    return fixed[s0];
  }
  const id = SLUG_TO_GAME[s0];
  const g = id ? GAME_MAP[id] : null;
  if (g) {
    const lvRaw = /^\d+$/.test(seg[1]) ? Number(seg[1]) : NaN;
    if (Number.isFinite(lvRaw) && lvRaw >= 1 && lvRaw <= LV.length) return gameMeta(g, lvRaw - 1);
    return gameMeta(g);
  }
  return {
    title: `${SITE_NAME} – jocuri educative pentru copii`,
    description: 'Jocuri educative pentru copii: matematică, memorie, atenție, citire și logică.',
  };
}

/** Metadata completă pentru generateMetadata — OG cu siteName, imagine și url canonic. */
export function metadataFor(pathname: string) {
  const meta = metaFor(pathname);
  const url = SITE_URL + (pathname === '/' ? '' : pathname);
  const view = parsePath(pathname)?.view;
  return {
    ...meta,
    ...(view && NOINDEX_VIEWS.has(view) ? { robots: { index: false, follow: false } } : {}),
    alternates: { canonical: url },
    openGraph: {
      ...meta,
      type: 'website',
      locale: 'ro_RO',
      url,
      siteName: SITE_NAME,
      images: [OG_IMAGE],
    },
  } as const;
}

// P70 — titluri și descrieri pentru RU (document.title, og:title, meta description).
// Pentru numele jocurilor și descrierile lor se folosește dicționarul RU; rămân în română doar
// șirurile fără traducere în dicționar.
const RU_FIXED_META: Record<string, { title: string; description: string }> = {
  home: {
    title: 'Быстрый Ум – развивающие игры для детей',
    description: 'Развивающие игры для детей: математика, память, внимание, чтение и логика. Учись, играя, бесплатно, на телефоне или компьютере.',
  },
  jocuri: { title: 'Логические игры, память и внимание | Быстрый Ум', description: 'Игры на математику, чтение, память и внимание. Попробуй первые четыре игры без аккаунта.' },
  teste: { title: 'Быстрые тесты для детей | Быстрый Ум', description: 'Узнай, сколько слов ты читаешь в минуту, и насколько хорошо понимаешь текст.' },
  cursuri: { title: 'Курсы для детей — уроки и упражнения | Быстрый Ум', description: 'Увлекательные уроки и упражнения для детей: математика шаг за шагом.' },
  clasament: { title: 'Таблица лидеров | Быстрый Ум', description: 'Самые быстрые игроки. Поднимайся в таблице и получай значки!' },
  progres: { title: 'Твой прогресс | Быстрый Ум', description: 'Уровни, звёзды и значки — следи за своим развитием!' },
  cont: { title: 'Войти в аккаунт | Быстрый Ум', description: 'Войди с данными, которые ты получил, чтобы открыть все игры.' },
  parinte: { title: 'Раздел для родителя | Быстрый Ум', description: 'Отчёт для родителей: занятия и прогресс ребёнка, только для просмотра.' },
  termeni: { title: 'Условия и положения | Быстрый Ум', description: 'Условия использования платформы Быстрый Ум.' },
  confidentialitate: { title: 'Конфиденциальность | Быстрый Ум', description: 'Политика конфиденциальности Быстрый Ум.' },
  raporteaza: { title: 'Сообщить о проблеме | Быстрый Ум', description: 'Сообщи о проблеме или ошибке. Спасибо!' },
  'provocarea-zilei': { title: 'Испытание дня | Быстрый Ум', description: 'Загадки и одинаковые испытания для всех. Какая у тебя серия?' },
  'test-citire': { title: 'Тест скорости чтения | Быстрый Ум', description: 'Как быстро ты читаешь? Быстрый и весёлый тест.' },
  sah: { title: 'Шахматы онлайн для детей | Быстрый Ум', description: 'Учись играть в шахматы: обучение, робот и онлайн-игра.' },
  dame: { title: 'Шашки онлайн для детей | Быстрый Ум', description: 'Учись играть в шашки: обучение, робот и онлайн-игра.' },
  'duelul-mintii': { title: 'Дуэль ума — игра вдвоём | Быстрый Ум', description: 'Быстрый счёт, лицом к лицу. Вызови своего друга!' },
};
const RU_DEFAULT = { title: 'Быстрый Ум – развивающие игры для детей', description: 'Развивающие игры для детей: математика, память, внимание, чтение и логика.' };
const RU_DESC_SUFFIX = ' Играй на телефоне или компьютере. Выбери уровень и побей свой рекорд!';

/** Titlul și descrierea într-o limbă. RO = neschimbat; RU = traducerea din tabelul de mai sus. */
export function localizeMeta(meta: PageMeta, lang: 'ro' | 'ru'): PageMeta {
  if (lang !== 'ru') return meta;
  const ru = (name: string) => RU[name] ?? name;
  const homeTitle = `${SITE_NAME} – jocuri educative pentru copii`;
  // pagina de start și rutele necunoscute
  if (meta.title === homeTitle) return { title: RU_FIXED_META.home.title, description: RU_FIXED_META.home.description };
  // pagini fixe: caută după titlu (ex. „Jocuri de logică, memorie și atenție | Mintea Rapidă”)
  const fixedRo: Array<[string, string]> = [
    ['Jocuri de logică, memorie și atenție', 'jocuri'],
    ['Teste rapide pentru copii', 'teste'],
    ['Cursuri pentru copii — lecții și exerciții', 'cursuri'],
    ['Clasament | ', 'clasament'],
    ['Progresul tău', 'progres'],
    ['Intră în cont', 'cont'],
    ['Zona părintelui', 'parinte'],
    ['Termeni și condiții', 'termeni'],
    ['Confidențialitate', 'confidentialitate'],
    ['Raportează o problemă', 'raporteaza'],
    ['Provocarea zilei', 'provocarea-zilei'],
    ['Test de viteză de citire', 'test-citire'],
    ['Șah online pentru copii', 'sah'],
    ['Dame online pentru copii', 'dame'],
    ['Duelul minții — joc în doi', 'duelul-mintii'],
  ];
  for (const [ro, key] of fixedRo) {
    if (meta.title.startsWith(ro)) {
      const f = RU_FIXED_META[key];
      return { title: f.title, description: f.description };
    }
  }
  // clasament pe joc: „Clasament — Calcul rapid | Mintea Rapidă”
  const lb = /^Clasament — (.+) \| /.exec(meta.title);
  if (lb) {
    const game = GAMES.find((g) => g.n === lb[1]);
    const name = game ? ru(game.n) : lb[1];
    return { title: `Таблица лидеров — ${name} | ${'Быстрый Ум'}`, description: `Лучшие игроки в «${name}». Поднимайся в таблице лидеров!` };
  }
  // joc sau nivel: „Calcul rapid — nivelul 2 | Mintea Rapidă” / „... — joc online pentru copii | ...”
  const gm = /^(.+?) — (nivelul (\d+)|joc online pentru copii) \| /.exec(meta.title);
  const game = gm ? GAMES.find((g) => g.n === gm[1]) : undefined;
  if (gm && game) {
    const name = ru(game.n);
    const title = gm[3]
      ? `${name} — уровень ${gm[3]} | Быстрый Ум`
      : `${name} — онлайн-игра для детей | Быстрый Ум`;
    const desc = `${ru(game.d).replace(/[.!?]$/, '')}.${RU_DESC_SUFFIX}`;
    return { title, description: desc };
  }
  if (meta.title.startsWith(SITE_NAME + ' –')) return RU_DEFAULT;
  return meta;
}
