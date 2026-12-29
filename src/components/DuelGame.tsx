import React, { useCallback, useEffect, useRef, useState } from 'react';
import { tr } from '../lib/i18n';
import { ArrowLeft, Bot, Swords } from 'lucide-react';
import ThemeToggle from './ThemeToggle';
import { nums, rnd } from '../lib/constants';
import { net, sb } from '../lib/supabase';
import { ToyButton } from './ToyButton';
import { sfx } from '../lib/sound';
import { ConfettiBurst } from './Mascot';
import { Emoji, Glyph } from "./Glyph";
import { ModalDialog } from './ModalDialog';

interface DuelQuestion {
  t: string;
  o: Array<string | number>;
  c?: number;
}

interface DuelPayload {
  id?: string;
  status: 'waiting' | 'playing' | 'active' | 'finished';
  opp_name?: string;
  cur: number;
  total: number;
  q?: DuelQuestion;
  q_done?: boolean;
  correct?: number;
  my_wrong?: boolean;
  opp_wrong?: boolean;
  s_me: number;
  s_opp: number;
  winner?: 'me' | 'opp' | null;
  result?: 'me' | 'opp' | 'draw';
  reason?: string;
  ms_start?: number;
  ms_left?: number;
}

type BotSpeed = 'slow' | 'med' | 'fast';

const BOT_SPEEDS: Array<{ id: BotSpeed; e: string; n: string; minMs: number; maxMs: number; acc: number }> = [
  { id: 'slow', e: '🐣', n: 'Începător', minMs: 4200, maxMs: 7600, acc: 0.72 },
  { id: 'med', e: '🤖', n: 'Rapid', minMs: 2600, maxMs: 5200, acc: 0.85 },
  { id: 'fast', e: '⚡', n: 'Fulger', minMs: 1600, maxMs: 3400, acc: 0.93 },
];

function buildLocalDuelQuestions(total = 10): Array<{ t: string; o: number[]; c: number }> {
  const out: Array<{ t: string; o: number[]; c: number }> = [];
  for (let i = 0; i < total; i++) {
    const type = i < 3 ? rnd(0, 1) : rnd(0, 2);
    let t = '';
    let ans = 0;
    if (type === 0) {
      const a = rnd(4, 24 + i * 3);
      const b = rnd(3, 22 + i * 2);
      ans = a + b;
      t = `${a} + ${b}`;
    } else if (type === 1) {
      let a = rnd(8, 36 + i * 3);
      let b = rnd(3, 25 + i * 2);
      if (b > a) [a, b] = [b, a];
      ans = a - b;
      t = `${a} − ${b}`;
    } else {
      const a = rnd(2, 9 + (i > 7 ? 3 : 0));
      const b = rnd(2, 9);
      ans = a * b;
      t = `${a} × ${b}`;
    }
    const [o, c] = nums(ans);
    out.push({ t, o, c });
  }
  return out;
}

interface DuelGameProps {
  myName: string;
  onExitToOnline: () => void;
  onRequireLogin: (msg: string) => void;
  onWin?: () => void;
}

