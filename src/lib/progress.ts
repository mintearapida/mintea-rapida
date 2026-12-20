import { FREE_IDS, GAMES, GAME_MAP, isFreeGame } from './constants';
import { getLang, tr } from './i18n';
import { storage } from './storage';

export interface RoundMeta {
  mistakes: number;
  correct: number;
  maxCombo: number;
}

export interface RecentPlay {
  gameId: string;
  level: number;
  score: number;
  stars: number;
  isRecord: boolean;
  at: number;
}

export interface DailyBucket {
  plays: number;
  records: number;
  starsEarned: number;
  bestByGame: Record<string, number>;
}

export interface ProgressData {
  plays: number;
  totalPoints: number;
  recordsBroken: number;
  perfectRounds: number;
  effortRounds: number;
  bestCombo: number;
  gamesPlayed: string[];
  boardWins: number;
  duelWins: number;
  activeDays: string[];
  bestStreak: number;
  daily: Record<string, DailyBucket>;
  unlockedBadges: string[];
  recent: RecentPlay[];
  favorites: string[];
  /** Teste de viteză de citire finalizate. */
  readTests: number;
  /** Suma vitezelor (cuv/min) — media = readSpeedSum / readTests. */
  readSpeedSum: number;
  /** Cea mai mare viteză obținută (cuv/min). */
  readBest: number;
  /** Nivelele (1-6) la care s-a dat cel puțin un test. */
  readLevels: number[];
}

export interface AppPrefs {
  countdown: boolean;
  largeText: boolean;
  highContrast: boolean;
  reducedMotion: boolean;
}

export interface BadgeDef {
  id: string;
  e: string;
  n: string;
  d: string;
  color: string;
  lip: string;
  check: (p: ProgressData, best: Record<string, number>, streak: number) => boolean;
  progress?: (p: ProgressData, best: Record<string, number>, streak: number) => string;
}

export interface DailyMission {
  id: string;
  e: string;
  title: string;
  cur: number;
  target: number;
  done: boolean;
  gameId?: string;
  level?: number;
}

