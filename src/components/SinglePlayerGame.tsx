import React, { useCallback, useEffect, useRef, useState } from 'react';
import { GameIcon, UiIcon } from "./Glyph";
import { tr } from '../lib/i18n';
import { shouldSuggestEasier } from '../lib/easierHint';
import { Flame, RotateCcw } from 'lucide-react';
import { LV, type GameDef } from '../lib/constants';
import { TIMED_QUIZ_IDS } from '../lib/quizGenerators';
import type { RoundMeta } from '../lib/progress';
import { hasSeenRule, markRuleSeen, needsRuleCard } from '../lib/gameRules';
import { sfx } from '../lib/sound';
import { RulesModal } from './RulesModal';
import { ModalDialog } from './ModalDialog';
import type { EngineCtx } from './gameModes/types';
import { TimedQuizMode, CountMode, FlashSumMode, FastReadMode } from './gameModes/quizModes';
import {
  ReactMode,
  OddMode,
  GreenMode,
  SizeMode,
  HuntMode,
  SimonMode,
  SequenceTapMode,
  PatternMode,
  GoneMode,
} from './gameModes/attentionModes';
import { RedBallMode } from './gameModes/redBallMode';
import { NBackMode, PairsMode, DigitsMode, RecallMode, WhereMode } from './gameModes/memoryModes';
import { AnagramMode, SyllablesMode } from './gameModes/wordModes';

interface SinglePlayerGameProps {
  game: GameDef;
  level: number;
  useCountdown?: boolean;
  onBack: () => void;
  onRestart?: () => void;
  /** BL-8: sugestia „mai ușor puțin” — comută la nivelul de sub acesta. */
  onEasier?: () => void;
  onEnd: (score: number, meta: RoundMeta) => void;
}

interface ScoreBurst {
  id: number;
  text: string;
  good: boolean;
}

const TIMED_30_IDS = new Set([
  ...TIMED_QUIZ_IDS,
  'count',
  'react',
  'odd',
  'green',
  'size',
  'hunt',
  'nback',
]);

/* -------------------- SHARED CHOICE WIDGET -------------------- */

