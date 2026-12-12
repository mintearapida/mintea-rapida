import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { plural, setLang, tr, useLang } from './lib/i18n';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Flame,
  Heart,
  Lock,
  LogOut,
  MessageCircle,
  Play,
  Search,
  Sparkles,
  Star,
  Menu,
  Moon,
  Sun,
  Trophy,
  Unlock,
  Volume2,
  VolumeX,
  X,
  ChevronRight,
} from 'lucide-react';
import {
  FREE_IDS,
  GAMES,
  GAME_MAP,
  GROUPS,
  LOCKMSG,
  LV,
  MAIL_DOMAIN,
  READING_LOCKMSG,
  TEST_CATEGORIES,
  WA_ACCESS_URL,
  isFreeGame,
  rnd,
  type GameDef,
  type GroupDef,
} from './lib/constants';
import { loadGuest, saveGuest } from './lib/storage';
import {
  applyReadingResult,
  applyRoundProgress,
  applySpecialWin,
  countAllStars,
  getDailyMissions,
  getStarThresholds,
  getStars,
  getStreakInfo,
  loadPrefs,
  loadProgress,
  savePrefs,
  saveProgress,
  type AppPrefs,
  type BadgeDef,
  type DailyMission,
  type ProgressData,
  type RoundMeta,
} from './lib/progress';
import type { ReadingResult } from './lib/reading';
import { sfx } from './lib/sound';
import { net, sb, subscribeWake } from './lib/supabase';
import { BrainMascot, ConfettiBurst, FestiveLights } from './components/Mascot';
import { SinglePlayerGame } from './components/SinglePlayerGame';
import { BoardGames } from './components/BoardGames';
import { DuelGame } from './components/DuelGame';
import { LeaderboardView, type UserProfile } from './components/LeaderboardView';
import { ProgressView } from './components/ProgressView';
import { ReadingTest } from './components/ReadingTest';
import { FooterLinks, PrivacyPage, ReportPage, TermsPage } from './components/LegalPages';
import ThemeToggle from './components/ThemeToggle';
import { applyTheme, isDarkTheme } from './components/ThemeToggle';
import LangToggle from './components/LangToggle';

type ViewName =
  | 'loading'
  | 'home'
  | 'grp'
  | 'pick'
  | 'game'
  | 'res'
  | 'lb'
  | 'prog'
  | 'login'
  | 'terms'
  | 'privacy'
  | 'report'
  | 'chess'
  | 'dame'
  | 'duel'
  | 'readtest'
  | 'tests'
  | 'games'
  | 'cursuri';

interface ResultState {
  game: GameDef;
  level: number;
  score: number;
  oldBest: number;
  newBest: number;
  stars: 0 | 1 | 2 | 3;
  isRecord: boolean;
  message: string;
  meta: RoundMeta;
  newBadges: BadgeDef[];
  completedMissions: DailyMission[];
}

interface ScoreRow {
  game: string;
  level: number;
  score: number;
  weekly?: boolean;
}

const GameCard: React.FC<{
  game: GameDef;
  best: Record<string, number>;
  locked?: boolean;
  isFav?: boolean;
  onClick: () => void;
}> = ({ game, best, locked = false, isFav = false, onClick }) => {
  const isBoard = game.id === 'chess' || game.id === 'dame';
  const isDuel = game.id === 'duel';
  const doneLevels = [0, 1, 2, 3].filter((l) => (best[`${game.id}_${l}`] || 0) > 0);
  const starSum =
    isBoard || isDuel
      ? 0
      : [0, 1, 2, 3].reduce((sum, l) => sum + getStars(game.id, best[`${game.id}_${l}`] || 0, l), 0);

  return (
    <button
      type="button"
      onClick={onClick}
      className={`toy-btn game-card group ${locked ? 'game-card-locked' : ''}`}
      style={{ '--card-bg': game.color, '--card-lip': game.lip } as React.CSSProperties}
    >
      <span
        className="pointer-events-none absolute -top-5 -right-5 w-16 h-16 rounded-full bg-card/30 transition-transform group-hover:scale-110"
        aria-hidden="true"
      />

      <div className="flex items-start justify-between w-full mb-0.5 relative">
        <span className="text-[34px] leading-none drop-shadow-[0_2px_0_rgba(0,0,0,0.08)]">
          {game.e}
        </span>
        {locked ? (
          <span className="w-7 h-7 rounded-full bg-card/80 flex items-center justify-center text-[var(--h-4a5a82)] shadow-sm">
            <Lock className="w-3.5 h-3.5" />
          </span>
        ) : isFav ? (
          <span className="w-6 h-6 rounded-full bg-card/80 flex items-center justify-center shadow-sm">
            <Heart className="w-3.5 h-3.5 fill-[var(--h-e2485c)] text-[var(--h-e2485c)]" />
          </span>
        ) : null}
      </div>

      <b className="text-[17.5px] font-extrabold leading-tight text-[var(--h-253358)] relative">
        {tr(game.n)}
      </b>
      <small className="font-body text-[12.5px] leading-snug text-[var(--h-253358)]/80 relative mb-2">
        {tr(game.d)}
      </small>

      <div className="mt-auto relative flex items-center justify-between gap-1 flex-wrap">
        {locked ? (
          <span className="inline-flex items-center gap-1 text-[11px] font-extrabold bg-card/65 text-[var(--h-3c4c73)] px-2.5 py-0.5 rounded-full">
            {tr('🔒 Cu cont')}
          </span>
        ) : isBoard ? (
          <span className="inline-block text-[11px] font-extrabold bg-card/70 text-[var(--h-253358)] px-2.5 py-0.5 rounded-full">
            {tr('Online · Robot · Tutorial')}
          </span>
        ) : isDuel ? (
          <span className="inline-block text-[11px] font-extrabold bg-card/70 text-[var(--h-253358)] px-2.5 py-0.5 rounded-full">
            {tr('Online · Robot')}
          </span>
        ) : (
          <>
            <span className="inline-flex items-center gap-1 text-[11px] font-extrabold bg-card/70 text-[var(--h-253358)] px-2 py-0.5 rounded-full">
              <span>{doneLevels.length}/4</span>
              <span className="inline-flex gap-0.5" aria-hidden="true">
                {[0, 1, 2, 3].map((l) => (
                  <i
                    key={l}
                    className={`block w-1.5 h-1.5 rounded-full ${
                      doneLevels.includes(l) ? 'bg-[var(--h-e23b48)]' : 'bg-[var(--h-253358)]/20'
                    }`}
                  />
                ))}
              </span>
            </span>
            {starSum > 0 && (
              <span className="inline-flex items-center gap-0.5 text-[11px] font-extrabold bg-card/75 text-[var(--h-7a5200)] px-2 py-0.5 rounded-full">
                <Star className="w-3 h-3 fill-amber-400 text-amber-500" />
                {starSum}
              </span>
            )}
          </>
        )}
      </div>
    </button>
  );
};