export function todayKey(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function emptyProgress(): ProgressData {
  return {
    plays: 0,
    totalPoints: 0,
    recordsBroken: 0,
    perfectRounds: 0,
    effortRounds: 0,
    bestCombo: 0,
    gamesPlayed: [],
    boardWins: 0,
    duelWins: 0,
    activeDays: [],
    bestStreak: 0,
    daily: {},
    unlockedBadges: [],
    recent: [],
    favorites: [],
    readTests: 0,
    readSpeedSum: 0,
    readBest: 0,
    readLevels: [],
  };
}

export function loadPrefs(): AppPrefs {
  const saved = storage.get<Partial<AppPrefs>>('mr_prefs');
  return {
    countdown: saved?.countdown ?? false,
    largeText: saved?.largeText ?? false,
    highContrast: saved?.highContrast ?? false,
    reducedMotion: saved?.reducedMotion ?? false,
  };
}

export function savePrefs(prefs: AppPrefs): void {
  storage.set('mr_prefs', prefs);
}

const progStorageKey = (userId: string | null) => (userId ? `mr_prog_${userId}` : 'mr_prog_guest');

export function loadProgress(userId: string | null): ProgressData {
  const raw = storage.get<Partial<ProgressData>>(progStorageKey(userId));
  if (!raw || typeof raw !== 'object') return emptyProgress();
  const activeDays = Array.isArray(raw.activeDays)
    ? raw.activeDays.filter(
        (day): day is string => typeof day === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(day)
      )
    : [];
  const savedBestStreak =
    typeof raw.bestStreak === 'number' && Number.isFinite(raw.bestStreak)
      ? Math.max(0, Math.floor(raw.bestStreak))
      : 0;
  return {
    ...emptyProgress(),
    ...raw,
    gamesPlayed: Array.isArray(raw.gamesPlayed) ? raw.gamesPlayed : [],
    activeDays,
    bestStreak: Math.max(savedBestStreak, getStreakInfo(activeDays).best),
    effortRounds:
      typeof raw.effortRounds === 'number' && Number.isFinite(raw.effortRounds)
        ? Math.max(0, Math.floor(raw.effortRounds))
        : 0,
    unlockedBadges: Array.isArray(raw.unlockedBadges) ? raw.unlockedBadges : [],
    recent: Array.isArray(raw.recent) ? raw.recent : [],
    favorites: Array.isArray(raw.favorites) ? raw.favorites : [],
    daily: raw.daily && typeof raw.daily === 'object' ? raw.daily : {},
    readTests:
      typeof raw.readTests === 'number' && Number.isFinite(raw.readTests)
        ? Math.max(0, Math.floor(raw.readTests))
        : 0,
    readSpeedSum:
      typeof raw.readSpeedSum === 'number' && Number.isFinite(raw.readSpeedSum)
        ? Math.max(0, raw.readSpeedSum)
        : 0,
    readBest:
      typeof raw.readBest === 'number' && Number.isFinite(raw.readBest)
        ? Math.max(0, Math.floor(raw.readBest))
        : 0,
    readLevels: Array.isArray(raw.readLevels)
      ? raw.readLevels.filter((n) => typeof n === 'number' && n >= 1 && n <= 6)
      : [],
  };
}

export function saveProgress(userId: string | null, data: ProgressData): void {
  storage.set(progStorageKey(userId), data);
}

/**
 * Balanced 1-2-3 star thresholds tailored to each game's real scoring formula.
 */
export function getStarThresholds(gameId: string, level = 0): [number, number, number] {
  switch (gameId) {
    case 'read':
      return [30, 60, 90];
    case 'recall':
    case 'where':
    case 'gone':
      return [30, 50, 70];
    case 'flash': {
      const base = [55, 85, 115, 145][level] ?? 80;
      return [Math.round(base * 0.45), Math.round(base * 0.72), base];
    }
    case 'pairs': {
      const b = [40, 65, 95, 125][level] ?? 60;
      return [Math.round(b * 0.45), Math.round(b * 0.75), b];
    }
    case 'order': {
      const n = [9, 16, 25, 36][level] ?? 16;
      return [Math.round(n * 3.5), Math.round(n * 5.8), Math.round(n * 7.6)];
    }
    case 'abc': {
      const n = [8, 12, 16, 20][level] ?? 12;
      return [Math.round(n * 3.5), Math.round(n * 5.8), Math.round(n * 7.6)];
    }
    case 'digits':
    case 'rev':
      return [30, 50, 70];
    case 'simon':
      return [30, 50, 70];
    case 'anag':
      return [35, 55, 75];
    case 'syl':
      return [28, 45, 62];
    case 'pat':
      return [36, 65, 96];
    case 'react':
      return [24, 52, 84];
    case 'green':
      return [15, 35, 58];
    case 'nback':
      return [12, 24, 42];
    case 'count':
      return [15, 30, 50];
    default:
      // 30s quiz / attention games (5 pts base + 3 combo bonus)
      return [15, 40, 75];
  }
}

export function getStars(gameId: string, score: number, level = 0): 0 | 1 | 2 | 3 {
  if (score <= 0) return 0;
  const [s1, s2, s3] = getStarThresholds(gameId, level);
  if (score >= s3) return 3;
  if (score >= s2) return 2;
  if (score >= s1) return 1;
  return 0;
}

export function countAllStars(best: Record<string, number>, onlyFree = false): number {
  let total = 0;
  for (const g of GAMES) {
    if (g.grp === 'online') continue;
    if (onlyFree && !isFreeGame(g.id)) continue;
    for (let lv = 0; lv < 4; lv++) {
      total += getStars(g.id, best[`${g.id}_${lv}`] || 0, lv);
    }
  }
  return total;
}

/** Rezumatul unui joc derivat EXCLUSIV din recordurile salvate (best), fără date noi. */
export interface GameSummary {
  stars: number;
  maxRecord: number;
  doneLevels: number[];
}

export function gameSummary(best: Record<string, number>, gameId: string): GameSummary {
  const doneLevels: number[] = [];
  let stars = 0;
  let maxRecord = 0;
  for (let lv = 0; lv < 4; lv++) {
    const rec = best[`${gameId}_${lv}`] || 0;
    if (rec > 0) doneLevels.push(lv);
    stars += getStars(gameId, rec, lv);
    if (rec > maxRecord) maxRecord = rec;
  }
  return { stars, maxRecord, doneLevels };
}

/** Nivelul cu cel mai bun record al unui joc (0 dacă nu există date) — pentru „Joacă” direct. */
export function bestLevelOf(best: Record<string, number>, gameId: string): number {
  let argmax = 0;
  let max = -1;
  for (let lv = 0; lv < 4; lv++) {
    const rec = best[`${gameId}_${lv}`] || 0;
    if (rec > max) {
      max = rec;
      argmax = lv;
    }
  }
  return argmax;
}

export interface StreakDay {
  key: string;
  label: string;
  active: boolean;
  isToday: boolean;
}

export interface StreakInfo {
  current: number;
  best: number;
  playedToday: boolean;
  week: StreakDay[];
}

const RO_DAY_LABELS = ['D', 'L', 'M', 'M', 'J', 'V', 'S'];
const RU_DAY_LABELS = ['В', 'П', 'В', 'С', 'Ч', 'П', 'С'];

export function getStreakInfo(
  activeDays: string[],
  now = new Date(),
  historicalBest = 0
): StreakInfo {
  const set = new Set(activeDays);
  const today = todayKey(now);
  const playedToday = set.has(today);

  // Current streak (counts today if played, otherwise continues if played yesterday)
  let current = 0;
  const cursor = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  if (!playedToday) {
    cursor.setDate(cursor.getDate() - 1);
  }
  while (set.has(todayKey(cursor))) {
    current++;
    cursor.setDate(cursor.getDate() - 1);
  }

  // Best streak ever stored
  const sorted = [...set].sort();
  let best = 0;
  let run = 0;
  let prevMs: number | null = null;
  for (const ds of sorted) {
    const [y, m, d] = ds.split('-').map(Number);
    const ms = Date.UTC(y, m - 1, d);
    if (prevMs !== null && ms - prevMs === 86_400_000) {
      run++;
    } else {
      run = 1;
    }
    if (run > best) best = run;
    prevMs = ms;
  }
  best = Math.max(best, Number.isFinite(historicalBest) ? historicalBest : 0);

  // Last 7 days ending today
  const week: StreakDay[] = [];
  for (let offset = 6; offset >= 0; offset--) {
    const dt = new Date(now.getFullYear(), now.getMonth(), now.getDate() - offset);
    const k = todayKey(dt);
    week.push({
      key: k,
      label: (getLang() === 'ru' ? RU_DAY_LABELS : RO_DAY_LABELS)[dt.getDay()],
      active: set.has(k),
      isToday: k === today,
    });
  }

  return { current, best, playedToday, week };
}

function hashDate(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

export function getDailyFeaturedGame(dateStr: string, hasAccount: boolean): {
  gameId: string;
  level: number;
  targetScore: number;
} {
  const h = hashDate(dateStr + (hasAccount ? '_acc' : '_free'));
  const pool = hasAccount
    ? GAMES.filter((g) => g.grp !== 'online').map((g) => g.id)
    : [...FREE_IDS];
  const gameId = pool[h % pool.length];
  const level = (h >> 3) % 2; // Ușor (0) sau Mediu (1) ca să fie accesibil copiilor
  const [, twoStar] = getStarThresholds(gameId, level);
  const targetScore = Math.max(15, Math.round((twoStar * 0.85) / 5) * 5);
  return { gameId, level, targetScore };
}

export function getDailyMissions(
  progress: ProgressData,
  hasAccount: boolean,
  now = new Date()
): DailyMission[] {
  const key = todayKey(now);
  const bucket: DailyBucket = progress.daily[key] || {
    plays: 0,
    records: 0,
    starsEarned: 0,
    bestByGame: {},
  };
  const feat = getDailyFeaturedGame(key, hasAccount);
  const g = GAME_MAP[feat.gameId] || GAMES[0];
  const featBest = bucket.bestByGame[feat.gameId] || 0;

  return [
    {
      id: 'daily_game',
      e: g.e,
      title: tr('Fă {n} pct la {g}').replace('{n}', String(feat.targetScore)).replace('{g}', tr(g.n)),
      cur: Math.min(featBest, feat.targetScore),
      target: feat.targetScore,
      done: featBest >= feat.targetScore,
      gameId: feat.gameId,
      level: feat.level,
    },
    {
      id: 'daily_plays',
      e: '🎮',
      title: 'Joacă 3 runde astăzi',
      cur: Math.min(bucket.plays, 3),
      target: 3,
      done: bucket.plays >= 3,
    },
    {
      id: 'daily_stars',
      e: '⭐',
      title: 'Câștigă 5 stele azi',
      cur: Math.min(bucket.starsEarned, 5),
      target: 5,
      done: bucket.starsEarned >= 5,
    },
  ];
}

export const BADGES: BadgeDef[] = [
  {
    id: 'first_step',
    e: '🌱',
    n: 'Primul pas',
    d: 'Termină prima ta rundă de joc',
    color: 'var(--h-d8fae6)',
    lip: 'var(--h-65d191)',
    check: (p) => p.plays >= 1,
    progress: (p) => `${Math.min(p.plays, 1)}/1`,
  },
  {
    id: 'warmup_10',
    e: '🚀',
    n: 'Minte agilă',
    d: 'Joacă 10 runde în total',
    color: 'var(--h-dceeff)',
    lip: 'var(--h-78b5f0)',
    check: (p) => p.plays >= 10,
    progress: (p) => `${Math.min(p.plays, 10)}/10`,
  },
  {
    id: 'effort_3',
    e: '💛',
    n: 'Nu renunț!',
    d: 'Termină 3 runde chiar dacă greșești pe parcurs',
    color: 'var(--h-fff0d6)',
    lip: 'var(--h-f0b653)',
    check: (p) => p.effortRounds >= 3,
    progress: (p) => tr('{n}/3 runde').replace('{n}', String(Math.min(p.effortRounds, 3))),
  },
  {
    id: 'marathon_30',
    e: '🏅',
    n: 'Super elev',
    d: 'Joacă 30 de runde în total',
    color: 'var(--h-e8e2ff)',
    lip: 'var(--h-a896f2)',
    check: (p) => p.plays >= 30,
    progress: (p) => `${Math.min(p.plays, 30)}/30`,
  },
  {
    id: 'record_hunter',
    e: '🏆',
    n: 'Vânător de recorduri',
    d: 'Doborâ 5 recorduri personale',
    color: 'var(--h-fff2b8)',
    lip: 'var(--h-e5be3c)',
    check: (p) => p.recordsBroken >= 5,
    progress: (p) => `${Math.min(p.recordsBroken, 5)}/5`,
  },
  {
    id: 'streak_3',
    e: '🔥',
    n: 'Seria de 3 zile',
    d: 'Antrenează-te 3 zile la rând',
    color: 'var(--h-ffe3c4)',
    lip: 'var(--h-f09f51)',
    check: (_p, _b, streak) => streak >= 3,
    progress: (_p, _b, streak) => tr('{n}/3 zile').replace('{n}', String(Math.min(streak, 3))),
  },
  {
    id: 'practice_5',
    e: '🌤️',
    n: 'Obicei frumos',
    d: 'Antrenează-te 5 zile la rând',
    color: 'var(--h-fff1c9)',
    lip: 'var(--h-e6b84c)',
    check: (_p, _b, streak) => streak >= 5,
    progress: (_p, _b, streak) => tr('{n}/5 zile').replace('{n}', String(Math.min(streak, 5))),
  },
  {
    id: 'combo_5',
    e: '⚡',
    n: 'Fulger',
    d: '5 răspunsuri corecte la rând',
    color: 'var(--h-fff4a8)',
    lip: 'var(--h-dfbd28)',
    check: (p) => p.bestCombo >= 5,
    progress: (p) => `${Math.min(p.bestCombo, 5)}/5`,
  },
  {
    id: 'sharpshooter',
    e: '🎯',
    n: 'Fără greșeală',
    d: 'Obține 3 stele fără nicio eroare',
    color: 'var(--h-ffdbe8)',
    lip: 'var(--h-ef86ae)',
    check: (p) => p.perfectRounds >= 1,
    progress: (p) => `${Math.min(p.perfectRounds, 1)}/1`,
  },
  {
    id: 'star_12',
    e: '⭐',
    n: 'Culegător de stele',
    d: 'Adună 12 stele în recorduri',
    color: 'var(--h-fff1c9)',
    lip: 'var(--h-e6b84c)',
    check: (_p, b) => countAllStars(b) >= 12,
    progress: (_p, b) => `${Math.min(countAllStars(b), 12)}/12`,
  },
  {
    id: 'star_36',
    e: '🌟',
    n: 'Constelație',
    d: 'Adună 36 de stele în recorduri',
    color: 'var(--h-e5f9f6)',
    lip: 'var(--h-5ec9ba)',
    check: (_p, b) => countAllStars(b) >= 36,
    progress: (_p, b) => `${Math.min(countAllStars(b), 36)}/36`,
  },
  {
    id: 'explorer_4',
    e: '🧭',
    n: 'Explorator',
    d: 'Încearcă cel puțin 4 jocuri diferite',
    color: 'var(--h-d9f7dc)',
    lip: 'var(--h-65c470)',
    check: (p, b) => {
      const fromBest = new Set(Object.keys(b).filter((k) => b[k] > 0).map((k) => k.split('_')[0]));
      const all = new Set([...p.gamesPlayed, ...fromBest]);
      return all.size >= 4;
    },
    progress: (p, b) => {
      const fromBest = new Set(Object.keys(b).filter((k) => b[k] > 0).map((k) => k.split('_')[0]));
      const all = new Set([...p.gamesPlayed, ...fromBest]);
      return `${Math.min(all.size, 4)}/4`;
    },
  },
  {
    id: 'advanced_hero',
    e: '👑',
    n: 'Campion Avansat',
    d: 'Ia cel puțin 2 stele la nivelul Avansat',
    color: 'var(--h-ffe0e0)',
    lip: 'var(--h-e67c7c)',
    check: (_p, b) =>
      Object.entries(b).some(([k, v]) => {
        const [gid, lvStr] = k.split('_');
        return Number(lvStr) === 3 && getStars(gid, v, 3) >= 2;
      }),
  },
  {
    id: 'strategist',
    e: '♟️',
    n: 'Mic strateg',
    d: 'Câștigă o partidă de Șah, Dame sau Duel',
    color: 'var(--h-e2ecff)',
    lip: 'var(--h-7fa1eb)',
    check: (p) => p.boardWins + p.duelWins >= 1,
    progress: (p) => `${Math.min(p.boardWins + p.duelWins, 1)}/1`,
  },
  {
    id: 'read_first',
    e: '📖',
    n: 'Primul capitol',
    d: 'Finalizează primul test de viteză de citire',
    color: 'var(--h-dceeff)',
    lip: 'var(--h-78b5f0)',
    check: (p) => p.readTests >= 1,
    progress: (p) => `${Math.min(p.readTests, 1)}/1`,
  },
  {
    id: 'read_5',
    e: '📚',
    n: 'Cititor consecvent',
    d: 'Finalizează 5 teste de viteză de citire',
    color: 'var(--h-e8e2ff)',
    lip: 'var(--h-a896f2)',
    check: (p) => p.readTests >= 5,
    progress: (p) => `${Math.min(p.readTests, 5)}/5`,
  },
  {
    id: 'read_levels_3',
    e: '🗺️',
    n: 'Explorator de texte',
    d: 'Citește texte de la cel puțin 3 niveluri diferite',
    color: 'var(--h-d9f7dc)',
    lip: 'var(--h-65c470)',
    check: (p) => p.readLevels.length >= 3,
    progress: (p) => tr('{n}/3 niveluri').replace('{n}', String(Math.min(p.readLevels.length, 3))),
  },
  {
    id: 'read_fast_200',
    e: '⚡',
    n: 'Lectură fulger',
    d: 'Depășește 200 de cuvinte pe minut la un test',
    color: 'var(--h-fff4a8)',
    lip: 'var(--h-dfbd28)',
    check: (p) => p.readBest >= 200,
    progress: (p) => tr('{n}/200 cuv/min').replace('{n}', String(Math.min(p.readBest, 200))),
  },
  {
    id: 'streak_7',
    e: '🔥',
    n: 'De neclintit',
    d: 'Antrenează-te 7 zile la rând',
    color: 'var(--h-ffe3c4)',
    lip: 'var(--h-f09f51)',
    check: (_p, _b, streak) => streak >= 7,
    progress: (_p, _b, streak) => tr('{n}/7 zile').replace('{n}', String(Math.min(streak, 7))),
  },
];

function pruneDaily(daily: Record<string, DailyBucket>): Record<string, DailyBucket> {
  const keys = Object.keys(daily).sort();
  if (keys.length <= 14) return daily;
  const keep = new Set(keys.slice(-14));
  const out: Record<string, DailyBucket> = {};
  for (const k of keep) out[k] = daily[k];
  return out;
}

export function applyRoundProgress(
  prev: ProgressData,
  updatedBest: Record<string, number>,
  params: {
    gameId: string;
    level: number;
    score: number;
    isRecord: boolean;
    meta?: RoundMeta;
    hasAccount: boolean;
  }
): {
  next: ProgressData;
  stars: 0 | 1 | 2 | 3;
  newBadges: BadgeDef[];
  completedMissionsNow: DailyMission[];
} {
  const now = new Date();
  const key = todayKey(now);
  const stars = getStars(params.gameId, params.score, params.level);

  const prevMissions = getDailyMissions(prev, params.hasAccount, now);
  const prevDoneIds = new Set(prevMissions.filter((m) => m.done).map((m) => m.id));

  const activeSet = new Set(prev.activeDays);
  activeSet.add(key);
  const activeDays = [...activeSet].sort().slice(-60);

  const oldBucket: DailyBucket = prev.daily[key] || {
    plays: 0,
    records: 0,
    starsEarned: 0,
    bestByGame: {},
  };

  const nextBucket: DailyBucket = {
    plays: oldBucket.plays + 1,
    records: oldBucket.records + (params.isRecord ? 1 : 0),
    starsEarned: oldBucket.starsEarned + stars,
    bestByGame: {
      ...oldBucket.bestByGame,
      [params.gameId]: Math.max(oldBucket.bestByGame[params.gameId] || 0, params.score),
    },
  };

  const gamesPlayedSet = new Set(prev.gamesPlayed);
  gamesPlayedSet.add(params.gameId);

  const isPerfect =
    stars === 3 && (params.meta ? params.meta.mistakes === 0 && params.meta.correct > 0 : false);

  const next: ProgressData = {
    ...prev,
    plays: prev.plays + 1,
    totalPoints: prev.totalPoints + Math.max(0, params.score),
    recordsBroken: prev.recordsBroken + (params.isRecord ? 1 : 0),
    perfectRounds: prev.perfectRounds + (isPerfect ? 1 : 0),
    effortRounds: prev.effortRounds + (params.meta && params.meta.mistakes > 0 ? 1 : 0),
    bestCombo: Math.max(prev.bestCombo, params.meta?.maxCombo || 0),
    gamesPlayed: [...gamesPlayedSet],
    activeDays,
    bestStreak: prev.bestStreak,
    daily: pruneDaily({ ...prev.daily, [key]: nextBucket }),
    recent: [
      {
        gameId: params.gameId,
        level: params.level,
        score: params.score,
        stars,
        isRecord: params.isRecord,
        at: now.getTime(),
      },
      ...prev.recent,
    ].slice(0, 8),
  };

  const streak = getStreakInfo(next.activeDays, now, prev.bestStreak);
  next.bestStreak = streak.best;
  const unlockedSet = new Set(prev.unlockedBadges);
  const newBadges: BadgeDef[] = [];
  for (const b of BADGES) {
    if (!unlockedSet.has(b.id) && b.check(next, updatedBest, Math.max(streak.current, streak.best))) {
      unlockedSet.add(b.id);
      newBadges.push(b);
    }
  }
  next.unlockedBadges = [...unlockedSet];

  const afterMissions = getDailyMissions(next, params.hasAccount, now);
  const completedMissionsNow = afterMissions.filter((m) => m.done && !prevDoneIds.has(m.id));

  return { next, stars, newBadges, completedMissionsNow };
}

export function applySpecialWin(
  prev: ProgressData,
  best: Record<string, number>,
  kind: 'board' | 'duel'
): { next: ProgressData; newBadges: BadgeDef[] } {
  const now = new Date();
  const key = todayKey(now);
  const activeSet = new Set(prev.activeDays);
  activeSet.add(key);

  const next: ProgressData = {
    ...prev,
    boardWins: prev.boardWins + (kind === 'board' ? 1 : 0),
    duelWins: prev.duelWins + (kind === 'duel' ? 1 : 0),
    activeDays: [...activeSet].sort().slice(-60),
    bestStreak: prev.bestStreak,
  };

  const streak = getStreakInfo(next.activeDays, now, prev.bestStreak);
  next.bestStreak = streak.best;
  const unlockedSet = new Set(prev.unlockedBadges);
  const newBadges: BadgeDef[] = [];
  for (const b of BADGES) {
    if (!unlockedSet.has(b.id) && b.check(next, best, Math.max(streak.current, streak.best))) {
      unlockedSet.add(b.id);
      newBadges.push(b);
    }
  }
  next.unlockedBadges = [...unlockedSet];
  return { next, newBadges };
}

/**
 * Înregistrează un test de viteză de citire finalizat: actualizează media,
 * recordul și nivelele, marchează ziua ca activă și acordă insignele noi.
 */
export function applyReadingResult(
  prev: ProgressData,
  best: Record<string, number>,
  params: { speed: number; level: number }
): { next: ProgressData; newBadges: BadgeDef[] } {
  const now = new Date();
  const key = todayKey(now);
  const activeSet = new Set(prev.activeDays);
  activeSet.add(key);

  const speed = Math.max(0, Math.round(params.speed));
  const level = Math.min(6, Math.max(1, Math.floor(params.level)));
  const next: ProgressData = {
    ...prev,
    readTests: prev.readTests + 1,
    readSpeedSum: prev.readSpeedSum + speed,
    readBest: Math.max(prev.readBest, speed),
    readLevels: prev.readLevels.includes(level) ? prev.readLevels : [...prev.readLevels, level].sort(),
    activeDays: [...activeSet].sort().slice(-60),
    bestStreak: prev.bestStreak,
  };

  const streak = getStreakInfo(next.activeDays, now, prev.bestStreak);
  next.bestStreak = streak.best;
  const unlockedSet = new Set(prev.unlockedBadges);
  const newBadges: BadgeDef[] = [];
  for (const b of BADGES) {
    if (!unlockedSet.has(b.id) && b.check(next, best, Math.max(streak.current, streak.best))) {
      unlockedSet.add(b.id);
      newBadges.push(b);
    }
  }
  next.unlockedBadges = [...unlockedSet];
  return { next, newBadges };
}