/* ==================== MAIN SINGLE-PLAYER WRAPPER ==================== */
export const SinglePlayerGame: React.FC<SinglePlayerGameProps> = ({
  game,
  level,
  useCountdown = false,
  onBack,
  onRestart,
  onEasier,
  onEnd,
}) => {
  const isTimed = TIMED_30_IDS.has(game.id);
  const [countdown, setCountdown] = useState<number>(isTimed && useCountdown ? 3 : 0);
  const [paused, setPaused] = useState(false);
  // P0-3: la prima pornire a unui joc, regulile se afișează înainte de rundă.
  const [rulesOpen, setRulesOpen] = useState(
    () => needsRuleCard(game.id) && !hasSeenRule(game.id),
  );
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [burst, setBurst] = useState<ScoreBurst | null>(null);
  // P59: feedbackul de punctaj rămâne vizibil și fără animație (mișcare redusă); se șterge după 900 ms.
  useEffect(() => {
    if (!burst) return;
    const t = window.setTimeout(() => setBurst(null), 900);
    return () => window.clearTimeout(t);
  }, [burst]);
  // P76: bara de timp se actualizează direct în DOM (fără setState la fiecare cadru);
  // React randează din nou doar când se schimbă secunda afișată (de ~o dată pe secundă).
  const timerFillRef = useRef<HTMLDivElement | null>(null);
  const timerSecRef = useRef<number>(30);
  const [secLeft, setSecLeft] = useState<number>(30);
  const [progressLabel, setProgressLabel] = useState<string>('');
  // P17: zona de joc (fallback de focus la închiderea dialogurilor) + butonul
  // „Continuă” din pauză (focusul inițial al dialogului de pauză).
  const gameAreaRef = useRef<HTMLDivElement>(null);
  const pauseContRef = useRef<HTMLButtonElement>(null);

  const scoreRef = useRef(0);
  const comboRef = useRef(0);
  const maxComboRef = useRef(0);
  const correctRef = useRef(0);
  const mistakesRef = useRef(0);
  const missedRef = useRef<string[]>([]);
  const pausedRef = useRef(false);
  const burstIdRef = useRef(0);
  const endedRef = useRef(false);
  const overRef = useRef(false);
  // Cronometru de joc efectiv (fără pauze) pentru scorurile bazate pe viteză.
  // Cutie mutabilă creată o dată (lazy) — Date.now() nu se re-evaluează la randări.
  const [clockRef] = useState(() => ({
    current: { start: Date.now(), pausedAcc: 0, pauseStart: 0 },
  }));
  const onEndRef = useRef(onEnd);
  useEffect(() => {
    onEndRef.current = onEnd;
  }, [onEnd]);

  // Pause flag mirrored for ChoiceView keyboard guard (și în timpul cardului de reguli)
  useEffect(() => {
    const frozen = paused || rulesOpen;
    pausedRef.current = frozen;
    document.body.dataset.mrPaused = frozen ? '1' : '0';
    const clk = clockRef.current;
    if (frozen) clk.pauseStart = Date.now();
    else if (clk.pauseStart) {
      clk.pausedAcc += Date.now() - clk.pauseStart;
      clk.pauseStart = 0;
    }
    return () => {
      document.body.dataset.mrPaused = '0';
    };
  }, [paused, rulesOpen, clockRef]);

  // Escape key toggles pause menu (nu și când cardul de reguli e deschis — îl închide RulesModal)
  useEffect(() => {
    if (countdown > 0 || rulesOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !endedRef.current) {
        e.preventDefault();
        sfx.tap();
        setPaused((p) => !p);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [countdown, rulesOpen]);

  // Optional 3-2-1 start countdown for timed games (așteaptă închiderea regulilor)
  useEffect(() => {
    if (countdown <= 0 || rulesOpen) return;
    sfx.countdown(false);
    const t = window.setTimeout(() => {
      if (countdown === 1) sfx.countdown(true);
      setCountdown((c) => Math.max(0, c - 1));
    }, 700);
    return () => window.clearTimeout(t);
  }, [countdown, rulesOpen]);

  const triggerBurst = useCallback((text: string, good: boolean) => {
    const id = ++burstIdRef.current;
    setBurst({ id, text, good });
  }, []);

  const finish = useCallback((finalScore?: number) => {
    if (endedRef.current) return;
    endedRef.current = true;
    overRef.current = true;
    onEndRef.current(finalScore !== undefined ? finalScore : scoreRef.current, {
      correct: correctRef.current,
      mistakes: mistakesRef.current,
      maxCombo: maxComboRef.current,
      missed: missedRef.current.length > 0 ? [...missedRef.current] : undefined,
    });
  }, []);

  // P1-6: protecție la închiderea accidentală a filei în timpul rundei.
  useEffect(() => {
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      if (endedRef.current) return;
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', onBeforeUnload);
    return () => window.removeEventListener('beforeunload', onBeforeUnload);
  }, []);

  // 30-second smooth pause-accurate timer for timed games
  useEffect(() => {
    if (!isTimed || countdown > 0) return;
    const totalMs = 30_000;
    let remMs = totalMs;
    let lastTs = Date.now();
    let rafId = 0;

    const tick = () => {
      if (endedRef.current) return;
      const now = Date.now();
      const dt = now - lastTs;
      lastTs = now;
      if (!pausedRef.current) {
        remMs = Math.max(0, remMs - dt);
        if (timerFillRef.current) {
          timerFillRef.current.style.clipPath = `inset(0 ${100 - (remMs / totalMs) * 100}% 0 0)`;
        }
        const sec = Math.ceil(remMs / 1000);
        if (sec !== timerSecRef.current) {
          timerSecRef.current = sec;
          setSecLeft(sec);
        }
        if (remMs <= 0) {
          overRef.current = true;
          finish(scoreRef.current);
          return;
        }
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isTimed, countdown, finish]);

  // BL-8: anti-frustrare — numără greșelile consecutive pentru sugestia „mai ușor”.
  const missStreakRef = useRef(0);
  const easierHandledRef = useRef(false);
  const [easierOffer, setEasierOffer] = useState(false);
  const registerMiss = () => {
    missStreakRef.current += 1;
    if (!endedRef.current && shouldSuggestEasier(missStreakRef.current, level, easierHandledRef.current)) {
      setEasierOffer(true);
    }
  };

  // Contextul motorului: creat o dată, lazy (inițializator useState — impur doar
  // la prima randare, nu repetat). La schimbarea jocului/nivelului componenta se
  // remontează prin key, deci contextul e mereu potrivit.
  const [ctx] = useState<EngineCtx>(() => ({
      lv: level,
      isTimedOver: () => overRef.current || endedRef.current,
      isPaused: () => pausedRef.current,
      activeElapsed: () => {
        const c = clockRef.current;
        const pausedNow = c.pauseStart ? Date.now() - c.pauseStart : 0;
        return Date.now() - c.start - c.pausedAcc - pausedNow;
      },
      setProgress: (pct, label) => {
        const shown = pct !== null ? Math.max(4, Math.min(100, pct)) : 100;
        if (timerFillRef.current) {
          timerFillRef.current.style.clipPath = `inset(0 ${100 - shown}% 0 0)`;
        }
        if (label !== undefined) setProgressLabel(label);
      },
      setScoreDirect: (n, burstText) => {
        scoreRef.current = n;
        setScore(n);
        if (burstText) triggerBurst(burstText, true);
      },
      noteResult: (ok, item) => {
        if (ok) {
          missStreakRef.current = 0;
          correctRef.current++;
          comboRef.current++;
          if (comboRef.current > maxComboRef.current) {
            maxComboRef.current = comboRef.current;
          }
        } else {
          registerMiss();
          mistakesRef.current++;
          comboRef.current = 0;
          if (item && missedRef.current.length < 8) missedRef.current.push(item);
        }
      },
      hit: (base = 5, comboBonus = 3) => {
        missStreakRef.current = 0;
        correctRef.current++;
        const nextCombo = comboRef.current + 1;
        comboRef.current = nextCombo;
        if (nextCombo > maxComboRef.current) maxComboRef.current = nextCombo;
        setCombo(nextCombo);
        const bonus = comboBonus > 0 && nextCombo >= 3 ? comboBonus : 0;
        const delta = base + bonus;
        scoreRef.current += delta;
        setScore(scoreRef.current);
        if (bonus > 0) {
          sfx.streak();
          triggerBurst(`+${delta}`, true);
        } else {
          sfx.ok();
          triggerBurst(`+${delta}`, true);
        }
        return scoreRef.current;
      },
      miss: (penalty = 3, item) => {
        registerMiss();
        mistakesRef.current++;
        comboRef.current = 0;
        setCombo(0);
        if (item && missedRef.current.length < 8) missedRef.current.push(item);
        const prev = scoreRef.current;
        scoreRef.current = Math.max(0, prev - penalty);
        setScore(scoreRef.current);
        sfx.bad();
        if (prev > scoreRef.current) {
          triggerBurst(`-${prev - scoreRef.current}`, false);
        }
        return scoreRef.current;
      },
      getScore: () => scoreRef.current,
      finish,
    }));
  // Notă: ctx.lv nu are nevoie de resincronizare — `level` e constant pe
  // montare (GameView remontează prin key la schimbarea nivelului/jocului).

  const renderGame = () => {
    if (TIMED_QUIZ_IDS.has(game.id)) return <TimedQuizMode id={game.id} ctx={ctx} />;
    switch (game.id) {
      case 'count':
        return <CountMode ctx={ctx} />;
      case 'react':
        return <ReactMode ctx={ctx} />;
      case 'odd':
        return <OddMode ctx={ctx} />;
      case 'green':
        return <GreenMode ctx={ctx} />;
      case 'redball':
        return <RedBallMode ctx={ctx} />;
      case 'size':
        return <SizeMode ctx={ctx} />;
      case 'hunt':
        return <HuntMode ctx={ctx} />;
      case 'nback':
        return <NBackMode ctx={ctx} />;
      case 'flash':
        return <FlashSumMode ctx={ctx} />;
      case 'read':
        return <FastReadMode ctx={ctx} />;
      case 'pairs':
        return <PairsMode ctx={ctx} />;
      case 'digits':
        return <DigitsMode reverse={false} ctx={ctx} />;
      case 'rev':
        return <DigitsMode reverse ctx={ctx} />;
      case 'simon':
        return <SimonMode ctx={ctx} />;
      case 'order':
        return <SequenceTapMode isAbc={false} ctx={ctx} />;
      case 'abc':
        return <SequenceTapMode isAbc ctx={ctx} />;
      case 'anag':
        return <AnagramMode ctx={ctx} />;
      case 'syl':
        return <SyllablesMode ctx={ctx} />;
      case 'recall':
        return <RecallMode ctx={ctx} />;
      case 'where':
        return <WhereMode ctx={ctx} />;
      case 'pat':
        return <PatternMode ctx={ctx} />;
      case 'gone':
        return <GoneMode ctx={ctx} />;
      default:
        return null;
    }
  };

  return (
    <div className="anim-fade-up">
      {/* Top Game HUD */}
      <header className="flex items-center justify-between gap-2 mb-2.5">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            className="toy-btn toy-icon-btn"
            onClick={() => {
              // „Înapoi” deschide meniul de pauză: runda nu se pierde dintr-o apăsare greșită.
              sfx.tap();
              setPaused(true);
            }}
            aria-label={tr('Înapoi')}
            title={tr('Înapoi')}
          >
            <UiIcon name="back" size={20} className="w-5 h-5" />
          </button>
          {countdown === 0 && (
            <button
              type="button"
              className="toy-btn toy-icon-btn"
              onClick={() => {
                sfx.tap();
                setPaused(true);
              }}
              aria-label={tr('Pauză')}
              title={tr('Pauză (Esc)')}
            >
              <UiIcon name="pause" size={16} className="w-4 h-4" />
            </button>
          )}
          {needsRuleCard(game.id) && (
            <button
              type="button"
              className="toy-btn toy-icon-btn"
              onClick={() => {
                sfx.tap();
                setRulesOpen(true);
              }}
              aria-label={tr('Cum se joacă')}
              title={tr('Cum se joacă')}
            >
              <UiIcon name="help" size={16} className="w-4 h-4" />
            </button>
          )}
        </div>

        <div className="flex flex-col items-center min-w-0">
          <div className="flex items-center gap-1.5 font-extrabold text-base sm:text-lg text-[var(--h-253358)] truncate max-w-[230px]">
            <span className="inline-flex items-center"><GameIcon id={game.id} size={32} /></span>
            <span className="truncate">{tr(game.n)}</span>
          </div>
          {isTimed && combo >= 3 ? (
            <span className="inline-flex items-center gap-0.5 text-[11px] font-extrabold bg-[var(--h-ffe470)] text-[var(--h-7a4b00)] px-2 py-0.5 rounded-full -mt-0.5">
              <Flame className="w-3 h-3 fill-orange-500 text-orange-500" />
              {tr('Serie x')}{combo} (+3 bonus)
            </span>
          ) : progressLabel ? (
            <span className="text-[11px] font-body font-bold text-[var(--h-5b6a91)] -mt-0.5">
              {progressLabel}
            </span>
          ) : null}
        </div>

      </header>

      {/* BL-8: sugestie blândă după mai multe greșeli consecutive — fără presiune. */}
      {easierOffer && onEasier && (
        <div role="status" className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-2xl border-2 border-[var(--h-bfe2f5)] bg-[var(--strip-85)] px-3 py-2">
          <p className="m-0 font-body text-sm font-bold text-[var(--h-253358)]">
            {tr('Runda pare grea. Vrei să încerci puțin mai ușor?')}
          </p>
          <div className="flex gap-2">
            <button
              type="button"
              className="toy-btn toy-pri !py-1.5 !px-3 !text-sm"
              onClick={() => {
                easierHandledRef.current = true;
                setEasierOffer(false);
                sfx.tap();
                onEasier();
              }}
            >
              {tr('Da, mai ușor')}
            </button>
            <button
              type="button"
              className="toy-btn toy-sec !py-1.5 !px-3 !text-sm"
              onClick={() => {
                easierHandledRef.current = true;
                setEasierOffer(false);
                sfx.tap();
              }}
            >
              {tr('Continui așa')}
            </button>
          </div>
        </div>
      )}

      {/* Progress / Timer Bar */}
      <div className="flex items-center gap-2 mb-4">
        <div className="timebar-track">
          <div
            ref={timerFillRef}
            className={`timebar-fill ${
              isTimed
                ? secLeft <= 6
                  ? 'is-low'
                  : secLeft <= 15
                    ? 'is-mid'
                    : ''
                : 'is-progress'
            }`}
            style={{ clipPath: 'inset(0 0% 0 0)' }}
          />
        </div>
        {isTimed && (
          <span
            className={`min-w-[40px] text-right text-sm font-extrabold tabular-nums ${
              secLeft <= 6 ? 'text-[var(--h-e03141)] scale-110' : 'text-[var(--h-5b6a91)]'
            }`}
          >
            {secLeft}s
          </span>
        )}
      </div>

      {/* Active Game Area or optional 3-2-1 countdown */}
      {countdown > 0 ? (
        <div className="bg-card/95 rounded-3xl border-2 border-[var(--h-bfe2f5)] shadow-[0_6px_0_var(--h-8ec5e8)] p-10 text-center">
          <p className="font-bold text-[var(--h-5b6a91)] text-base mb-1">{tr('Pregătește-te!')}</p>
          <div
            key={countdown}
            className="text-8xl font-extrabold text-[var(--h-e23b48)] my-3 anim-big-pop"
          >
            {countdown}
          </div>
          <p className="font-body text-sm text-[var(--h-5b6a91)]">{tr(game.d)}</p>
        </div>
      ) : (
        <div
          ref={gameAreaRef}
          tabIndex={-1}
          className={`min-w-0 break-words ${paused || rulesOpen ? 'pointer-events-none blur-[3px] select-none transition' : ''}`}
        >
          {renderGame()}
        </div>
      )}

      {/* P42: scorul vine DUPĂ cerință, stimul și răspunsuri; lățime fixă (fără salt de layout la schimbarea scorului). */}
      <div className="relative mt-3 flex items-center justify-end gap-2">
        {burst && (
          <span
            key={burst.id}
            className={`pointer-events-none absolute -top-2 right-16 text-sm font-extrabold whitespace-nowrap anim-score-rise ${
              burst.good ? 'text-[var(--h-19a352)]' : 'text-[var(--h-d93c4b)]'
            }`}
          >
            {burst.text}
          </span>
        )}
        <span className="text-xs font-extrabold text-[var(--h-5b6a91)]">{tr('Scor')}</span>
        <div
          className="nums w-[84px] h-11 px-3 rounded-2xl bg-card border-2 border-[var(--h-bfe2f5)] shadow-[0_3px_0_var(--h-8ec5e8)] flex items-center justify-center font-extrabold text-xl text-[var(--h-253358)] tabular-nums"
          aria-live="off"
        >
          {score}
        </div>
      </div>

      {/* Pause modal (P17: comportament comun prin ModalDialog; aspect păstrat) */}
      {paused && !rulesOpen && (
        <ModalDialog
          label={tr('Pauză')}
          onEscape={() => {
            sfx.tap();
            setPaused(false);
          }}
          initialFocus={() => pauseContRef.current}
          fallbackFocus={() => gameAreaRef.current}
          overlayClassName="fixed inset-0 bg-[var(--h-1a1033)]/55 backdrop-blur-[2px] flex items-center justify-center p-5 z-50"
          panelClassName="bg-card rounded-3xl p-6 w-full max-w-[340px] text-center border-2 border-[var(--h-bfe2f5)] shadow-2xl anim-fade-up"
        >
            <div className="text-4xl mb-1 flex justify-center"><GameIcon id={game.id} size={48} /></div>
            <h3 className="text-2xl font-extrabold text-[var(--h-253358)] mb-0.5">{tr('Pauză')}</h3>
            <p className="font-body text-sm text-[var(--h-5b6a91)] mb-4">
              {tr(game.n)} · <span className="inline-block w-3 h-3 rounded-full border-2 border-[rgba(43,34,80,0.25)] align-middle" style={{ background: LV[level].color }} /> {tr(LV[level].n)} · {tr('Scor:')} <b className="nums text-[var(--h-253358)]">{score}</b>
            </p>
            <div className="space-y-2.5">
              <button
                ref={pauseContRef}
                type="button"
                className="toy-btn toy-pri w-full flex items-center justify-center gap-2"
                onClick={() => {
                  sfx.tap();
                  setPaused(false);
                }}
              >
                <UiIcon name="play" size={20} className="w-5 h-5" />
                {tr('Continuă')}
              </button>
              {onRestart && (
                <button
                  type="button"
                  className="toy-btn toy-sec w-full flex items-center justify-center gap-2"
                  onClick={() => {
                    sfx.tap();
                    endedRef.current = true;
                    overRef.current = true;
                    onRestart();
                  }}
                >
                  <RotateCcw className="w-4 h-4" />
                  {tr('Reîncepe')}
                </button>
              )}
              <p className="font-body text-xs text-[var(--h-5b6a91)] m-0">
                {tr('Runda curentă nu se salvează.')}
              </p>
              <button
                type="button"
                className="toy-btn toy-sec w-full"
                onClick={() => {
                  sfx.tap();
                  endedRef.current = true;
                  overRef.current = true;
                  onBack();
                }}
              >
                {tr('Renunță la rundă')}
              </button>
            </div>
        </ModalDialog>
      )}

      {/* P0-3: cardul de reguli (o dată la prima pornire + butonul „?”) */}
      {rulesOpen && (
        <RulesModal
          gameId={game.id}
          fallbackFocus={() => gameAreaRef.current}
          onClose={() => {
            markRuleSeen(game.id);
            setRulesOpen(false);
          }}
        />
      )}
    </div>
  );
};