export const DuelGame: React.FC<DuelGameProps> = ({
  myName,
  onExitToOnline,
  onRequireLogin,
  onWin,
}) => {
  const [screen, setScreen] = useState<'menu' | 'wait' | 'play'>('menu');
  const [mode, setMode] = useState<'online' | 'bot'>('online');
  const [botSpeed, setBotSpeed] = useState<BotSpeed>('med');
  const [viewData, setViewData] = useState<DuelPayload | null>(null);
  const [t0, setT0] = useState<number>(() => Date.now());
  const [now, setNow] = useState<number>(() => Date.now());
  const [sel, setSel] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [showLeave, setShowLeave] = useState(false);
  const duelContRef = useRef<HTMLButtonElement>(null);

  const sessionRef = useRef(0);
  const gidRef = useRef<string | null>(null);
  const phaseRef = useRef<'wait' | 'play'>('wait');
  const busyRef = useRef(false);
  const lastCurRef = useRef<number>(-1);
  const lastDoneRef = useRef<boolean>(false);
  const endPlayedRef = useRef<boolean>(false);
  const onWinRef = useRef(onWin);
  useEffect(() => {
    onWinRef.current = onWin;
  }, [onWin]);

  // Refs for local bot duel engine
  const botTimersRef = useRef<number[]>([]);
  const botQsRef = useRef<Array<{ t: string; o: number[]; c: number }>>([]);
  const botStateRef = useRef<{
    cur: number;
    sMe: number;
    sOpp: number;
    myWrong: boolean;
    oppWrong: boolean;
    done: boolean;
    speed: (typeof BOT_SPEEDS)[number];
  } | null>(null);

  const clearBotTimers = useCallback(() => {
    for (const id of botTimersRef.current) window.clearTimeout(id);
    botTimersRef.current = [];
  }, []);

  useEffect(() => {
    const ref = sessionRef;
    return () => {
      ref.current++;
      clearBotTimers();
    };
  }, [clearBotTimers]);

  useEffect(() => {
    if (screen !== 'play') return;
    const iv = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(iv);
  }, [screen]);

  const sync = useCallback((sid: number, v: DuelPayload | null) => {
    if (sessionRef.current !== sid || !v) return;
    if (v.id) gidRef.current = v.id;
    setViewData(v);
    setT0(Date.now());
    setNow(Date.now());

    if (v.status === 'waiting') {
      phaseRef.current = 'wait';
      setScreen('wait');
      return;
    }

    phaseRef.current = 'play';
    setScreen('play');

    if (lastCurRef.current !== v.cur) {
      lastCurRef.current = v.cur;
      lastDoneRef.current = false;
      setSel(null);
    }

    if (v.q_done && !lastDoneRef.current) {
      lastDoneRef.current = true;
      if (v.winner === 'me') sfx.ok();
      else if (v.winner === 'opp') sfx.bad();
    }

    if (v.status === 'finished') {
      setShowLeave(false);
      if (!endPlayedRef.current) {
        endPlayedRef.current = true;
        if (v.result === 'me') {
          sfx.record();
          onWinRef.current?.();
        } else {
          sfx.finish();
        }
      }
    }
  }, []);

  /* -------------------- LOCAL BOT DUEL ENGINE -------------------- */
  const finishBotDuel = useCallback(
    (sid: number, reason = 'completed', forfeit = false) => {
      if (sessionRef.current !== sid) return;
      clearBotTimers();
      const st = botStateRef.current;
      if (!st) return;
      const result: 'me' | 'opp' | 'draw' = forfeit
        ? 'opp'
        : st.sMe > st.sOpp
        ? 'me'
        : st.sOpp > st.sMe
        ? 'opp'
        : 'draw';
      sync(sid, {
        status: 'finished',
        opp_name: `${tr('Robot')} ${tr(st.speed.n)}`,
        cur: st.cur,
        total: botQsRef.current.length,
        s_me: st.sMe,
        s_opp: st.sOpp,
        result,
        reason,
      });
    },
    [clearBotTimers, sync]
  );

  const launchBotRoundRef = useRef<(sid: number, idx: number, withCountdown: boolean) => void>(
    () => {},
  );
  const launchBotRound = useCallback(
    (sid: number, idx: number, withCountdown: boolean) => {
      if (sessionRef.current !== sid) return;
      clearBotTimers();
      const st = botStateRef.current;
      const qs = botQsRef.current;
      if (!st || idx >= qs.length) {
        finishBotDuel(sid);
        return;
      }
      st.cur = idx;
      st.myWrong = false;
      st.oppWrong = false;
      st.done = false;
      const q = qs[idx];
      const startDelay = withCountdown ? 2800 : 0;

      const pushView = (msLeft: number, msStart = 0, winner: 'me' | 'opp' | null = null) => {
        sync(sid, {
          status: 'active',
          opp_name: `${tr('Robot')} ${tr(st.speed.n)}`,
          cur: idx,
          total: qs.length,
          q: { t: q.t, o: q.o },
          q_done: st.done,
          correct: st.done ? q.c : undefined,
          my_wrong: st.myWrong,
          opp_wrong: st.oppWrong,
          s_me: st.sMe,
          s_opp: st.sOpp,
          winner,
          ms_start: msStart,
          ms_left: msLeft,
        });
      };

      const roundEnd = (winner: 'me' | 'opp' | null) => {
        if (st.done || sessionRef.current !== sid) return;
        st.done = true;
        clearBotTimers();
        if (winner === 'me') st.sMe++;
        else if (winner === 'opp') st.sOpp++;
        pushView(0, 0, winner);
        const nxt = window.setTimeout(() => {
          if (idx + 1 >= qs.length) finishBotDuel(sid);
          else launchBotRoundRef.current(sid, idx + 1, false);
        }, 1400);
        botTimersRef.current.push(nxt);
      };

      if (withCountdown) {
        pushView(12000, startDelay, null);
      } else {
        pushView(12000, 0, null);
      }

      const beginRound = () => {
        if (sessionRef.current !== sid || st.done) return;
        if (withCountdown) pushView(12000, 0, null);

        const roundStartAt = Date.now();
        // Schedule robot attempt
        const delay = rnd(st.speed.minMs, st.speed.maxMs);
        const botT = window.setTimeout(() => {
          if (sessionRef.current !== sid || st.done) return;
          const isRight = Math.random() < st.speed.acc;
          if (isRight) {
            roundEnd('opp');
          } else {
            st.oppWrong = true;
            if (st.myWrong) {
              roundEnd(null);
            } else {
              const rem = Math.max(0, 12000 - (Date.now() - roundStartAt));
              pushView(rem, 0, null);
            }
          }
        }, delay);
        botTimersRef.current.push(botT);

        // Schedule 12s timeout
        const outT = window.setTimeout(() => {
          if (sessionRef.current !== sid || st.done) return;
          roundEnd(null);
        }, 12000);
        botTimersRef.current.push(outT);
      };

      if (withCountdown) {
        botTimersRef.current.push(window.setTimeout(beginRound, startDelay));
      } else {
        beginRound();
      }
    },
    [clearBotTimers, finishBotDuel, sync]
  );
  useEffect(() => {
    launchBotRoundRef.current = launchBotRound;
  }, [launchBotRound]);

  const startBotDuel = () => {
    sfx.tap();
    clearBotTimers();
    const sid = ++sessionRef.current;
    const sp = BOT_SPEEDS.find((x) => x.id === botSpeed) || BOT_SPEEDS[1];
    botQsRef.current = buildLocalDuelQuestions(10);
    botStateRef.current = {
      cur: 0,
      sMe: 0,
      sOpp: 0,
      myWrong: false,
      oppWrong: false,
      done: false,
      speed: sp,
    };
    gidRef.current = null;
    phaseRef.current = 'play';
    busyRef.current = false;
    lastCurRef.current = -1;
    lastDoneRef.current = false;
    endPlayedRef.current = false;
    setMode('bot');
    setSel(null);
    setBusy(false);
    setShowLeave(false);
    setScreen('play');
    launchBotRound(sid, 0, true);
  };

  /* -------------------- LIVE ONLINE DUEL -------------------- */
  const startSearch = () => {
    sfx.tap();
    clearBotTimers();
    if (!sb) {
      onRequireLogin(tr('Serviciul nu răspunde acum. Încearcă din nou puțin mai târziu.'));
      return;
    }
    const sid = ++sessionRef.current;
    gidRef.current = null;
    phaseRef.current = 'wait';
    busyRef.current = false;
    lastCurRef.current = -1;
    lastDoneRef.current = false;
    endPlayedRef.current = false;
    setMode('online');
    setViewData(null);
    setSel(null);
    setBusy(false);
    setShowLeave(false);
    setScreen('wait');

    const pollMs = (window as unknown as { __dup?: number }).__dup || 700;

    const loop = async () => {
      if (sessionRef.current !== sid) return;
      if (!busyRef.current && sb) {
        try {
          const playing = phaseRef.current === 'play' && gidRef.current;
          const res = playing
            ? await sb.rpc('duel_get', { gid: gidRef.current })
            : await sb.rpc('duel_join');
          if (sessionRef.current !== sid) return;
          if (res.error) throw res.error;
          sync(sid, res.data as DuelPayload);
        } catch {
          // silently retry
        }
      }
      if (sessionRef.current === sid) {
        setTimeout(loop, pollMs);
      }
    };
    loop();
  };

  const cancelSearch = async () => {
    sfx.tap();
    clearBotTimers();
    const gid = gidRef.current;
    const wasWait = phaseRef.current !== 'play';
    sessionRef.current++;
    gidRef.current = null;
    if (gid && wasWait && sb) {
      try {
        await sb.rpc('duel_cancel', { gid });
      } catch {
        // ignore
      }
    }
    setScreen('menu');
  };

  const handleAnswer = useCallback(
    async (idx: number) => {
      if (!viewData || busyRef.current || viewData.q_done || viewData.my_wrong) return;

      if (mode === 'bot') {
        const st = botStateRef.current;
        const sid = sessionRef.current;
        if (!st || st.done || st.myWrong) return;
        const q = botQsRef.current[st.cur];
        if (!q) return;
        setSel(idx);
        const rem = Math.max(0, (viewData.ms_left ?? 12000) - (Date.now() - t0));

        if (idx === q.c) {
          st.done = true;
          st.sMe++;
          clearBotTimers();
          sync(sid, {
            status: 'active',
            opp_name: `${tr('Robot')} ${tr(st.speed.n)}`,
            cur: st.cur,
            total: botQsRef.current.length,
            q: { t: q.t, o: q.o },
            q_done: true,
            correct: q.c,
            my_wrong: false,
            opp_wrong: st.oppWrong,
            s_me: st.sMe,
            s_opp: st.sOpp,
            winner: 'me',
            ms_start: 0,
            ms_left: 0,
          });
          const curAtWin = st.cur;
          botTimersRef.current.push(
            window.setTimeout(() => {
              if (curAtWin + 1 >= botQsRef.current.length) finishBotDuel(sid);
              else launchBotRound(sid, curAtWin + 1, false);
            }, 1300)
          );
        } else {
          sfx.bad();
          st.myWrong = true;
          if (st.oppWrong) {
            st.done = true;
            clearBotTimers();
            sync(sid, {
              status: 'active',
              opp_name: `${tr('Robot')} ${tr(st.speed.n)}`,
              cur: st.cur,
              total: botQsRef.current.length,
              q: { t: q.t, o: q.o },
              q_done: true,
              correct: q.c,
              my_wrong: true,
              opp_wrong: true,
              s_me: st.sMe,
              s_opp: st.sOpp,
              winner: null,
              ms_start: 0,
              ms_left: 0,
            });
            const curAtFail = st.cur;
            botTimersRef.current.push(
              window.setTimeout(() => {
                if (curAtFail + 1 >= botQsRef.current.length) finishBotDuel(sid);
                else launchBotRound(sid, curAtFail + 1, false);
              }, 1300)
            );
          } else {
            sync(sid, {
              status: 'active',
              opp_name: `${tr('Robot')} ${tr(st.speed.n)}`,
              cur: st.cur,
              total: botQsRef.current.length,
              q: { t: q.t, o: q.o },
              q_done: false,
              my_wrong: true,
              opp_wrong: false,
              s_me: st.sMe,
              s_opp: st.sOpp,
              winner: null,
              ms_start: 0,
              ms_left: rem,
            });
          }
        }
        return;
      }

      if (!sb || !gidRef.current) return;
      sfx.tap();
      const sid = sessionRef.current;
      setSel(idx);
      setBusy(true);
      busyRef.current = true;
      try {
        const res = await sb.rpc('duel_answer', { gid: gidRef.current, idx });
        setBusy(false);
        busyRef.current = false;
        if (res.error) throw res.error;
        const data = res.data as DuelPayload;
        if (data.my_wrong && !viewData.my_wrong) sfx.bad();
        sync(sid, data);
      } catch {
        setBusy(false);
        busyRef.current = false;
      }
    },
    [clearBotTimers, finishBotDuel, launchBotRound, mode, sync, t0, viewData]
  );

  // Keyboard shortcuts 1-4 during active duel question
  useEffect(() => {
    if (screen !== 'play' || !viewData || viewData.status === 'finished' || showLeave) return;
    const isStart = !viewData.q_done && (viewData.ms_start ?? 0) - (Date.now() - t0) > 0;
    if (isStart || viewData.q_done || viewData.my_wrong || !viewData.q) return;

    const onKey = (e: KeyboardEvent) => {
      const idx = Number(e.key) - 1;
      if (idx >= 0 && viewData.q && idx < viewData.q.o.length) {
        e.preventDefault();
        handleAnswer(idx);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [handleAnswer, screen, showLeave, t0, viewData]);

  const handleForfeit = async () => {
    sfx.tap();
    setShowLeave(false);
    if (mode === 'bot') {
      finishBotDuel(sessionRef.current, 'forfeit', true);
      return;
    }
    if (!sb || !gidRef.current) {
      setScreen('menu');
      return;
    }
    const sid = sessionRef.current;
    try {
      const res = await net(sb.rpc('duel_leave', { gid: gidRef.current }));
      if (res.error) throw res.error;
      sync(sid, res.data as DuelPayload);
    } catch {
      // ignore
    }
  };

  if (screen === 'menu') {
    return (
      <div className="anim-fade-up">
        <header className="flex items-center justify-between gap-2 mb-4">
          <button
            type="button"
            className="toy-btn toy-icon-btn"
            onClick={() => {
              sfx.tap();
              onExitToOnline();
            }}
            aria-label={tr('Înapoi')}
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="text-2xl font-extrabold text-[var(--h-253358)] m-0">{tr('⚔️ Duelul minții')}</h1>
          <ThemeToggle />
        </header>

        <div className="bg-card/95 rounded-3xl p-5 border-2 border-[var(--h-bfe2f5)] shadow-[0_6px_0_var(--h-8ec5e8)] mb-4">
          <div className="flex justify-center mb-3">
            <span className="w-16 h-16 rounded-2xl bg-[var(--h-ffe470)] border-2 border-[var(--h-dfb930)] flex items-center justify-center shadow-[0_4px_0_var(--h-dfb930)]">
              <Swords className="w-9 h-9 text-[var(--h-253358)]" />
            </span>
          </div>
          <h2 className="text-center text-xl font-extrabold text-[var(--h-e23b48)] mb-2">
            {tr('Față în față, în timp real!')}
          </h2>
          <p className="font-body text-[14.5px] text-[var(--h-433769)] leading-relaxed text-center mb-4">
            {tr('Doi jucători primesc aceleași')} <b>{tr('10 calcule')}</b>. <b>{tr('Primul care răspunde corect')}</b> {tr('ia\n            punctul. Dacă greșești, aștepți următorul calcul. Ai 12 secunde per calcul.')}
          </p>
          <div className="grid grid-cols-3 gap-2 text-center text-xs font-bold text-[var(--h-253358)]">
            <div className="bg-[var(--h-fff4d6)] rounded-xl p-2.5 border border-[var(--h-cfe8f8)]">
              <div><Glyph name="digits" size={22} /></div>{tr('10 calcule')}
            </div>
            <div className="bg-[var(--h-ffe8f2)] rounded-xl p-2.5 border border-[var(--h-ffc9de)]">
              <div><Glyph name="clock" size={22} /></div>{tr('12s / rundă')}
            </div>
            <div className="bg-[var(--h-e3f4ff)] rounded-xl p-2.5 border border-[var(--h-b8e0fa)]">
              <div><Glyph name="bolt" size={22} /></div>{tr('Cel mai rapid')}
            </div>
          </div>
        </div>

        <ToyButton variant="primary" tone="start" oneShot={!!sb} className="w-full text-lg mb-4" onClick={startSearch}>
          {tr('🌐 Caută adversar online')}
        </ToyButton>

        {/* Local Practice vs Robot */}
        <div className="bg-card/90 rounded-3xl p-4 border-2 border-[var(--h-bfe2f5)] shadow-[0_4px_0_var(--h-8ec5e8)]">
          <div className="flex items-center justify-between mb-2.5">
            <span className="font-extrabold text-sm text-[var(--h-253358)] flex items-center gap-1.5">
              <Bot className="w-4 h-4 text-[var(--h-19a352)]" />
              {tr('Antrenament vs Robot')}
            </span>
            <span className="text-[11px] font-bold bg-[var(--h-dcfce7)] text-[var(--h-145e32)] px-2 py-0.5 rounded-full">
              {tr('fără așteptare')}
            </span>
          </div>
          <div className="grid grid-cols-3 gap-2 mb-3">
            {BOT_SPEEDS.map((sp) => (
              <button
                key={sp.id}
                type="button"
                onClick={() => {
                  sfx.tap();
                  setBotSpeed(sp.id);
                }}
                className={`toy-btn rounded-xl py-2 px-1 text-center border-2 text-xs font-extrabold ${
                  botSpeed === sp.id
                    ? 'bg-[var(--h-83eba6)] border-[var(--h-46bc70)] text-[var(--h-144728)] shadow-[0_3px_0_var(--h-46bc70)]'
                    : 'bg-[var(--h-f6fbff)] border-[var(--h-bfe2f5)] text-[var(--h-4a5a82)] shadow-[0_2px_0_var(--h-8ec5e8)]'
                }`}
              >
                <span className="block leading-none mb-0.5"><Emoji code={sp.e} size={18} /></span>
                {tr(sp.n)}
              </button>
            ))}
          </div>
          <ToyButton
            variant="primary"
            tone="start"
            oneShot
            className="w-full"
            onClick={startBotDuel}
          >
            {tr('⚔️ Pornește duelul de antrenament')}
          </ToyButton>
        </div>
      </div>
    );
  }

  if (screen === 'wait' || !viewData) {
    return (
      <div className="anim-fade-up">
        <header className="flex items-center justify-between gap-2 mb-4">
          <button
            type="button"
            className="toy-btn toy-icon-btn"
            onClick={cancelSearch}
            aria-label={tr('Anulează')}
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="text-xl font-extrabold text-[var(--h-253358)] m-0">{tr('⚔️ Duelul minții')}</h1>
          <ThemeToggle />
        </header>

        <div className="bg-card/95 rounded-3xl p-7 text-center border-2 border-[var(--h-bfe2f5)] shadow-[0_6px_0_var(--h-8ec5e8)] mt-4">
          <div className="text-6xl mb-3 anim-float inline-block"><Glyph name="search" size={56} /></div>
          <h2 className="text-2xl font-extrabold text-[var(--h-e23b48)] mb-2">{tr('Se caută un adversar…')}</h2>
          <p className="font-body text-sm text-[var(--h-4a5a82)] leading-relaxed mb-5">
            {tr('Aștepți până se conectează alt jucător. Dacă este deja cineva în așteptare, duelul\n            începe automat.')}
          </p>
          <button type="button" className="toy-btn toy-sec w-full" onClick={cancelSearch}>
            {tr('Anulează căutarea')}
          </button>
        </div>
      </div>
    );
  }

  const elapsed = now - t0;
  const startRemain = (viewData.ms_start ?? 0) - elapsed;
  const isFinished = viewData.status === 'finished';
  const isCountdown = !isFinished && !viewData.q_done && startRemain > 0;
  const leftMs = Math.max(0, (viewData.ms_left ?? 0) - elapsed);
  const barPct = Math.max(0, Math.min(100, leftMs / 120));

  return (
    <div className="anim-fade-up relative max-w-[780px] mx-auto">
      {isFinished && viewData.result === 'me' && <ConfettiBurst />}

      <header className="flex items-center justify-between gap-2 mb-3">
        <button
          type="button"
          className="toy-btn toy-icon-btn"
          onClick={() => {
            sfx.tap();
            if (isFinished) {
              clearBotTimers();
              sessionRef.current++;
              setScreen('menu');
            } else {
              setShowLeave(true);
            }
          }}
          aria-label={tr('Înapoi')}
        >
          <ArrowLeft className="w-5 h-5" />
        </button>

        {/* Live VS Scoreboard */}
        <div className="flex-1 flex items-center justify-center gap-2 bg-card rounded-2xl px-3 py-1.5 border-2 border-[var(--h-bfe2f5)] shadow-[0_3px_0_var(--h-8ec5e8)] min-w-0">
          <span className="text-xs font-extrabold text-[var(--h-253358)] truncate max-w-[90px]">
            {myName}
          </span>
          <span className="bg-[var(--h-ffe470)] text-[var(--h-253358)] font-extrabold text-base px-2.5 py-0.5 rounded-xl shrink-0">
            {viewData.s_me} : {viewData.s_opp}
          </span>
          <span className="text-xs font-extrabold text-[var(--h-5b6a91)] truncate max-w-[110px]">
            {viewData.opp_name || '?'}
          </span>
        </div>
      </header>

      {isFinished ? (
        <div className="bg-card/95 rounded-3xl p-7 text-center border-2 border-[var(--h-bfe2f5)] shadow-[0_6px_0_var(--h-8ec5e8)] mt-4">
          <div className="text-7xl anim-big-pop inline-block mb-2">
            {viewData.result === "me" ? <Glyph name="trophy" size={48} /> : viewData.result === "draw" ? <Glyph name="handshake" size={48} /> : <Glyph name="loop" size={48} />}
          </div>
          <h2 className="text-5xl font-extrabold text-[var(--h-e23b48)] my-1">
            {viewData.s_me} : {viewData.s_opp}
          </h2>
          <p className="text-lg font-extrabold text-[var(--h-253358)] mb-5">
            {viewData.result === 'me'
              ? viewData.reason === 'forfeit'
                ? tr('Adversarul a renunțat. Ai câștigat!')
                : tr('Ai câștigat duelul! 🎉')
              : viewData.result === 'draw'
              ? tr('Egalitate!')
              : viewData.reason === 'forfeit'
              ? tr('Ai renunțat.')
              : tr('Adversarul a câștigat. Revanșa?')}
          </p>
          <div className="space-y-2.5">
            <button
              type="button"
              className="toy-btn toy-pri w-full"
              onClick={mode === 'bot' ? startBotDuel : startSearch}
            >
              {mode === 'bot' ? tr('🔄 Revanșă vs Robot') : tr('⚔️ Alt duel online')}
            </button>
            <button
              type="button"
              className="toy-btn toy-sec w-full"
              onClick={() => {
                sfx.tap();
                clearBotTimers();
                sessionRef.current++;
                setScreen('menu');
              }}
            >
              {tr('Înapoi la meniu')}
            </button>
          </div>
        </div>
      ) : isCountdown ? (
        <div className="bg-card/95 rounded-3xl p-9 text-center border-2 border-[var(--h-bfe2f5)] shadow-[0_6px_0_var(--h-8ec5e8)] mt-4">
          <p className="font-bold text-[var(--h-5b6a91)] text-base mb-1">{tr('Pregătește-te!')}</p>
          <div
            key={Math.ceil(startRemain / 1000)}
            className="text-8xl font-extrabold text-[var(--h-e23b48)] my-3 anim-big-pop"
          >
            {Math.max(1, Math.ceil(startRemain / 1000))}
          </div>
          <p className="font-body text-sm text-[var(--h-5b6a91)]">
            {tr('Primul care răspunde corect ia punctul.')}
          </p>
        </div>
      ) : (
        viewData.q && (
          <div>
            <div className="flex items-center justify-between text-xs font-extrabold text-[var(--h-5b6a91)] px-1 mb-1.5">
              <span>
                {tr('Calculul')} {viewData.cur + 1} din {viewData.total}
              </span>
              <span>{Math.ceil(leftMs / 1000)} s</span>
            </div>

            <div className="h-3.5 bg-card rounded-full border-2 border-[var(--h-bfe2f5)] overflow-hidden mb-5">
              <div
                className="h-full w-full transition-[clip-path] duration-200 ease-linear"
                style={{
                  clipPath: `inset(0 ${100 - (barPct)}% 0 0)`,
                  background: 'linear-gradient(90deg,var(--h-26cc6b),var(--h-ffd43b),var(--h-e23b48))',
                }}
              />
            </div>

            <div className="bg-card/95 rounded-3xl py-8 px-4 border-2 border-[var(--h-bfe2f5)] shadow-[0_5px_0_var(--h-8ec5e8)] text-center mb-4">
              <div className="text-4xl sm:text-5xl font-extrabold text-[var(--h-253358)] tracking-tight">
                {viewData.q.t} = ?
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {viewData.q.o.map((opt, i) => {
                const disabled = Boolean(viewData.q_done || viewData.my_wrong || busy);
                const isOk = Boolean(viewData.q_done && i === viewData.correct);
                const isBad = Boolean(
                  sel === i && (viewData.my_wrong || (viewData.q_done && i !== viewData.correct))
                );
                return (
                  <button
                    key={i}
                    type="button"
                    disabled={disabled}
                    onClick={() => handleAnswer(i)}
                    className={`toy-btn opt-btn relative ${isOk ? 'is-ok' : isBad ? 'is-bad' : ''} ${
                      disabled && !isOk && !isBad ? 'opacity-60' : ''
                    }`}
                  >
                    <span className="hidden sm:inline-flex absolute top-1.5 left-2 text-[10px] font-bold opacity-35">
                      {i + 1}
                    </span>
                    {opt}
                  </button>
                );
              })}
            </div>

            <div className="min-h-[42px] flex items-center justify-center mt-4">
              {(() => {
                const msg = viewData.q_done
                  ? viewData.winner === 'me'
                    ? tr('🎉 Ai luat punctul!')
                    : viewData.winner === 'opp'
                    ? tr('⚡ Adversarul a fost mai rapid')
                    : tr('⏱️ Nimeni nu a răspuns corect')
                  : viewData.my_wrong
                  ? tr('❌ Greșit! Aștepți răspunsul adversarului…')
                  : viewData.opp_wrong
                  ? tr('🔥 Adversarul a greșit. Răspunde tu!')
                  : '';
                if (!msg) return null;
                return (
                  <p className="text-center font-extrabold text-sm sm:text-base text-[var(--h-253358)] bg-card/90 px-4 py-1.5 rounded-full border border-[var(--h-bfe2f5)] shadow-sm">
                    {tr(msg)}
                  </p>
                );
              })()}
            </div>
          </div>
        )
      )}

      {showLeave && (
        <ModalDialog
          label={tr('Ce vrei să faci?')}
          onEscape={() => {
            sfx.tap();
            setShowLeave(false);
          }}
          initialFocus={() => duelContRef.current}
          overlayClassName="fixed inset-0 bg-[var(--h-1a1033)]/55 backdrop-blur-[2px] flex items-center justify-center p-5 z-50"
          panelClassName="bg-card rounded-3xl p-5 w-full max-w-[340px] text-center border-2 border-[var(--h-bfe2f5)] shadow-2xl anim-fade-up"
        >
          <h3 className="text-xl font-extrabold text-[var(--h-253358)] mb-3">{tr('Ce vrei să faci?')}</h3>
          <div className="space-y-2.5">
            <button
              type="button"
              className="toy-btn toy-sec w-full text-[var(--h-c92a38)]"
              onClick={handleForfeit}
            >
              {tr('🏳️ Ieși și pierzi')}
            </button>
            <button
              ref={duelContRef}
              type="button"
              className="toy-btn toy-pri w-full"
              onClick={() => {
                sfx.tap();
                setShowLeave(false);
              }}
            >
              {tr('▶️ Continuă duelul')}
            </button>
          </div>
        </ModalDialog>
      )}
    </div>
  );
};
