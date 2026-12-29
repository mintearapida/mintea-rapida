import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { tr, useLang } from './lib/i18n';
import {
  FREE_IDS,
  GAMES,
  GAME_MAP,
  GROUPS,
  LOCKMSG,
  LV,
  MAIL_DOMAIN,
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
  getStreakInfo,
  loadPrefs,
  loadProgress,
  mergeProgress,
  savePrefs,
  saveProgress,
  serverProgressToData,
  todayKey,
  type AppPrefs,
  type BadgeDef,
  type ProgressData,
  type RoundMeta,
} from './lib/progress';
import type { ReadingResult } from './lib/reading';
import { startSessionClock } from './lib/sessionTime';
import { flushQueue, sendOrQueue, startOfflineSync } from './lib/offlineQueue';
import { sfx } from './lib/sound';
import { net, sb, subscribeWake } from './lib/supabase';
import type { UserProfile } from './components/LeaderboardView';
import type { LightningResult } from './components/LightningQuiz';
import {
  loadChallenge,
  recordChallengePlay,
  saveChallenge,
  type ChallengeData,
} from './lib/dailyChallenge';
import {
  decodeChallenge,
  decodeResult,
  loadDuelStats,
  parseHash,
  recordDuel,
  saveDuelStats,
  type DuelChallenge,
  type DuelResultPayload,
  type DuelStats,
  type DuelVerdict,
} from './lib/duel';

/** Ecrane grele — încărcate lazy (code-splitting). Bundle-ul inițial scade substanțial. */
import type { ViewName, ResultState, ScoreRow } from './appTypes';
import { parsePath, pathForState, fullPath, metaFor, localizeMeta } from './lib/routeData';

// P40 — limita de boot (ms) după care aplicația continuă ca oaspete.
const BOOT_TIMEOUT_MS = 8000;