export function App() {
  const lang = useLang();
  const [waking, setWaking] = useState(false);
  const [soundOn, setSoundOn] = useState(() => sfx.isEnabled());
  const [menuOpen, setMenuOpen] = useState(false);
  const [darkTheme, setDarkTheme] = useState(() => isDarkTheme());
  const [vibrateOn, setVibrateOn] = useState(() => sfx.isVibrateEnabled());
  const [prefs, setPrefs] = useState<AppPrefs>(() => loadPrefs());
  const [quickWorkout, setQuickWorkout] = useState<{ gameIds: string[]; index: number } | null>(null);

  const [view, setView] = useState<ViewName>('loading');
  const [me, setMe] = useState<UserProfile | null>(null);
  const [best, setBest] = useState<Record<string, number>>(() => loadGuest().best);
  const [wk, setWk] = useState<Record<string, number>>({});
  const [progress, setProgress] = useState<ProgressData>(() => loadProgress(null));
  const [toastBadge, setToastBadge] = useState<BadgeDef | null>(null);

  const [activeGroupId, setActiveGroupId] = useState<GroupDef['id']>('num');
  const [activeGameId, setActiveGameId] = useState<string>('calc');
  const [activeLevel, setActiveLevel] = useState<number>(0);
  const [playNonce, setPlayNonce] = useState<number>(0);
  const [result, setResult] = useState<ResultState | null>(null);
  const [resLocked, setResLocked] = useState<boolean>(false);

  const [lbGame, setLbGame] = useState<string>('');
  const [lbLevel, setLbLevel] = useState<number>(0);

  const [loginMsg, setLoginMsg] = useState<string>('');
  const [username, setUsername] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [showPw, setShowPw] = useState<boolean>(false);
  const [loginBusy, setLoginBusy] = useState<boolean>(false);

  const [search, setSearch] = useState<string>('');

  // Slow-server wake banner subscription
  useEffect(() => subscribeWake(setWaking), []);

  // Apply persisted accessibility preferences globally.
  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('mr-large-text', prefs.largeText);
    root.classList.toggle('mr-high-contrast', prefs.highContrast);
    root.classList.toggle('mr-reduced-motion', prefs.reducedMotion);
  }, [prefs.largeText, prefs.highContrast, prefs.reducedMotion]);

  // Scroll to top on major view change
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [view, activeGroupId, activeGameId]);

  // Safety unlock timer on result screen (1.5s like original)
  useEffect(() => {
    if (view !== 'res') return;
    setResLocked(true);
    const t = window.setTimeout(() => setResLocked(false), 1500);
    return () => window.clearTimeout(t);
  }, [view, result]);

  // Auto-hide floating badge toast
  useEffect(() => {
    if (!toastBadge) return;
    const t = window.setTimeout(() => setToastBadge(null), 4000);
    return () => window.clearTimeout(t);
  }, [toastBadge]);

  const loadUserProfile = useCallback(async (userId: string) => {
    if (!sb) return;
    let p: { name?: string; avatar?: string } | null = null;
    try {
      const res = await sb.from('profiles').select('name,avatar').eq('id', userId).single();
      p = res.data as { name?: string; avatar?: string } | null;
    } catch {
      p = null;
    }
    const nextBest: Record<string, number> = {};
    const nextWk: Record<string, number> = {};
    try {
      const { data } = await sb.rpc('my_scores');
      ((data as ScoreRow[]) || []).forEach((r) => {
        const key = `${r.game}_${r.level}`;
        if (r.weekly) nextWk[key] = r.score;
        else nextBest[key] = r.score;
      });
    } catch {
      // ignore fetch error
    }
    setMe({ id: userId, name: p?.name || 'Elev', e: p?.avatar || '🦊' });
    setBest(nextBest);
    setWk(nextWk);
    setProgress(loadProgress(userId));
  }, []);

  // Restore existing Supabase session on boot
  useEffect(() => {
    let active = true;
    const init = async () => {
      try {
        if (sb) {
          const { data } = await sb.auth.getSession();
          if (data.session && active) {
            await net(loadUserProfile(data.session.user.id));
          }
        }
      } catch {
        // continue as guest
      } finally {
        if (active) setView('home');
      }
    };
    init();
    return () => {
      active = false;
    };
  }, [loadUserProfile]);

  const weeklyPoints = useMemo(
    () =>
      Math.round(
        Object.entries(wk).reduce(
          (acc, [k, v]) => acc + v * (LV[+k.split('_')[1]] || LV[1]).m,
          0
        )
      ),
    [wk]
  );

  const freeLevelsDone = useMemo(
    () =>
      FREE_IDS.reduce(
        (acc, id) => acc + [0, 1, 2, 3].filter((l) => (best[`${id}_${l}`] || 0) > 0).length,
        0
      ),
    [best]
  );

  const earnedStars = useMemo(() => countAllStars(best, !me), [best, me]);
  const maxStars = (me ? GAMES.filter((g) => g.grp !== 'online').length : FREE_IDS.length) * 12;

  const streak = useMemo(
    () => getStreakInfo(progress.activeDays, new Date(), progress.bestStreak),
    [progress.activeDays, progress.bestStreak]
  );
  const dailyMissions = useMemo(
    () => getDailyMissions(progress, Boolean(me)),
    [progress, me]
  );
  const dailyMissionsDone = dailyMissions.filter((m) => m.done).length;
  const featuredMission = dailyMissions[0];

  const favoriteGames = useMemo(
    () =>
      progress.favorites
        .map((id) => GAME_MAP[id])
        .filter((g): g is GameDef => Boolean(g && (me || isFreeGame(g.id)))),
    [progress.favorites, me]
  );

  const toggleSound = () => {
    const next = !soundOn;
    sfx.setEnabled(next);
    setSoundOn(next);
  };

  const toggleVibrate = () => {
    const next = !vibrateOn;
    sfx.setVibrateEnabled(next);
    setVibrateOn(next);
  };

  const toggleCountdown = () => {
    sfx.tap();
    setPrefs((prev) => {
      const next = { ...prev, countdown: !prev.countdown };
      savePrefs(next);
      return next;
    });
  };

  const toggleAccessibilityPref = (key: 'largeText' | 'highContrast' | 'reducedMotion') => {
    sfx.tap();
    setPrefs((prev) => {
      const next = { ...prev, [key]: !prev[key] };
      savePrefs(next);
      return next;
    });
  };

  const toggleFavorite = (gameId: string) => {
    sfx.tap();
    setProgress((prev) => {
      const exists = prev.favorites.includes(gameId);
      const favorites = exists
        ? prev.favorites.filter((id) => id !== gameId)
        : [gameId, ...prev.favorites].slice(0, 6);
      const next = { ...prev, favorites };
      saveProgress(me?.id ?? null, next);
      return next;
    });
  };

  const openLogin = useCallback((msg = '') => {
    setLoginMsg(msg);
    setLoginBusy(false);
    setView('login');
  }, []);

  const handleSignOut = async () => {
    sfx.tap();
    try {
      if (sb) await sb.auth.signOut();
    } catch {
      // ignore
    }
    setMe(null);
    setBest(loadGuest().best);
    setWk({});
    setProgress(loadProgress(null));
    setQuickWorkout(null);
    setSearch('');
    setView('home');
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const u = username.trim();
    const p = password;
    if (!u || !p || loginBusy) return;
    if (!sb) {
      setLoginMsg(tr('Platforma nu e conectată la baza de date.'));
      return;
    }
    sfx.tap();
    setLoginBusy(true);
    setLoginMsg('');
    try {
      const email = u.includes('@') ? u : u.toLowerCase() + MAIL_DOMAIN;
      const { data, error } = await net(sb.auth.signInWithPassword({ email, password: p }));
      if (error || !data.user) throw error || new Error('Invalid credentials');
      await net(loadUserProfile(data.user.id));
      setPassword('');
      sfx.record();
      setView('home');
    } catch {
      sfx.bad();
      setLoginMsg(tr('Nume sau parolă greșite.'));
      setLoginBusy(false);
    }
  };

  const openLeaderboard = () => {
    sfx.tap();
    if (!me) return openLogin(tr('Clasamentul e pentru conturi. Conectează-te.'));
    if (!sb) return openLogin(tr('Platforma nu e conectată la baza de date.'));
    setView('lb');
  };

  const openGroup = (id: GroupDef['id']) => {
    sfx.tap();
    setActiveGroupId(id);
    setView('grp');
  };

  const openPick = (id: string) => {
    sfx.tap();
    if (!me && !isFreeGame(id)) {
      return openLogin(LOCKMSG);
    }
    if (id === 'chess') {
      setView('chess');
      return;
    }
    if (id === 'dame') {
      setView('dame');
      return;
    }
    if (id === 'duel') {
      setView('duel');
      return;
    }
    setActiveGameId(id);
    setView('pick');
  };

  const startGame = (id: string, lv: number) => {
    sfx.tap();
    if (!me && !isFreeGame(id)) {
      return openLogin(LOCKMSG);
    }
    setActiveGameId(id);
    setActiveLevel(lv);
    setPlayNonce((n) => n + 1);
    setView('game');
  };

  const startQuickWorkout = () => {
    const gameIds = me ? ['calc', 'odd', 'green'] : ['calc', 'flash', 'read'];
    setQuickWorkout({ gameIds, index: 0 });
    startGame(gameIds[0], 0);
  };

  const continueQuickWorkout = () => {
    if (!quickWorkout) return;
    const nextIndex = quickWorkout.index + 1;
    if (nextIndex >= quickWorkout.gameIds.length) {
      setQuickWorkout(null);
      setView('games');
      sfx.record();
      return;
    }
    const nextGameId = quickWorkout.gameIds[nextIndex];
    setQuickWorkout({ ...quickWorkout, index: nextIndex });
    startGame(nextGameId, 0);
  };

  const handleSpecialWin = useCallback(
    (kind: 'board' | 'duel') => {
      setProgress((prev) => {
        const { next, newBadges } = applySpecialWin(prev, best, kind);
        saveProgress(me?.id ?? null, next);
        if (newBadges.length > 0) {
          sfx.badge();
          setToastBadge(newBadges[0]);
        }
        return next;
      });
    },
    [best, me]
  );

  const handleReadingResult = useCallback(
    (res: ReadingResult, level: number) => {
      setProgress((prev) => {
        const { next, newBadges } = applyReadingResult(prev, best, { speed: res.speed, level });
        saveProgress(me?.id ?? null, next);
        if (newBadges.length > 0) {
          sfx.badge();
          setToastBadge(newBadges[0]);
        }
        return next;
      });
    },
    [best, me]
  );

  const handleGameEnd = useCallback(
    (score: number, meta: RoundMeta) => {
      const game = GAME_MAP[activeGameId];
      if (!game) return;
      const key = `${game.id}_${activeLevel}`;
      const oldBest = best[key] || 0;
      const isRec = score > oldBest && score > 0;
      const newBest = Math.max(oldBest, score);

      const updatedBest = score > oldBest ? { ...best, [key]: score } : best;
      if (score > oldBest) {
        setBest(updatedBest);
        if (!me) saveGuest(updatedBest);
      }

      if (score > (wk[key] || 0)) {
        setWk((prev) => ({ ...prev, [key]: score }));
      }

      if (me && sb) {
        sb.rpc('submit_score', {
          g: game.id,
          lv: activeLevel,
          sc: Math.min(score, 2000),
        }).then(
          (r) => {
            if (r.error) console.error(r.error);
          },
          () => {}
        );
      }

      const progRes = applyRoundProgress(progress, updatedBest, {
        gameId: game.id,
        level: activeLevel,
        score,
        isRecord: isRec,
        meta,
        hasAccount: Boolean(me),
      });
      setProgress(progRes.next);
      saveProgress(me?.id ?? null, progRes.next);

      const messages =
        isRec && !oldBest
          ? ['Un început grozav! Primul tău rezultat la acest nivel e salvat. 🌟']
          : isRec
          ? ['Bravo, campionule! Ai doborât recordul! 🎉', 'Uimitor! Devii tot mai rapid! 🚀']
          : score === 0
          ? ['Nicio problemă, prima încercare e de încălzire. Mai încearcă! 🌈']
          : score >= oldBest * 0.8
          ? ['Aproape! Încă puțin și bați recordul! 💪']
          : ['Bine jucat! Cu exercițiu devii tot mai rapid! ⭐', 'Ești pe drumul cel bun, continuă! 😊'];

      if (progRes.newBadges.length > 0) sfx.badge();
      else if (isRec) sfx.record();
      else sfx.finish();

      setResult({
        game,
        level: activeLevel,
        score,
        oldBest,
        newBest,
        stars: progRes.stars,
        isRecord: isRec,
        message: messages[rnd(0, messages.length - 1)],
        meta,
        newBadges: progRes.newBadges,
        completedMissions: progRes.completedMissionsNow,
      });
      setView('res');
    },
    [activeGameId, activeLevel, best, me, progress, wk]
  );

  const searchResults = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return [];
    const norm = (s: string) =>
      s
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '');
    const nq = norm(q);
    return GAMES.filter((g) => norm(g.n).includes(nq) || norm(g.d).includes(nq));
  }, [search]);

  const activeGame = GAME_MAP[activeGameId] || GAMES[0];
  const activeGroup = GROUPS.find((g) => g.id === activeGroupId) || GROUPS[0];

  const nextStarHint = useMemo(() => {
    if (!result || result.stars >= 3) return null;
    const [s1, s2, s3] = getStarThresholds(result.game.id, result.level);
    const needed = result.stars === 0 ? s1 : result.stars === 1 ? s2 : s3;
    const diff = needed - result.score;
    if (diff <= 0) return null;
    return { diff, nextCount: result.stars + 1 };
  }, [result]);

  return (
    <div data-lang={lang} className="min-h-screen relative">
      {/* Soft pastel decorative background blobs */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden -z-10" aria-hidden="true">
        <div className="absolute -top-20 -left-16 w-72 h-72 rounded-full bg-[var(--h-ffd98a)]/30 blur-3xl" />
        <div className="absolute top-1/3 -right-20 w-72 h-72 rounded-full bg-[var(--h-ff9aa8)]/25 blur-3xl" />
        <div className="absolute -bottom-24 left-1/4 w-80 h-80 rounded-full bg-[var(--h-9fd4ff)]/25 blur-3xl" />
      </div>

      {/* Floating badge unlock toast (for Chess / Dame / Duel wins) */}
      {toastBadge && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 w-[92%] max-w-[380px] anim-fade-up">
          <div
            className="rounded-2xl p-3 border-2 shadow-xl flex items-center gap-3"
            style={{
              backgroundColor: toastBadge.color,
              borderColor: toastBadge.lip,
            }}
          >
            <span className="text-3xl leading-none">{toastBadge.e}</span>
            <div className="flex-1 min-w-0">
              <div className="text-[11px] font-extrabold uppercase tracking-wide text-[var(--h-7a5200)]">
                {tr('✨ Insignă nouă deblocată!')}
              </div>
              <div className="text-base font-extrabold text-[var(--h-253358)] truncate">
                {tr(toastBadge.n)}
              </div>
            </div>
            <button
              type="button"
              onClick={() => setToastBadge(null)}
              className="text-[var(--h-253358)]/60 hover:text-[var(--h-253358)] p-1 cursor-pointer"
              aria-label={tr('Închide')}
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Slow server wake-up banner */}
      {waking && (
        <div className="sticky top-0 z-50 bg-[var(--h-fff3bf)] text-[var(--h-5c4a00)] border-b-2 border-[var(--h-f5c542)] text-center py-2.5 px-4 text-sm font-extrabold shadow-sm">
          {tr('⏳ Se pornește serverul… poate dura până la 30 de secunde. Te rugăm să aștepți.')}
        </div>
      )}

      <main className="max-w-[540px] mx-auto px-3.5 py-3.5 sm:py-5">
        {/* ==================== LOADING ==================== */}
        {view === 'loading' && (
          <div className="flex flex-col items-center justify-center min-h-[65vh] text-center">
            <FestiveLights className="w-full h-5 max-w-[220px] mx-auto mb-7" />
            <BrainMascot size={78} className="anim-float mb-3" />
            <p className="grad-title text-lg font-extrabold text-[var(--h-253358)]">{tr('Mintea Rapidă')}</p>
            <p className="font-body text-sm text-[var(--h-5b6a91)] mt-1">{tr('Se încarcă jocurile… 🎄')}</p>
          </div>
        )}

        {/* ==================== HOME ==================== */}
        {view === 'home' && (
          <div className="anim-fade-up">
            {/* Header Bar */}
            <header className="flex items-center justify-between gap-2 mb-3.5">
              <button
                type="button"
                onClick={() => {
                  sfx.tap();
                  setView('prog');
                }}
                className="toy-btn flex items-center gap-2 bg-card/95 rounded-2xl px-3 py-1.5 border-2 border-[var(--h-bfe2f5)] shadow-[0_3px_0_var(--h-8ec5e8)] min-w-0"
                title={tr('Vezi progresul și insignele')}
              >
                <span className="relative text-xl leading-none shrink-0">
                  {me ? me.e : '👤'}
                  {dailyMissionsDone < dailyMissions.length && (
                    <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-[var(--h-26cc6b)] ring-2 ring-card" />
                  )}
                </span>
                <span className="flex flex-wrap items-center gap-x-2 gap-y-1 min-w-0">
                  <span className="font-extrabold text-[var(--h-253358)] text-sm sm:text-base leading-tight break-words">
                    {me ? me.name : tr('Oaspete')}
                  </span>
                  {streak.current > 0 && (
                    <span className="inline-flex items-center gap-0.5 text-[11px] font-extrabold bg-[var(--h-ffedd5)] text-[var(--h-c2410c)] px-1.5 py-0.5 rounded-full shrink-0">
                      <Flame className="w-3 h-3 fill-[var(--h-f97316)] text-[var(--h-ea580c)]" />
                      {streak.current}
                    </span>
                  )}
                </span>
              </button>

              <div className="flex items-center gap-1.5 shrink-0">
                {!me && (
                  <button
                    type="button"
                    onClick={() => {
                      sfx.tap();
                      openLogin('');
                    }}
                    className="toy-btn rounded-2xl bg-[var(--h-e23b48)] text-white font-extrabold px-3.5 h-11 shadow-[0_3px_0_var(--h-b32733)] text-sm"
                  >
                    {tr('Intră')}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    sfx.tap();
                    setMenuOpen((v) => !v);
                  }}
                  className="toy-btn toy-icon-btn"
                  aria-label={tr('Meniu')}
                  aria-expanded={menuOpen}
                >
                  <Menu className="w-5 h-5 text-[var(--h-253358)]" />
                </button>
              </div>
            </header>

            {/* Meniu compact (☰): utilitare mutate din bara de sus */}
            {menuOpen && (
              <>
                <button
                  type="button"
                  className="fixed inset-0 z-40 cursor-default"
                  aria-label={tr('Închide')}
                  onClick={() => setMenuOpen(false)}
                />
                <div className="relative z-50 -mt-1 mb-3.5 flex justify-end anim-fade-up">
                  <div className="w-[262px] bg-card/95 rounded-3xl border-2 border-[var(--h-bfe2f5)] shadow-[0_5px_0_var(--h-8ec5e8)] p-2.5 space-y-2">
                    <button
                      type="button"
                      onClick={() => {
                        sfx.tap();
                        setMenuOpen(false);
                        openLeaderboard();
                      }}
                      className="w-full flex items-center gap-2.5 bg-[var(--h-f6fbff)] rounded-2xl px-3 py-2.5 border border-[var(--h-d3eaf8)] cursor-pointer text-left font-extrabold text-sm text-[var(--h-253358)]"
                    >
                      <Trophy className="w-4 h-4 shrink-0 text-[var(--h-e69500)]" />
                      {tr('Clasament')}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        sfx.tap();
                        toggleSound();
                      }}
                      className="w-full flex items-center gap-2.5 bg-[var(--h-f6fbff)] rounded-2xl px-3 py-2.5 border border-[var(--h-d3eaf8)] cursor-pointer text-left font-extrabold text-sm text-[var(--h-253358)]"
                    >
                      {soundOn ? (
                        <Volume2 className="w-4 h-4 shrink-0 text-[var(--h-19a352)]" />
                      ) : (
                        <VolumeX className="w-4 h-4 shrink-0 text-[var(--h-93a3c4)]" />
                      )}
                      <span className="flex-1">{tr('Sunet')}</span>
                      <span className={`text-[11px] font-extrabold px-2 py-0.5 rounded-full ${soundOn ? 'bg-[var(--h-26cc6b)] text-white' : 'bg-[var(--h-d8e3f0)] text-[var(--h-5b6a91)]'}`}>
                        {soundOn ? tr('Pornit') : tr('Oprit')}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        sfx.tap();
                        setLang(lang === 'ro' ? 'ru' : 'ro');
                      }}
                      className="w-full flex items-center gap-2.5 bg-[var(--h-f6fbff)] rounded-2xl px-3 py-2.5 border border-[var(--h-d3eaf8)] cursor-pointer text-left font-extrabold text-sm text-[var(--h-253358)]"
                    >
                      <span className="w-4 text-center shrink-0">🌐</span>
                      <span className="flex-1">{tr('Limba')}</span>
                      <span className="text-[11px] font-extrabold px-2 py-0.5 rounded-full bg-[var(--h-e0e7ff)] text-[var(--h-253358)]">
                        {lang === 'ro' ? 'RO' : 'RU'}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        sfx.tap();
                        const next = !isDarkTheme();
                        applyTheme(next);
                        setDarkTheme(next);
                      }}
                      className="w-full flex items-center gap-2.5 bg-[var(--h-f6fbff)] rounded-2xl px-3 py-2.5 border border-[var(--h-d3eaf8)] cursor-pointer text-left font-extrabold text-sm text-[var(--h-253358)]"
                    >
                      {darkTheme ? (
                        <Moon className="w-4 h-4 shrink-0 text-[var(--h-8397bb)]" />
                      ) : (
                        <Sun className="w-4 h-4 shrink-0 text-[var(--h-e69500)]" />
                      )}
                      <span className="flex-1">{tr('Tema')}</span>
                      <span className="text-[11px] font-extrabold px-2 py-0.5 rounded-full bg-[var(--h-d8e3f0)] text-[var(--h-5b6a91)]">
                        {darkTheme ? '🌙' : '☀️'}
                      </span>
                    </button>
                    {me && (
                      <button
                        type="button"
                        onClick={() => {
                          sfx.tap();
                          setMenuOpen(false);
                          handleSignOut();
                        }}
                        className="w-full flex items-center gap-2.5 bg-[var(--h-f6fbff)] rounded-2xl px-3 py-2.5 border border-[var(--h-d3eaf8)] cursor-pointer text-left font-extrabold text-sm text-[var(--h-c22e3f)]"
                      >
                        <LogOut className="w-4 h-4 shrink-0" />
                        {tr('Ieși din cont')}
                      </button>
                    )}
                  </div>
                </div>
              </>
            )}

            {/* Cheerful Hero Banner */}
            <section className="relative bg-card/95 rounded-[26px] p-4 pt-9 border-2 border-[var(--h-bfe2f5)] shadow-[0_6px_0_var(--h-8ec5e8)] mb-3.5 overflow-hidden">
              <FestiveLights className="absolute top-0 left-3 right-3 h-5" />
              <div className="flex items-center gap-3.5">
                <BrainMascot size={62} className="shrink-0 anim-float" />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h1 className="grad-title text-[26px] font-extrabold leading-tight text-[var(--h-e23b48)] m-0">
                      {tr('Mintea Rapidă')}
                    </h1>
                    <span className="inline-flex items-center gap-1 text-[10px] font-extrabold uppercase tracking-wide bg-[var(--h-e23b48)] text-white px-2 py-0.5 rounded-full">
                      {tr('❄️ Sărbători fericite!')}
                    </span>
                  </div>
                  {me ? (
                    <div className="flex flex-wrap items-center gap-1.5 mt-1">
                      <span className="inline-flex items-center gap-1 text-xs font-extrabold bg-[var(--h-fff4c2)] text-[var(--h-7a5200)] border border-[var(--h-f5cf5b)] px-2.5 py-0.5 rounded-full">
                        <Sparkles className="w-3.5 h-3.5" />
                        {weeklyPoints} {tr('pct săpt. asta')}
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs font-extrabold bg-[var(--h-fef9c3)] text-[var(--h-854d0e)] px-2.5 py-0.5 rounded-full">
                        ⭐ {earnedStars}/{maxStars}
                      </span>
                    </div>
                  ) : (
                    <p className="font-body text-[13px] text-[var(--h-4a5a82)] leading-snug mt-0.5 mb-0">
                      {tr('Primele')} <b>{tr('4 jocuri')}</b> {tr('sunt libere. Celelalte')} <b>{GAMES.length - 4}</b> {tr('se\n                      deschid cu un cont.')}
                    </p>
                  )}
                </div>
              </div>

              {!me && (
                <div className="mt-3 pt-3 border-t border-[var(--h-d9edfb)] space-y-2">
                  <div className="flex items-center justify-between text-xs font-bold text-[var(--h-5b6a91)]">
                    <span>{tr('Progres jocuri libere')}</span>
                    <span className="text-[var(--h-253358)] font-extrabold inline-flex items-center gap-2">
                      <span>{freeLevelsDone}/16 {tr('niveluri')}</span>
                      <span className="text-[var(--h-a16207)]">⭐ {earnedStars}/48</span>
                    </span>
                  </div>
                  <div className="h-2.5 rounded-full bg-[var(--h-eaf4fd)] overflow-hidden border border-[var(--h-cfe8f8)]">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{
                        width: `${Math.max(earnedStars > 0 ? 6 : 0, (earnedStars / 48) * 100)}%`,
                        background: 'linear-gradient(90deg,var(--h-26cc6b),var(--h-ffd43b),var(--h-e23b48))',
                      }}
                    />
                  </div>
                </div>
              )}
            </section>

            {/* Categorii principale: Jocuri / Teste / Cursuri */}
            <div className="grid gap-3.5 mb-2">
              <button
                type="button"
                onClick={() => {
                  sfx.tap();
                  setView('games');
                }}
                className="toy-btn w-full flex items-center gap-3 text-left bg-card/95 rounded-[22px] p-3.5 border-2 border-[var(--h-bfe2f5)] shadow-[0_5px_0_var(--h-8ec5e8)]"
              >
                <span className="w-14 h-14 rounded-2xl bg-[var(--h-ffe6f0)] flex items-center justify-center text-[30px] leading-none shrink-0">
                  🎮
                </span>
                <span className="min-w-0 flex-1">
                  <b className="block text-[17px] font-extrabold text-[var(--h-253358)] leading-tight">
                    {tr('Jocuri')}
                  </b>
                  <small className="block font-body text-[12px] text-[var(--h-4a5a82)] leading-snug">
                    {GAMES.length} {tr('de jocuri de logică, memorie și atenție · clasamente și insigne')}
                  </small>
                </span>
                <ChevronRight className="w-5 h-5 text-[var(--h-8397bb)] shrink-0" />
              </button>

              <button
                type="button"
                onClick={() => {
                  sfx.tap();
                  setView('tests');
                }}
                className="toy-btn w-full flex items-center gap-3 text-left bg-card/95 rounded-[22px] p-3.5 border-2 border-[var(--h-bfe2f5)] shadow-[0_5px_0_var(--h-8ec5e8)]"
              >
                <span className="w-14 h-14 rounded-2xl bg-[var(--h-eaf5ff)] flex items-center justify-center text-[30px] leading-none shrink-0">
                  📖
                </span>
                <span className="min-w-0 flex-1">
                  <b className="block text-[17px] font-extrabold text-[var(--h-253358)] leading-tight">
                    {tr('Teste')}
                  </b>
                  <small className="block font-body text-[12px] text-[var(--h-4a5a82)] leading-snug">
                    {tr('Teste viteză de citire și alte surprize · răsfoiește gratuit')}
                  </small>
                </span>
                {me ? (
                  <span className="text-[11px] font-extrabold bg-[var(--h-e23b48)] text-white px-2.5 py-1 rounded-full shrink-0">
                    {tr('Nou')}
                  </span>
                ) : (
                  <span className="text-[11px] font-extrabold bg-[var(--h-fff0d6)] text-[var(--h-7a5200)] px-2.5 py-1 rounded-full border border-[var(--h-f0b653)] shrink-0">
                    {tr('👀 Previzualizare')}
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={() => {
                  sfx.tap();
                  setView('cursuri');
                }}
                className="toy-btn w-full flex items-center gap-3 text-left bg-card/95 rounded-[22px] p-3.5 border-2 border-[var(--h-bfe2f5)] shadow-[0_5px_0_var(--h-8ec5e8)]"
              >
                <span className="w-14 h-14 rounded-2xl bg-[var(--h-fff4c2)] flex items-center justify-center text-[30px] leading-none shrink-0">
                  🎓
                </span>
                <span className="min-w-0 flex-1">
                  <b className="block text-[17px] font-extrabold text-[var(--h-253358)] leading-tight">
                    {tr('Cursuri')}
                  </b>
                  <small className="block font-body text-[12px] text-[var(--h-4a5a82)] leading-snug">
                    {tr('Lecții și exerciții captivante pentru copii')}
                  </small>
                </span>
                <span className="text-[11px] font-extrabold bg-[var(--h-fff0d6)] text-[var(--h-7a5200)] px-2.5 py-1 rounded-full border border-[var(--h-f0b653)] shrink-0">
                  {tr('În curând')}
                </span>
              </button>
            </div>

            <FooterLinks
              onTerms={() => setView('terms')}
              onPrivacy={() => setView('privacy')}
              onReport={() => setView('report')}
            />
          </div>
        )}

        {/* ==================== GAMES HUB ==================== */}
        {view === 'games' && (
          <div className="anim-fade-up">
            <header className="flex items-center justify-between gap-2 mb-3">
              <button
                type="button"
                className="toy-btn toy-icon-btn"
                onClick={() => {
                  sfx.tap();
                  setView('home');
                }}
                aria-label={tr('Înapoi')}
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <h1 className="text-xl font-extrabold text-[var(--h-253358)] m-0">{tr('🎮 Jocuri')}</h1>
              <span className="text-xs font-extrabold bg-card px-2.5 py-1.5 rounded-xl border-2 border-[var(--h-bfe2f5)] text-[var(--h-5b6a91)]">
                {GAMES.length}
              </span>
            </header>

            {/* Compact Daily Challenge Card */}
            {featuredMission && (
              <section
                className={`rounded-3xl p-3.5 mb-4 border-2 flex items-center justify-between gap-3 ${
                  dailyMissionsDone === dailyMissions.length
                    ? 'bg-[var(--h-e6fced)] border-[var(--h-65d191)] shadow-[0_4px_0_var(--h-46bc70)]'
                    : 'bg-gradient-to-r from-[var(--h-fff3c4)] via-[var(--h-ffe6f0)] to-[var(--h-e4f3ff)] border-[var(--h-bfe2f5)] shadow-[0_4px_0_var(--h-8ec5e8)]'
                }`}
              >
                <button
                  type="button"
                  onClick={() => {
                    sfx.tap();
                    setView('prog');
                  }}
                  className="flex items-center gap-3 text-left min-w-0 flex-1 cursor-pointer bg-transparent border-0 p-0"
                >
                  <span className="w-11 h-11 rounded-2xl bg-card/85 flex items-center justify-center text-2xl shrink-0 shadow-sm">
                    {dailyMissionsDone === dailyMissions.length ? '🎉' : featuredMission.e}
                  </span>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="text-[11px] font-extrabold uppercase tracking-wide text-[var(--h-e23b48)]">
                        {tr('Provocarea zilei')}
                      </span>
                      <span className="text-[10.5px] font-extrabold bg-card/80 text-[var(--h-253358)] px-2 py-0.5 rounded-full">
                        {dailyMissionsDone}/{dailyMissions.length} {tr('misiuni')}
                      </span>
                    </div>
                    <p className="text-sm font-extrabold text-[var(--h-253358)] truncate m-0 mt-0.5">
                      {dailyMissionsDone === dailyMissions.length
                        ? 'Toate misiunile de azi sunt gata!'
                        : featuredMission.done
                        ? 'Vezi celelalte misiuni ale zilei →'
                        : featuredMission.title}
                    </p>
                  </div>
                </button>

                {!featuredMission.done && featuredMission.gameId ? (
                  <button
                    type="button"
                    onClick={() => startGame(featuredMission.gameId!, featuredMission.level ?? 0)}
                    className="toy-btn shrink-0 inline-flex items-center gap-1 bg-[var(--h-e23b48)] text-white font-extrabold text-xs px-3.5 py-2.5 rounded-2xl shadow-[0_3px_0_var(--h-b32733)]"
                  >
                    <Play className="w-3.5 h-3.5 fill-current" />
                    {tr('Joacă')}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      sfx.tap();
                      setView('prog');
                    }}
                    className="toy-btn shrink-0 inline-flex items-center gap-1 bg-card text-[var(--h-253358)] font-extrabold text-xs px-3 py-2 rounded-2xl border-2 border-[var(--h-bfe2f5)] shadow-[0_2px_0_var(--h-8ec5e8)]"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 text-[var(--h-19a352)]" />
                    {tr('Trofee')}
                  </button>
                )}
              </section>
            )}

            {/* Short, guided practice session */}
            <section className="bg-[var(--h-eaf5ff)] rounded-3xl p-4 mb-4 border-2 border-[var(--h-a8d8fc)] shadow-[0_4px_0_var(--h-6aaee3)] flex items-center gap-3">
              <span className="w-12 h-12 rounded-2xl bg-card flex items-center justify-center text-2xl shrink-0 shadow-sm">
                🧩
              </span>
              <div className="min-w-0 flex-1">
                <h2 className="text-base font-extrabold text-[var(--h-253358)] m-0">{tr('Antrenament rapid')}</h2>
                <p className="font-body text-xs text-[var(--h-3c4c73)] m-0 leading-snug">
                  {tr('3 jocuri, câte un nivel. Obiectivul: termină toate rundele — nu ai nevoie de record!')}
                </p>
              </div>
              <button
                type="button"
                onClick={startQuickWorkout}
                className="toy-btn shrink-0 rounded-2xl bg-[var(--h-3478c9)] text-white font-extrabold text-xs px-3.5 py-2.5 shadow-[0_3px_0_var(--h-245a9b)]"
              >
                {tr('Începe')}
              </button>
            </section>

            {/* WhatsApp Access CTA for guests */}
            {!me && (
              <a
                href={WA_ACCESS_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="toy-wa flex items-center justify-center gap-2 py-3.5 px-4 text-[15px] mb-5"
              >
                <MessageCircle className="w-5 h-5 shrink-0" />
                <span>{tr('Vrei acces la toate jocurile? Scrie-mi pe WhatsApp')}</span>
              </a>
            )}

            {/* Quick Search for logged-in accounts (43 games!) */}
            {me && (
              <div className="relative mb-4">
                <Search className="w-4 h-4 text-[var(--h-8397bb)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder={tr('Caută un joc (ex: șah, ceas, zaruri)…')}
                  className="w-full rounded-2xl border-2 border-[var(--h-bfe2f5)] bg-card/95 pl-10 pr-10 py-2.5 text-sm font-bold text-[var(--h-253358)] placeholder:text-[var(--h-94a4c2)] focus:outline-none focus:border-[var(--h-e23b48)] shadow-[0_3px_0_var(--h-8ec5e8)]"
                />
                {search && (
                  <button
                    type="button"
                    onClick={() => setSearch('')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--h-8397bb)] hover:text-[var(--h-253358)] cursor-pointer"
                    aria-label={tr('Șterge căutarea')}
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
            )}

            {/* Search results mode */}
            {me && search.trim() ? (
              <div>
                <p className="font-body text-xs font-bold text-[var(--h-5b6a91)] mb-2.5 px-1">
                  {searchResults.length}{' '}
                  {searchResults.length === 1 ? 'joc găsit' : 'jocuri găsite'}
                </p>
                {searchResults.length ? (
                  <div className="grid grid-cols-2 gap-3">
                    {searchResults.map((g) => (
                      <GameCard
                        key={g.id}
                        game={g}
                        best={best}
                        isFav={progress.favorites.includes(g.id)}
                        onClick={() => openPick(g.id)}
                      />
                    ))}
                  </div>
                ) : (
                  <div className="bg-card/90 rounded-3xl p-6 text-center border-2 border-[var(--h-bfe2f5)] text-[var(--h-5b6a91)]">
                    <div className="text-3xl mb-1">🔍</div>
                    <p className="font-bold">{tr('Nu am găsit niciun joc cu „')}{search}”.</p>
                  </div>
                )}
              </div>
            ) : (
              <>
                {/* Favorite pinned games (when user has pinned any) */}
                {favoriteGames.length > 0 && (
                  <div className="mb-5">
                    <div className="flex items-center justify-between px-1 mb-2">
                      <h2 className="text-base font-extrabold text-[var(--h-253358)] m-0 flex items-center gap-1.5">
                        <Heart className="w-4 h-4 fill-[var(--h-e2485c)] text-[var(--h-e2485c)]" />
                        {tr('Preferatele mele')}
                      </h2>
                    </div>
                    <div className="flex gap-2 overflow-x-auto pb-1.5 -mx-1 px-1">
                      {favoriteGames.map((g) => (
                        <button
                          key={g.id}
                          type="button"
                          onClick={() => openPick(g.id)}
                          className="toy-btn shrink-0 flex items-center gap-2 rounded-2xl px-3.5 py-2 border-0 font-extrabold text-sm text-[var(--h-253358)]"
                          style={{
                            backgroundColor: g.color,
                            boxShadow: `0 4px 0 ${g.lip}`,
                          }}
                        >
                          <span className="text-xl leading-none">{g.e}</span>
                          <span>{tr(g.n)}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* 4 Free Games */}
                <div className="flex items-center justify-between px-1 mb-2">
                  <h2 className="text-lg font-extrabold text-[var(--h-253358)] m-0 flex items-center gap-1.5">
                    <span>🌟</span> {tr('Jocuri libere')}
                  </h2>
                  <span className="text-xs font-extrabold bg-card/80 text-[var(--h-19a352)] border border-[var(--h-b4f0ca)] px-2.5 py-0.5 rounded-full">
                    {tr('4 gratuite')}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-3 mb-6">
                  {GAMES.filter((g) => isFreeGame(g.id)).map((g) => (
                    <GameCard
                      key={g.id}
                      game={g}
                      best={best}
                      isFav={progress.favorites.includes(g.id)}
                      onClick={() => openPick(g.id)}
                    />
                  ))}
                </div>

                {/* 6 Account Game Categories */}
                <div className="flex items-center justify-between px-1 mb-2">
                  <h2 className="text-lg font-extrabold text-[var(--h-253358)] m-0 flex items-center gap-1.5">
                    {me ? (
                      <Unlock className="w-4 h-4 text-[var(--h-19a352)]" />
                    ) : (
                      <Lock className="w-4 h-4 text-[var(--h-8397bb)]" />
                    )}
                    {tr('Jocuri cu cont')}
                  </h2>
                  <span className="text-xs font-bold text-[var(--h-5b6a91)]">
                    {GAMES.length - FREE_IDS.length} {tr('jocuri · 6 categorii')}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  {GROUPS.map((grp) => {
                    const count = GAMES.filter((g) => g.grp === grp.id).length;
                    return (
                      <button
                        key={grp.id}
                        type="button"
                        onClick={() => openGroup(grp.id)}
                        className={`toy-btn game-card group min-h-[138px] ${
                          me ? '' : 'game-card-locked'
                        }`}
                        style={
                          { '--card-bg': grp.color, '--card-lip': grp.lip } as React.CSSProperties
                        }
                      >
                        <span
                          className="pointer-events-none absolute -top-5 -right-5 w-16 h-16 rounded-full bg-card/30 transition-transform group-hover:scale-110"
                          aria-hidden="true"
                        />
                        <div className="flex items-start justify-between w-full mb-1 relative">
                          <span className="text-[32px] leading-none">{grp.e}</span>
                          {!me && (
                            <span className="w-7 h-7 rounded-full bg-card/80 flex items-center justify-center text-[var(--h-4a5a82)] shadow-sm">
                              <Lock className="w-3.5 h-3.5" />
                            </span>
                          )}
                        </div>
                        <b className="text-[17px] font-extrabold leading-tight text-[var(--h-253358)] relative">
                          {tr(grp.n)}
                        </b>
                        <small className="font-body text-[12px] text-[var(--h-253358)]/80 relative mb-2">
                          {tr(grp.desc)}
                        </small>
                        <span className="mt-auto inline-block self-start text-[11.5px] font-extrabold bg-card/70 text-[var(--h-253358)] px-2.5 py-0.5 rounded-full relative">
                          {count} {plural(count, ['joc', 'jocuri'], ['игра', 'игры', 'игр'])} {!me ? tr('· vezi lista') : ''}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </>
            )}
          </div>
        )}

        {/* ==================== TESTS HUB ==================== */}
        {view === 'tests' && (
          <div className="anim-fade-up">
            <header className="flex items-center justify-between gap-2 mb-3">
              <button
                type="button"
                className="toy-btn toy-icon-btn"
                onClick={() => {
                  sfx.tap();
                  setView('home');
                }}
                aria-label={tr('Înapoi')}
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <h1 className="text-xl font-extrabold text-[var(--h-253358)] m-0">{tr('📝 Teste')}</h1>
              <span className="text-xs font-extrabold bg-card px-2.5 py-1.5 rounded-xl border-2 border-[var(--h-bfe2f5)] text-[var(--h-5b6a91)]">
                {TEST_CATEGORIES.length}
              </span>
            </header>

            {!me && (
              <div className="bg-card/95 rounded-2xl p-3.5 border-2 border-[var(--h-bfe2f5)] shadow-[0_4px_0_var(--h-8ec5e8)] mb-4 text-center">
                <p className="font-body text-xs sm:text-sm text-[var(--h-3c4c73)] m-0">
                  {tr('👀 Aici poți răsfoi toate testele. Ca să începi un test, ai nevoie de un cont.')}
                </p>
              </div>
            )}

            <div className="grid grid-cols-2 gap-3">
              {TEST_CATEGORIES.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    sfx.tap();
                    if (!me) return openLogin(READING_LOCKMSG);
                    if (t.id === 'read-speed') setView('readtest');
                  }}
                  className={`toy-btn game-card group min-h-[138px] ${me ? '' : 'game-card-locked'}`}
                  style={{ '--card-bg': t.color, '--card-lip': t.lip } as React.CSSProperties}
                >
                  <span
                    className="pointer-events-none absolute -top-5 -right-5 w-16 h-16 rounded-full bg-card/30 transition-transform group-hover:scale-110"
                    aria-hidden="true"
                  />
                  <div className="flex items-start justify-between w-full mb-1 relative">
                    <span className="text-[32px] leading-none">{t.e}</span>
                    {!me && (
                      <span className="w-7 h-7 rounded-full bg-card/80 flex items-center justify-center text-[var(--h-4a5a82)] shadow-sm">
                        <Lock className="w-3.5 h-3.5" />
                      </span>
                    )}
                  </div>
                  <b className="text-[17px] font-extrabold leading-tight text-[var(--h-253358)] relative">
                    {tr(t.n)}
                  </b>
                  <small className="font-body text-[12px] text-[var(--h-253358)]/80 relative mb-2">
                    {tr(t.desc)}
                  </small>
                  <span className="mt-auto inline-block self-start text-[11.5px] font-extrabold bg-card/70 text-[var(--h-253358)] px-2.5 py-0.5 rounded-full relative">
                    {tr(t.meta)}
                  </span>
                </button>
              ))}
            </div>

            {!me && (
              <a
                href={WA_ACCESS_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="toy-wa flex items-center justify-center gap-2 py-3.5 px-4 mt-4 text-[15px]"
              >
                <MessageCircle className="w-5 h-5 shrink-0" />
                <span>{tr('Vrei acces la teste? Scrie-mi pe WhatsApp')}</span>
              </a>
            )}
          </div>
        )}

        {/* ==================== CURSURI ==================== */}
        {view === 'cursuri' && (
          <div className="anim-fade-up">
            <header className="flex items-center justify-between gap-2 mb-4">
              <button
                type="button"
                className="toy-btn toy-icon-btn"
                onClick={() => {
                  sfx.tap();
                  setView('home');
                }}
                aria-label={tr('Înapoi')}
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <h1 className="text-xl font-extrabold text-[var(--h-253358)] m-0">{tr('🎓 Cursuri')}</h1>
              <LangToggle />
                <ThemeToggle />
            </header>

            <div className="bg-card/95 rounded-3xl p-7 pt-9 text-center border-2 border-[var(--h-bfe2f5)] shadow-[0_5px_0_var(--h-8ec5e8)]">
              <div className="text-[64px] leading-none mb-3 anim-float">🎓</div>
              <h2 className="text-2xl font-extrabold text-[var(--h-253358)] m-0">{tr('În curând!')}</h2>
              <p className="font-body text-sm text-[var(--h-4a5a82)] leading-relaxed mt-2.5 mb-0">
                {tr('Pregătim cursuri captivante pentru copii — lecții scurte, exerciții jucăușe și surprize.\n                Revenim foarte curând!')}
              </p>
            </div>

            <a
              href={WA_ACCESS_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="toy-wa flex items-center justify-center gap-2 py-3.5 px-4 mt-4 text-[15px]"
            >
              <MessageCircle className="w-5 h-5 shrink-0" />
              <span>{tr('Vrei să afli primul când pornesc? Scrie-mi pe WhatsApp')}</span>
            </a>

            <FooterLinks
              onTerms={() => setView('terms')}
              onPrivacy={() => setView('privacy')}
              onReport={() => setView('report')}
            />
          </div>
        )}

        {/* ==================== GROUP VIEW ==================== */}
        {view === 'grp' && (
          <div className="anim-fade-up">
            <header className="flex items-center justify-between gap-2 mb-3">
              <button
                type="button"
                className="toy-btn toy-icon-btn"
                onClick={() => {
                  sfx.tap();
                  setView('games');
                }}
                aria-label={tr('Înapoi')}
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <h1 className="text-xl font-extrabold text-[var(--h-253358)] m-0">
                {activeGroup.e} {tr(activeGroup.n)}
              </h1>
              <span className="text-xs font-extrabold bg-card px-2.5 py-1.5 rounded-xl border-2 border-[var(--h-bfe2f5)] text-[var(--h-5b6a91)]">
                {GAMES.filter((g) => g.grp === activeGroup.id).length}
              </span>
            </header>

            {!me && (
              <div className="bg-card/95 rounded-2xl p-3.5 border-2 border-[var(--h-bfe2f5)] shadow-[0_4px_0_var(--h-8ec5e8)] mb-4 flex flex-col gap-2.5">
                <p className="font-body text-xs sm:text-sm text-[var(--h-3c4c73)] m-0 text-center">
                  {tr('🔒 Aceste jocuri sunt disponibile doar cu cont. Conectează-te sau cere acces pe\n                  WhatsApp!')}
                </p>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      sfx.tap();
                      openLogin('');
                    }}
                    className="toy-btn toy-pri min-h-[42px] text-sm rounded-xl"
                  >
                    {tr('Intră în cont')}
                  </button>
                  <a
                    href={WA_ACCESS_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="toy-wa flex items-center justify-center gap-1.5 text-sm rounded-xl min-h-[42px] px-2"
                  >
                    <MessageCircle className="w-4 h-4" />
                    {tr('WhatsApp')}
                  </a>
                </div>
              </div>
            )}

            <div className="grid grid-cols-2 gap-3 pb-4">
              {GAMES.filter((g) => g.grp === activeGroup.id).map((g) => (
                <GameCard
                  key={g.id}
                  game={g}
                  best={best}
                  locked={!me}
                  isFav={progress.favorites.includes(g.id)}
                  onClick={() => openPick(g.id)}
                />
              ))}
            </div>
          </div>
        )}

        {/* ==================== LEVEL PICKER ==================== */}
        {view === 'pick' && (
          <div className="anim-fade-up">
            <header className="flex items-center justify-between gap-2 mb-4">
              <button
                type="button"
                className="toy-btn toy-icon-btn"
                onClick={() => {
                  sfx.tap();
                  if (activeGame.grp === 'free') {
                    setView('games');
                  } else {
                    setActiveGroupId(activeGame.grp);
                    setView('grp');
                  }
                }}
                aria-label={tr('Înapoi')}
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <h1 className="text-xl font-extrabold text-[var(--h-253358)] m-0 truncate">
                {activeGame.e} {tr(activeGame.n)}
              </h1>
              <button
                type="button"
                className="toy-btn toy-icon-btn"
                onClick={() => toggleFavorite(activeGame.id)}
                aria-label={tr('Adaugă la favorite')}
                title={
                  progress.favorites.includes(activeGame.id)
                    ? tr('Scoate din favorite')
                    : tr('Adaugă la favorite')
                }
              >
                <Heart
                  className={`w-5 h-5 ${
                    progress.favorites.includes(activeGame.id)
                      ? 'fill-[var(--h-e2485c)] text-[var(--h-e2485c)]'
                      : 'text-[var(--h-8397bb)]'
                  }`}
                />
              </button>
            </header>

            <div
              className="rounded-3xl p-4 mb-4 flex items-center gap-3.5 shadow-[0_5px_0_rgba(43,34,80,0.14)]"
              style={{ backgroundColor: activeGame.color }}
            >
              <span className="w-14 h-14 rounded-2xl bg-card/75 flex items-center justify-center text-4xl shrink-0">
                {activeGame.e}
              </span>
              <div>
                <p className="font-extrabold text-base text-[var(--h-253358)] m-0">{tr(activeGame.d)}</p>
                <p className="font-body text-xs text-[var(--h-253358)]/80 mt-0.5 m-0">
                  {tr('Alege nivelul potrivit pentru tine:')}
                </p>
              </div>
            </div>

            <div className="space-y-3">
              {LV.map((lv, i) => {
                const rec = best[`${activeGame.id}_${i}`] || 0;
                const st = getStars(activeGame.id, rec, i);
                return (
                  <button
                    key={tr(lv.n)}
                    type="button"
                    onClick={() => startGame(activeGame.id, i)}
                    className="toy-btn level-btn"
                    style={{ '--lv-bg': lv.color, '--lv-lip': lv.lip } as React.CSSProperties}
                  >
                    <span className="flex items-center gap-3 text-left">
                      <span className="text-2xl leading-none">{lv.e}</span>
                      <span>
                        <b className="block text-xl leading-tight">{tr(lv.n)}</b>
                        <small className="font-body text-xs opacity-80">{tr(lv.sub)}</small>
                      </span>
                    </span>

                    <span className="flex flex-col items-end gap-1">
                      <span className="inline-flex items-center gap-0.5" aria-label={tr('{n} din 3 stele').replace('{n}', String(st))}>
                        {[1, 2, 3].map((n) => (
                          <Star
                            key={n}
                            className={`w-4 h-4 ${
                              n <= st
                                ? 'fill-amber-400 text-amber-600 drop-shadow-[0_1px_0_rgba(255,255,255,0.8)]'
                                : 'fill-white/45 text-[var(--h-253358)]/20'
                            }`}
                          />
                        ))}
                      </span>
                      <span className="text-xs font-extrabold bg-card/75 text-[var(--h-253358)] px-2.5 py-0.5 rounded-full">
                        {tr('Record:')} {rec}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>

            <p className="hidden sm:block text-center font-body text-xs text-[var(--h-71819f)] mt-4">
              {tr('💡 Sfat pe calculator: poți folosi tastele')} <b>1–6</b> {tr('pentru răspunsuri,')} <b>{tr('Space')}</b>{' '}
              la reflexe și <b>{tr('Esc')}</b> {tr('pentru pauză.')}
            </p>
          </div>
        )}

        {/* ==================== SINGLE-PLAYER GAME ==================== */}
        {view === 'game' && (
          <SinglePlayerGame
            key={`${activeGame.id}-${activeLevel}-${playNonce}`}
            game={activeGame}
            level={activeLevel}
            useCountdown={prefs.countdown}
            onBack={() => {
              if (quickWorkout) {
                setQuickWorkout(null);
                setView('games');
              } else {
                setView('pick');
              }
            }}
            onRestart={() => startGame(activeGame.id, activeLevel)}
            onEnd={handleGameEnd}
          />
        )}

        {/* ==================== RESULT SCREEN ==================== */}
        {view === 'res' && result && (
          <div className="anim-fade-up relative pt-3 pb-6">
            {(result.isRecord || result.stars === 3 || result.newBadges.length > 0) && (
              <ConfettiBurst />
            )}

            <div className="bg-card/95 rounded-[28px] p-6 sm:p-7 text-center border-2 border-[var(--h-bfe2f5)] shadow-[0_7px_0_var(--h-8ec5e8)] relative overflow-hidden">
              <div className="text-[74px] leading-none anim-big-pop inline-block mb-1.5">
                {result.isRecord ? '🏆' : result.stars === 3 ? '🌟' : '👏'}
              </div>

              {/* Staggered 1-3 Stars Row */}
              <div className="flex items-center justify-center gap-2 my-2">
                {[1, 2, 3].map((s) => {
                  const lit = s <= result.stars;
                  return (
                    <Star
                      key={s}
                      className={`w-10 h-10 ${
                        lit
                          ? `fill-amber-400 text-amber-500 drop-shadow-sm anim-star-${s}`
                          : 'fill-[var(--h-e8f0f9)] text-[var(--h-c4d2e4)]'
                      } ${s === 2 ? '-mt-2 w-12 h-12' : ''}`}
                    />
                  );
                })}
              </div>

              <div className="flex items-center justify-center gap-1.5 text-xs font-extrabold text-[var(--h-5b6a91)] uppercase tracking-wide mt-1">
                <span>
                  {result.game.e} {tr(result.game.n)}
                </span>
                <span>·</span>
                <span>
                  {LV[result.level].e} {tr(LV[result.level].n)}
                </span>
              </div>

              <h2 className="text-6xl font-extrabold text-[var(--h-e23b48)] my-1 leading-none">
                {result.score}
              </h2>

              <div className="flex items-center justify-center flex-wrap gap-1.5 mt-1.5 mb-2">
                {result.isRecord && (
                  <span className="inline-flex items-center gap-1 bg-[var(--h-ffe470)] text-[var(--h-704700)] text-xs font-extrabold px-3 py-1 rounded-full">
                    {tr('✨ Record nou!')}
                    {result.oldBest > 0 ? ` (+${result.score - result.oldBest})` : ''}
                  </span>
                )}
                {result.meta.correct > 0 && result.meta.mistakes === 0 && (
                  <span className="inline-flex items-center gap-1 bg-[var(--h-dcfce7)] text-[var(--h-145e32)] text-xs font-extrabold px-3 py-1 rounded-full">
                    {tr('🎯 Fără greșeală!')}
                  </span>
                )}
                {result.meta.maxCombo >= 3 && (
                  <span className="inline-flex items-center gap-1 bg-[var(--h-ffedd5)] text-[var(--h-9a3412)] text-xs font-extrabold px-2.5 py-1 rounded-full">
                    {tr('🔥 Serie max:')} {result.meta.maxCombo}
                  </span>
                )}
              </div>

              <p className="text-lg font-extrabold text-[var(--h-253358)] mt-2 mb-3 leading-snug">
                {result.message}
              </p>

              <div className="bg-[var(--h-f2f9ff)] rounded-2xl py-2.5 px-4 border border-[var(--h-cfe8f8)] inline-flex flex-col items-center gap-0.5 text-sm font-bold text-[var(--h-4a5a82)]">
                <span className="inline-flex items-center gap-1.5">
                  <Star className="w-4 h-4 fill-amber-400 text-amber-500" />
                  {tr('Recordul tău la acest nivel:')} <b className="text-[var(--h-253358)]">{result.newBest}</b>
                </span>
                {nextStarHint && (
                  <span className="font-body text-xs text-[var(--h-8397bb)]">
                    {tr('Încă')} <b>{nextStarHint.diff} pct</b> {tr('până la')}{' '}
                    {'⭐'.repeat(nextStarHint.nextCount)}!
                  </span>
                )}
              </div>

              {!me && (
                <p className="font-body text-xs text-[var(--h-8397bb)] mt-3 mb-0">
                  {tr('Ca oaspete: scorul rămâne doar pe acest telefon.')}
                </p>
              )}
            </div>

            {/* Newly unlocked badges celebration */}
            {result.newBadges.length > 0 && (
              <div className="mt-3 space-y-2">
                {result.newBadges.map((b) => (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => {
                      sfx.tap();
                      setView('prog');
                    }}
                    className="toy-btn w-full rounded-2xl p-3 border-2 flex items-center gap-3 text-left"
                    style={{
                      backgroundColor: b.color,
                      borderColor: b.lip,
                      boxShadow: `0 4px 0 ${b.lip}`,
                    }}
                  >
                    <span className="text-3xl leading-none">{b.e}</span>
                    <div className="min-w-0 flex-1">
                      <div className="text-[10.5px] font-extrabold uppercase tracking-wide text-[var(--h-7a5200)]">
                        {tr('🏅 Insignă nouă deblocată!')}
                      </div>
                      <div className="text-base font-extrabold text-[var(--h-253358)] leading-tight">
                        {tr(b.n)}
                      </div>
                      <div className="font-body text-xs text-[var(--h-1f3a66)]/85">{tr(b.d)}</div>
                    </div>
                  </button>
                ))}
              </div>
            )}

            {/* Newly completed daily missions */}
            {result.completedMissions.length > 0 && (
              <div className="mt-3 bg-[var(--h-e6fced)] border-2 border-[var(--h-65d191)] rounded-2xl px-3.5 py-2.5 flex items-center gap-2.5 text-sm font-extrabold text-[var(--h-145e32)]">
                <CheckCircle2 className="w-5 h-5 text-[var(--h-19a352)] shrink-0" />
                <span>
                  {tr('Misiune zilnică îndeplinită:')}{' '}
                  {result.completedMissions.map((m) => m.title).join(' · ')}
                </span>
              </div>
            )}

            {quickWorkout ? (
              <div className="mt-4 space-y-2.5">
                <section className="rounded-2xl bg-[var(--h-eaf5ff)] border-2 border-[var(--h-a8d8fc)] p-3 text-center">
                  <p className="text-sm font-extrabold text-[var(--h-253358)] m-0">
                    {tr('Antrenament · jocul')} {quickWorkout.index + 1} {tr('din')} {quickWorkout.gameIds.length}
                  </p>
                  <p className="font-body text-xs text-[var(--h-3c4c73)] m-0 mt-1">
                    {quickWorkout.index + 1 < quickWorkout.gameIds.length
                      ? `${tr('Urmează:')} ${tr(GAME_MAP[quickWorkout.gameIds[quickWorkout.index + 1]].n)}`
                      : tr('Ultimul joc! După acesta, antrenamentul este gata.')}
                  </p>
                  <div className="h-2 rounded-full bg-card mt-2 overflow-hidden">
                    <div
                      className="h-full bg-[var(--h-3478c9)] transition-all"
                      style={{ width: `${((quickWorkout.index + 1) / quickWorkout.gameIds.length) * 100}%` }}
                    />
                  </div>
                </section>
                <button
                  type="button"
                  disabled={resLocked}
                  onClick={continueQuickWorkout}
                  className={`toy-btn toy-pri w-full ${resLocked ? 'opacity-50' : ''}`}
                >
                  {quickWorkout.index + 1 < quickWorkout.gameIds.length
                    ? '➡️ Următorul joc'
                    : '🎉 Încheie antrenamentul'}
                </button>
                <button
                  type="button"
                  disabled={resLocked}
                  onClick={() => startGame(result.game.id, result.level)}
                  className={`toy-btn toy-sec w-full ${resLocked ? 'opacity-50' : ''}`}
                >
                  {tr('🔄 Repetă acest joc')}
                </button>
                <button
                  type="button"
                  disabled={resLocked}
                  onClick={() => {
                    setQuickWorkout(null);
                    setView('games');
                  }}
                  className={`toy-btn toy-sec w-full ${resLocked ? 'opacity-50' : ''}`}
                >
                  {tr('Oprește antrenamentul')}
                </button>
              </div>
            ) : (
              <div className="mt-4 space-y-2.5">
                <button
                  type="button"
                  disabled={resLocked}
                  onClick={() => startGame(result.game.id, result.level)}
                  className={`toy-btn toy-pri w-full relative overflow-hidden ${
                    resLocked ? 'opacity-65' : ''
                  }`}
                >
                  {resLocked && (
                    <span
                      className="pointer-events-none absolute inset-0 bg-card/25 anim-unlock-fill"
                      aria-hidden="true"
                    />
                  )}
                  <span className="relative">{tr('🔄 Din nou')}</span>
                </button>

                {result.stars >= 2 && result.level < 3 && (
                  <button
                    type="button"
                    disabled={resLocked}
                    onClick={() => startGame(result.game.id, result.level + 1)}
                    className={`toy-btn w-full min-h-[50px] rounded-[18px] font-extrabold text-base flex items-center justify-center gap-2 bg-[var(--h-83eba6)] text-[var(--h-124a28)] border-0 shadow-[0_4px_0_var(--h-46bc70)] ${
                      resLocked ? 'opacity-50' : ''
                    }`}
                  >
                    <span>
                      {tr('Încearcă')} {LV[result.level + 1].e} {LV[result.level + 1].n}
                    </span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                )}

                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    disabled={resLocked}
                    onClick={() => {
                      sfx.tap();
                      setView('pick');
                    }}
                    className={`toy-btn toy-sec w-full ${resLocked ? 'opacity-50' : ''}`}
                  >
                    {tr('Alt nivel')}
                  </button>
                  <button
                    type="button"
                    disabled={resLocked}
                    onClick={() => {
                      sfx.tap();
                      setView('home');
                    }}
                    className={`toy-btn toy-sec w-full ${resLocked ? 'opacity-50' : ''}`}
                  >
                    {tr('🏠 Acasă')}
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ==================== PROGRESS & BADGES ==================== */}
        {view === 'prog' && (
          <ProgressView
            playerName={me ? me.name : 'campionule'}
            playerEmoji={me ? me.e : '🌟'}
            hasAccount={Boolean(me)}
            best={best}
            progress={progress}
            soundOn={soundOn}
            vibrateOn={vibrateOn}
            prefs={prefs}
            onToggleSound={toggleSound}
            onToggleVibrate={toggleVibrate}
            onToggleCountdown={toggleCountdown}
            onToggleLargeText={() => toggleAccessibilityPref('largeText')}
            onToggleHighContrast={() => toggleAccessibilityPref('highContrast')}
            onToggleReducedMotion={() => toggleAccessibilityPref('reducedMotion')}
            onPlayGame={(gid, lv) => startGame(gid, lv)}
            onBack={() => setView('home')}
          />
        )}

        {/* ==================== TEST DE VITEZĂ DE CITIRE ==================== */}
        {view === 'readtest' && me && (
          <ReadingTest
            userId={me.id}
            onBack={() => setView('tests')}
            onResult={handleReadingResult}
          />
        )}

        {/* ==================== LOGIN ==================== */}
        {view === 'login' && (
          <div className="anim-fade-up">
            <header className="flex items-center justify-between gap-2 mb-3">
              <button
                type="button"
                className="toy-btn toy-icon-btn"
                onClick={() => {
                  sfx.tap();
                  setView('home');
                }}
                aria-label={tr('Înapoi')}
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <span className="font-extrabold text-[var(--h-253358)]">{tr('Conectare')}</span>
              <LangToggle />
                <ThemeToggle />
            </header>

            <div className="bg-card/95 rounded-[28px] p-6 border-2 border-[var(--h-bfe2f5)] shadow-[0_6px_0_var(--h-8ec5e8)]">
              <div className="flex flex-col items-center text-center mb-4">
                <BrainMascot size={66} className="mb-1" />
                <h1 className="grad-title text-2xl font-extrabold text-[var(--h-e23b48)] m-0">{tr('Mintea Rapidă')}</h1>
                <p className="font-body text-sm text-[var(--h-5b6a91)] mt-1 mb-0">
                  {tr('Conectează-te cu numele și parola primite.')}
                </p>
              </div>

              {loginMsg && (
                <div className="bg-[var(--h-ffe4e7)] border-2 border-[var(--h-ff9aa4)] text-[var(--h-a61e2b)] font-bold text-sm rounded-2xl px-3.5 py-2.5 mb-4 text-center">
                  {tr(loginMsg)}
                </div>
              )}

              <form onSubmit={handleLoginSubmit} className="space-y-3">
                <div>
                  <label
                    htmlFor="mr-user"
                    className="block font-body text-xs font-bold text-[var(--h-5b6a91)] mb-1 pl-1"
                  >
                    {tr('Nume utilizator')}
                  </label>
                  <input
                    id="mr-user"
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder={tr('ex: andrei')}
                    autoComplete="username"
                    autoCapitalize="none"
                    autoCorrect="off"
                    className="w-full rounded-2xl border-2 border-[var(--h-bfe2f5)] bg-[var(--h-f6fbff)] px-4 py-3 text-base font-bold text-[var(--h-253358)] focus:outline-none focus:border-[var(--h-e23b48)]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="mr-pw"
                    className="block font-body text-xs font-bold text-[var(--h-5b6a91)] mb-1 pl-1"
                  >
                    {tr('Parola')}
                  </label>
                  <div className="relative">
                    <input
                      id="mr-pw"
                      type={showPw ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      autoComplete="current-password"
                      className="w-full rounded-2xl border-2 border-[var(--h-bfe2f5)] bg-[var(--h-f6fbff)] pl-4 pr-11 py-3 text-base font-bold text-[var(--h-253358)] focus:outline-none focus:border-[var(--h-e23b48)]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPw((s) => !s)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--h-8397bb)] hover:text-[var(--h-253358)] cursor-pointer p-1"
                      aria-label={showPw ? 'Ascunde parola' : 'Arată parola'}
                    >
                      {showPw ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loginBusy || !username.trim() || !password}
                  className={`toy-btn toy-pri w-full mt-2 ${
                    loginBusy || !username.trim() || !password ? 'opacity-50' : ''
                  }`}
                >
                  {loginBusy ? tr('Se conectează…') : tr('Intră 🚀')}
                </button>
              </form>

              <button
                type="button"
                onClick={() => {
                  sfx.tap();
                  setView('home');
                }}
                className="toy-btn toy-sec w-full mt-2.5"
              >
                {tr('Înapoi')}
              </button>

              <p className="font-body text-xs text-center text-[var(--h-71819f)] mt-4 mb-0">
                {tr('Prin conectare accepți')}{' '}
                <button
                  type="button"
                  onClick={() => setView('terms')}
                  className="text-[var(--h-e23b48)] underline font-bold cursor-pointer"
                >
                  {tr('Termenii și condițiile')}
                </button>{' '}
                {tr('și')}{' '}
                <button
                  type="button"
                  onClick={() => setView('privacy')}
                  className="text-[var(--h-e23b48)] underline font-bold cursor-pointer"
                >
                  {tr('Politica de confidențialitate')}
                </button>
                .
              </p>
            </div>

            <a
              href={WA_ACCESS_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="toy-wa flex items-center justify-center gap-2 py-3.5 px-4 mt-4 text-[15px]"
            >
              <MessageCircle className="w-5 h-5 shrink-0" />
              <span>{tr('Nu ai cont? Contactează-mă pe WhatsApp')}</span>
            </a>

            <FooterLinks
              onTerms={() => setView('terms')}
              onPrivacy={() => setView('privacy')}
              onReport={() => setView('report')}
            />
          </div>
        )}

        {/* ==================== LEADERBOARD ==================== */}
        {view === 'lb' && me && (
          <LeaderboardView
            me={me}
            gameId={lbGame}
            level={lbLevel}
            onChangeGame={setLbGame}
            onChangeLevel={setLbLevel}
            onBack={() => setView('home')}
          />
        )}

        {/* ==================== CHESS & CHECKERS ==================== */}
        {(view === 'chess' || view === 'dame') && (
          <BoardGames
            kind={view === 'chess' ? 'chess' : 'checkers'}
            onExitToOnline={() => {
              setActiveGroupId('online');
              setView('grp');
            }}
            onRequireLogin={openLogin}
            onWin={() => handleSpecialWin('board')}
          />
        )}

        {/* ==================== DUELUL MINTII ==================== */}
        {view === 'duel' && (
          <DuelGame
            myName={me?.name || 'Tu'}
            onExitToOnline={() => {
              setActiveGroupId('online');
              setView('grp');
            }}
            onRequireLogin={openLogin}
            onWin={() => handleSpecialWin('duel')}
          />
        )}

        {/* ==================== TERMS, PRIVACY & REPORT ==================== */}
        {view === 'terms' && (
          <TermsPage
            onBack={() => setView('home')}
            onPrivacy={() => setView('privacy')}
            onReport={() => setView('report')}
          />
        )}
        {view === 'privacy' && (
          <PrivacyPage
            onBack={() => setView('home')}
            onTerms={() => setView('terms')}
            onReport={() => setView('report')}
          />
        )}
        {view === 'report' && (
          <ReportPage
            onBack={() => setView('home')}
            onTerms={() => setView('terms')}
            onPrivacy={() => setView('privacy')}
            onReport={() => setView('report')}
          />
        )}
      </main>
    </div>
  );
}

export default App;