export function useApp() {
  const lang = useLang();
  const [waking, setWaking] = useState(false);
  const [soundOn, setSoundOn] = useState(() => sfx.isEnabled());
  const [launchDaily, setLaunchDaily] = useState(false);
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
  // P16 — felul mesajului de conectare, ca UI-ul să diferențieze clar:
  // info (îndrumare) / auth (nume sau parolă greșite) / network (rețea) / platformă indisponibilă.
  const [loginKind, setLoginKind] = useState<'none' | 'info' | 'auth' | 'network' | 'platform'>('none');
  const [username, setUsername] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [showPw, setShowPw] = useState<boolean>(false);
  const [loginBusy, setLoginBusy] = useState<boolean>(false);

  const [search, setSearch] = useState<string>('');

  // Provocarea zilei + duel cu link
  const [challengeData, setChallengeData] = useState<ChallengeData>(() => loadChallenge());
  const [duelStats, setDuelStats] = useState<DuelStats>(() => loadDuelStats());
  const [incomingDuel, setIncomingDuel] = useState<DuelChallenge | null>(null);
  const [incomingResult, setIncomingResult] = useState<DuelResultPayload | null>(null);

  // Slow-server wake banner subscription
  useEffect(() => subscribeWake(setWaking), []);

  // Apply persisted accessibility preferences globally.
  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('mr-large-text', prefs.largeText);
    root.classList.toggle('mr-high-contrast', prefs.highContrast);
    root.classList.toggle('mr-reduced-motion', prefs.reducedMotion);
  }, [prefs.largeText, prefs.highContrast, prefs.reducedMotion]);

  // Resetarea lui launchDaily la schimbarea navigării = ajustare de randare
  // (stare derivată), nu sincronizare în efect.
  const navKeyNow = `${view}|${activeGroupId}|${activeGameId}`;
  const [navKey, setNavKey] = useState(navKeyNow);
  if (navKey !== navKeyNow) {
    setNavKey(navKeyNow);
    if (view !== 'challenge') setLaunchDaily(false);
  }

  // Scroll to top on major view change
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [view, activeGroupId, activeGameId]);

  // Safety unlock timer on result screen (1.5s like original)
  useEffect(() => {
    if (view !== 'res') return;
    let alive = true;
    let t = 0;
    // Lanț asincron: blocarea se setează din callback (înainte de pictură), nu
    // din corpul efectului. Deblocarea automată după 1500ms rămâne identică.
    queueMicrotask(() => {
      if (!alive) return;
      setResLocked(true);
      t = window.setTimeout(() => setResLocked(false), 1500);
    });
    return () => {
      alive = false;
      window.clearTimeout(t);
    };
  }, [view, result]);

  const invitePending = useRef(false);
  // Linkuri de duel/rezultat: #/provocare/<cod> sau #/rezultat/<cod>
  useEffect(() => {
    const applyHash = () => {
      const route = parseHash(window.location.hash);
      if (!route) return;
      if (route.kind === 'provocare') {
        const ch = decodeChallenge(route.code);
        if (ch) {
          setIncomingDuel(ch);
          setIncomingResult(null);
          invitePending.current = true;
          setView('challenge');
        }
      } else {
        const p = decodeResult(route.code);
        if (p) {
          setIncomingResult(p);
          setIncomingDuel(null);
          invitePending.current = true;
          setView('challenge');
        }
      }
      // Curățăm hash-ul: refresh-ul nu trebuie să reintre automat în flux.
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
    };
    applyHash();
    window.addEventListener('hashchange', applyHash);
    return () => {window.removeEventListener('hashchange', applyHash)};
  }, []);

  // P37: fiecare deconectare avansează „epoca” de sesiune. Un răspuns de profil
  // sosit după deconectare nu mai are voie să reapară (ar expune profilul vechi).
  const authEpochRef = useRef(0);
  const loadUserProfile = useCallback(async (userId: string) => {
    if (!sb) return;
    const epoch = authEpochRef.current;
    let p: { name?: string; avatar?: string } | null = null;
    try {
      const res = await sb.from('profiles').select('name,avatar').eq('id', userId).single();
      p = res.data as { name?: string; avatar?: string } | null;
    } catch {
      p = null;
    }
    if (epoch !== authEpochRef.current) return;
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
    if (epoch !== authEpochRef.current) return;
    setMe({ id: userId, name: p?.name || 'Elev', e: p?.avatar || '🦊' });
    // P0-1: progresul bogat de pe server (mr_get_progress) se fuzionează cu
    // cel local — fără pierderi, idempotent (vezi mergeProgress).
    let merged = loadProgress(userId);
    try {
      const { data: sp } = await sb.rpc('mr_get_progress');
      merged = mergeProgress(merged, serverProgressToData(sp));
    } catch {
      // server indisponibil — rămân datele locale
    }
    if (epoch !== authEpochRef.current) return;
    // P0-2: transferul progresului de invitat în cont. Istoricul își păstrează
    // datele reale (doar local), iar recordurile se trimit ca valori
    // (submit_score nu fabrică momente din trecut). Re-rulabil fără efecte.
    const guestP = loadProgress(null);
    const guestBest = loadGuest().best;
    const hasGuest =
      guestP.plays > 0 || guestP.recent.length > 0 || Object.keys(guestBest).length > 0;
    if (hasGuest) {
      merged = mergeProgress(merged, guestP);
      for (const [key, val] of Object.entries(guestBest)) {
        if (val > 0 && val > (nextBest[key] || 0)) {
          const cut = key.lastIndexOf('_');
          const g = key.slice(0, cut);
          const lv = Number(key.slice(cut + 1));
          if (GAME_MAP[g] && Number.isInteger(lv)) {
            sb.rpc('submit_score', { g, lv, sc: Math.min(val, 2000) }).then(
              () => {},
              () => {},
            );
          }
          nextBest[key] = val;
        }
      }
    }
    setBest(nextBest);
    setWk(nextWk);
    setProgress(merged);
    saveProgress(userId, merged);
  }, []);

  // P1-3: timp real de activitate — evenimente sesiune (local; sincronizarea pe
  // cont ar necesita o coloană de bază de date, opțională și separată).
  const progressRef = useRef(progress);
  useEffect(() => {
    progressRef.current = progress;
  }, [progress]);
  const meIdRef = useRef(me?.id ?? null);
  useEffect(() => {
    meIdRef.current = me?.id ?? null;
  }, [me]);
  useEffect(() => {
    const stop = startSessionClock((deltaMs) => {
      const prev = progressRef.current;
      const next: ProgressData = { ...prev, activeTimeMs: (prev.activeTimeMs || 0) + deltaMs };
      progressRef.current = next;
      setProgress(next);
      saveProgress(meIdRef.current, next);
    });
    return stop;
  }, []);

  // P2-5: coada offline — retrimite rundele jucate fără rețea la reconectare
  // și după fiecare autentificare (doar operațiile acelui utilizator).
  useEffect(() => {
    const stop = startOfflineSync(() => meIdRef.current);
    return stop;
  }, []);
  useEffect(() => {
    if (me) void flushQueue(me.id);
  }, [me]);

  // Restore existing Supabase session on boot
  useEffect(() => {
    let active = true;
    const init = async () => {
      try {
        if (sb) {
          // P40 — boot limitat în timp: un serviciu blocat nu ține ecranul de încărcare; continuăm ca oaspete.
          const restore = (async () => {
            const { data } = await sb.auth.getSession();
            if (data.session && active) {
              await net(loadUserProfile(data.session.user.id));
            }
          })();
          await Promise.race([
            restore,
            new Promise<void>((resolve) => setTimeout(resolve, BOOT_TIMEOUT_MS)),
          ]);
        }
      } catch {
        // continue as guest
      } finally {
        if (active && !invitePending.current) {
          // Boot de pe URL: /jocuri, /calcul-rapid, /calcul-rapid/2 etc. (rutare cu pagini proprii)
          const boot = parsePath(window.location.pathname);
          if (boot && boot.view !== 'home') {
            if (boot.gameId) {
              setActiveGameId(boot.gameId);
              setActiveLevel(boot.level ?? 0);
            }
            if (boot.lbGame) setLbGame(boot.lbGame);
            if (boot.groupId) setActiveGroupId(boot.groupId as GroupDef['id']);
            if (boot.view === 'game') setPlayNonce((n) => n + 1);
            setView(boot.view as ViewName);
          } else {
            setView('home');
          }
        }
      }
    };
    init();
    return () => {
      active = false;
    };
  }, [loadUserProfile]);

  // ===== Sincronizare URL ↔ stare (fiecare joc cu pagina lui) =====
  const lastSyncedView = useRef<ViewName | null>(null);
  const routeState = { view, gameId: activeGameId, level: activeLevel, lbGame, groupId: activeGroupId };

  useEffect(() => {
    if (view === 'loading') return;
    const appPath = pathForState(routeState);
    if (!appPath) return;
    const full = fullPath(appPath);
    if (window.location.pathname.replace(/\/+$/, '') !== full.replace(/\/+$/, '')) {
      // Navigare = push (butonul „înapoi" merge la ecranul anterior); schimbări
      // în interiorul aceluiași ecran (ex. nivelul) = replace (fără spam în istoric).
      const isNav = lastSyncedView.current !== null && lastSyncedView.current !== view;
      if (isNav) window.history.pushState({}, '', full);
      else window.history.replaceState({}, '', full);
    }
    lastSyncedView.current = view;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [view, activeGameId, activeLevel, lbGame, activeGroupId]);

  // P36: o rundă în curs nu se abandonează din „înapoi” al browserului fără confirmare.
  const roundActiveRef = useRef(false);
  const currentPathRef = useRef('/');
  useEffect(() => {
    currentPathRef.current = fullPath(pathForState(routeState) || '/');
    if (view !== 'game') roundActiveRef.current = false;
  });

  useEffect(() => {
    const onPop = () => {
      const st = parsePath(window.location.pathname);
      if (roundActiveRef.current && (!st || st.view !== 'game')) {
        if (!window.confirm(tr('Runda curentă se pierde dacă pleci. Pleci?'))) {
          window.history.pushState({}, '', currentPathRef.current);
          return;
        }
        roundActiveRef.current = false;
      }
      if (!st) {
        setView('home');
        return;
      }
      if (st.gameId) {
        setActiveGameId(st.gameId);
        setActiveLevel(st.level ?? 0);
      }
      setLbGame(st.lbGame ?? '');
      if (st.groupId) setActiveGroupId(st.groupId as GroupDef['id']);
      if (st.view === 'game') setPlayNonce((n) => n + 1);
      lastSyncedView.current = st.view as ViewName;
      setView(st.view as ViewName);
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  // Titlu + meta dinamice (Google vede și varianta client-side; boții de chat
  // primesc varianta statică din scripts/prerender.mjs).
  useEffect(() => {
    if (view === 'loading') return;
    const appPath = pathForState(routeState);
    if (!appPath) return;
    const m = localizeMeta(metaFor(appPath), lang);
    document.title = m.title;
    // Titlul paginii e administrat și de metadatele serverului (React 19 <title>). Dacă e rescris
    // după montare, îl reaplicăm pe cel din limba curentă.
    const titleGuard = new MutationObserver(() => {
      if (document.title !== m.title) document.title = m.title;
    });
    titleGuard.observe(document.head, { childList: true, subtree: true, characterData: true });
    const setMeta = (sel: string, attr: string, val: string) => {
      const el = document.head.querySelector(sel);
      if (el) el.setAttribute(attr, val);
    };
    setMeta('meta[name="description"]', 'content', m.description);
    setMeta('meta[property="og:title"]', 'content', m.title);
    setMeta('meta[property="og:description"]', 'content', m.description);
    setMeta('meta[property="og:url"]', 'content', window.location.href);
    return () => titleGuard.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [view, activeGameId, activeLevel, lbGame, activeGroupId, lang]);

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
        (acc, id) => acc + LV.map((_,i)=>i).filter((l) => (best[`${id}_${l}`] || 0) > 0).length,
        0
      ),
    [best]
  );

  const earnedStars = useMemo(() => countAllStars(best, !me), [best, me]);
  const maxStars = (me ? GAMES.filter((g) => g.grp !== 'online').length : FREE_IDS.length) * LV.length * 3;

  const streak = useMemo(
    () => getStreakInfo(progress.activeDays, new Date(), progress.bestStreak),
    [progress.activeDays, progress.bestStreak]
  );
  const dailyMissions = useMemo(
    () => getDailyMissions(progress, Boolean(me)),
    [progress, me]
  );
  const dailyMissionsDone = dailyMissions.filter((m) => m.done).length;
  const featuredMission = dailyMissions.find(m => !m.done) ?? dailyMissions[0];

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
    setLoginKind(msg ? 'info' : 'none');
    setLoginBusy(false);
    setView('login');
  }, []);

  // Revenirea la modul oaspete: identitate + toate datele derivate din sesiune
  // (o singură sursă de adevăr — evită desincronizarea useApp ↔ Supabase ↔ localStorage).
  const clearSessionState = useCallback(() => {
    authEpochRef.current += 1;
    setMe(null);
    setBest(loadGuest().best);
    setWk({});
    setProgress(loadProgress(null));
    setQuickWorkout(null);
    setSearch('');
  }, []);

  const handleSignOut = async () => {
    sfx.tap();
    userSignOutRef.current = true;
    try {
      if (sb) await sb.auth.signOut();
    } catch {
      // ignore
    } finally {
      userSignOutRef.current = false;
    }
    clearSessionState();
    setView('home');
  };

  // Sesiune expirată sau închisă din altă filă: revino la modul oaspete, ca la
  // deconectare. Reacționăm doar dacă aplicația chiar avea o sesiune (evită
  // evenimentele de boot fără sesiune).
  const hadSessionRef = useRef(false);
  // P66: deconectarea făcută de utilizator nu afișează mesajul „sesiunea a expirat”.
  const userSignOutRef = useRef(false);
  useEffect(() => {
    hadSessionRef.current = Boolean(me);
  }, [me]);
  useEffect(() => {
    if (!sb) return;
    const { data } = sb.auth.onAuthStateChange((event) => {
      if (event === 'SIGNED_OUT' && hadSessionRef.current) {
        const expired = !userSignOutRef.current;
        clearSessionState();
        if (expired) {
          // P66: sesiunea s-a închis singură — spunem ce s-a întâmplat și cum continuăm.
          openLogin(tr('Sesiunea a expirat. Intră din nou în cont ca să continui.'));
        } else {
          setView('home');
        }
      }
    });
    return () => data.subscription.unsubscribe();
  }, [clearSessionState, openLogin]);

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const u = username.trim();
    const p = password;
    if (!u || !p || loginBusy) return;
    if (!sb) {
      setLoginMsg(tr('Serviciul nu răspunde acum. Încearcă din nou puțin mai târziu.'));
      setLoginKind('platform');
      // P16 — platformă indisponibilă = eroare recuperabilă: parola se golește
      // și se ascunde, numele de utilizator rămâne (nu se pierd date nesensibile).
      setPassword('');
      setShowPw(false);
      return;
    }
    sfx.tap();
    setLoginBusy(true);
    setLoginMsg('');
    setLoginKind('none');
    try {
      const email = u.includes('@') ? u : u.toLowerCase() + MAIL_DOMAIN;
      const { data, error } = await net(sb.auth.signInWithPassword({ email, password: p }));
      if (error || !data.user) {
        throw error || Object.assign(new Error('Invalid credentials'), { status: 400 });
      }
      await net(loadUserProfile(data.user.id));
      setPassword('');
      setLoginKind('none');
      sfx.record();
      setView('home');
    } catch (err) {
      sfx.bad();
      // Eroare de rețea ≠ credențiale greșite: mesaj distinct, tradus în ambele limbi.
      const status = (err as { status?: number } | null)?.status;
      setLoginMsg(
        typeof status === 'number'
          ? tr('Nume sau parolă greșite.')
          : tr('Conexiunea a eșuat. Verifică internetul și încearcă din nou.')
      );
      setLoginKind(typeof status === 'number' ? 'auth' : 'network');
      // P16 — după orice eroare de autentificare/rețea: parola se golește și se ascunde,
      // numele de utilizator (nesensibil) rămâne — datele introduse nu se pierd.
      setPassword('');
      setShowPw(false);
      setLoginBusy(false);
    }
  };

  const openLeaderboard = () => {
    sfx.tap();
    if (!me) return openLogin(tr('Clasamentul e pentru conturi. Conectează-te.'));
    if (!sb) return openLogin(tr('Serviciul nu răspunde acum. Încearcă din nou puțin mai târziu.'));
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
      return openLogin(tr(LOCKMSG));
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
      return openLogin(tr(LOCKMSG));
    }
    setActiveGameId(id);
    setActiveLevel(lv);
    setPlayNonce((n) => n + 1);
    roundActiveRef.current = true;
    setView('game');
  };

  const startQuickWorkout = () => {
    // P60: antrenamentul folosește doar jocuri fără cronometru (se termină prin runde).
    const gameIds = ['flash', 'read', 'pairs'];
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

  // Provocarea zilei: salvează rezultatul oficial al zilei + marchează ziua activă.
  const handleChallengeFinish = useCallback(
    (r: LightningResult, official: boolean, key: string) => {
      if (!official) return;
      setChallengeData((prev) => {
        const next = recordChallengePlay(prev, {
          dateKey: key,
          correct: r.correct,
          total: r.total,
          timeMs: r.timeMs,
          at: Date.now(),
          official: true,
        });
        saveChallenge(next);
        return next;
      });
      setProgress((prev) => {
        if (prev.activeDays.includes(key)) return prev;
        const activeDays = [...prev.activeDays, key];
        const next: ProgressData = {
          ...prev,
          activeDays,
          bestStreak: Math.max(prev.bestStreak, getStreakInfo(activeDays).best),
        };
        saveProgress(me?.id ?? null, next);
        return next;
      });
    },
    [me]
  );

  // Duel cu link: înregistrează verdictul în statistici.
  const handleDuelFinish = useCallback(
    (r: LightningResult, ch: DuelChallenge, v: DuelVerdict) => {
      setDuelStats((prev) => {
        const next = recordDuel(prev, v, r.correct, ch.correct, ch.name);
        saveDuelStats(next);
        return next;
      });
    },
    []
  );

  const clearIncoming = useCallback(() => {
    setIncomingDuel(null);
    setIncomingResult(null);
  }, []);

  const handleGameEnd = useCallback(
    (score: number, meta: RoundMeta) => {
      const game = GAME_MAP[activeGameId];
      if (!game) return;
      if (quickWorkout) {
        // P60: practica nu modifică recordul, progresul, insignele sau baza de date.
        const practiceOld = best[`${game.id}_${activeLevel}`] || 0;
        setResult({
          game,
          level: activeLevel,
          score,
          oldBest: practiceOld,
          newBest: practiceOld,
          stars: 0,
          isRecord: false,
          message: tr('Antrenament terminat. Scorul nu intră în clasament și nu schimbă recordul.'),
          meta,
          newBadges: [],
          completedMissions: [],
        });
        setView('res');
        return;
      }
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
        // P2-5: dacă nu există rețea, operațiile se pun în coadă și se
        // retrimite la reconectare — nicio rundă nu se pierde.
        sendOrQueue(me.id, 'score', {
          g: game.id,
          lv: activeLevel,
          sc: Math.min(score, 2000),
        });
        // P0-1: runda se înregistrează și în progresul bogat (istoric,
        // statistici zilnice, insigne) — funcții existente în baza de date.
        sendOrQueue(me.id, 'round', {
          p_game: game.id,
          p_level: activeLevel,
          p_score: Math.min(score, 2000),
          p_is_record: isRec,
          p_correct: meta.correct,
          p_mistakes: meta.mistakes,
          p_max_combo: meta.maxCombo,
          p_day: todayKey(new Date()),
        });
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
          ? [tr('Un început grozav! Primul tău rezultat la acest nivel e salvat. 🌟')]
          : isRec
          ? [tr('Bravo, campionule! Ai doborât recordul! 🎉'), tr('Super! Ai făcut progrese constante. 🚀')]
          : score === 0
          ? [
              oldBest === 0
                ? tr('Nicio problemă, prima încercare e de încălzire. Poți încerca din nou. 🌈')
                : tr('Runda a fost mai grea. Poți încerca din nou oricând. 🌈'),
            ]
          : score >= oldBest * 0.8
          ? [tr('Aproape! O rundă în plus și poate iese mai bine. 💪')]
          : [tr('Bine jucat! Cu exercițiu îți iese tot mai ușor. ⭐'), tr('Ești pe drumul cel bun, continuă! 😊')];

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
    [activeGameId, activeLevel, best, me, progress, wk, quickWorkout]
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
    return GAMES.filter((g) => [g.n, g.d, tr(g.n), tr(g.d)].some(text => norm(text).includes(nq)));
    // `tr` citește limba din stare de modul (invizibil pentru regulă); `lang`
    // invalidată memo-ul la schimbarea limbii — dependință intenționată.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, lang]);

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

  // Obiectul comun pentru ecrane (tip derivat automat — fără tipuri duplicate).
  return {
    lang,
    waking,
    setWaking,
    soundOn,
    setSoundOn,
    launchDaily,
    setLaunchDaily,
    vibrateOn,
    setVibrateOn,
    prefs,
    setPrefs,
    quickWorkout,
    setQuickWorkout,
    view,
    setView,
    me,
    setMe,
    best,
    setBest,
    wk,
    setWk,
    progress,
    setProgress,
    toastBadge,
    setToastBadge,
    activeGroupId,
    setActiveGroupId,
    activeGameId,
    setActiveGameId,
    activeLevel,
    setActiveLevel,
    playNonce,
    setPlayNonce,
    result,
    setResult,
    resLocked,
    setResLocked,
    lbGame,
    setLbGame,
    lbLevel,
    setLbLevel,
    loginMsg,
    setLoginMsg,
    loginKind,
    setLoginKind,
    username,
    setUsername,
    password,
    setPassword,
    showPw,
    setShowPw,
    loginBusy,
    setLoginBusy,
    search,
    setSearch,
    loadUserProfile,
    weeklyPoints,
    freeLevelsDone,
    earnedStars,
    maxStars,
    streak,
    dailyMissions,
    dailyMissionsDone,
    featuredMission,
    favoriteGames,
    toggleSound,
    toggleVibrate,
    toggleCountdown,
    toggleAccessibilityPref,
    toggleFavorite,
    openLogin,
    handleSignOut,
    handleLoginSubmit,
    openLeaderboard,
    openGroup,
    openPick,
    startGame,
    startQuickWorkout,
    continueQuickWorkout,
    handleSpecialWin,
    handleReadingResult,
    handleGameEnd,
    handleChallengeFinish,
    handleDuelFinish,
    clearIncoming,
    challengeData,
    duelStats,
    incomingDuel,
    incomingResult,
    searchResults,
    activeGame,
    activeGroup,
    nextStarHint,
  };
}

export type AppApi = ReturnType<typeof useApp>;
