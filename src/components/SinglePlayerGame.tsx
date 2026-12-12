import React, { useCallback, useEffect, useRef, useState } from 'react';
import { tr } from '../lib/i18n';
import { ArrowLeft, Flame, Pause, Play, RotateCcw } from 'lucide-react';
import {
  LV,
  PIC,
  SYL,
  WORDS,
  nums,
  rnd,
  shuf,
  sim,
  sl,
  type GameDef,
} from '../lib/constants';
import { PIC_RU, SYL_RU, WORDS_RU } from '../lib/contentRu';
import { getLang } from '../lib/i18n';
import {
  TIMED_QUIZ_IDS,
  generateQuizQuestion,
  type QuizQuestion,
} from '../lib/quizGenerators';
import type { RoundMeta } from '../lib/progress';
import { sfx } from '../lib/sound';

interface SinglePlayerGameProps {
  game: GameDef;
  level: number;
  useCountdown?: boolean;
  onBack: () => void;
  onRestart?: () => void;
  onEnd: (score: number, meta: RoundMeta) => void;
}

interface ScoreBurst {
  id: number;
  text: string;
  good: boolean;
}

interface EngineCtx {
  lv: number;
  isTimedOver: () => boolean;
  isPaused: () => boolean;
  setProgress: (pct: number | null, label?: string) => void;
  setScoreDirect: (n: number, burst?: string) => void;
  noteResult: (ok: boolean) => void;
  hit: (base?: number, comboBonus?: number) => number;
  miss: (penalty?: number) => number;
  getScore: () => number;
  finish: (finalScore?: number) => void;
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
const ChoiceView: React.FC<{
  prompt: React.ReactNode;
  options: React.ReactNode[];
  correctIdx: number;
  cols?: 2 | 3;
  compactCard?: boolean;
  onPick: (ok: boolean) => void;
}> = ({ prompt, options, correctIdx, cols = 2, compactCard = false, onPick }) => {
  const [picked, setPicked] = useState<number | null>(null);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  const choose = useCallback(
    (i: number) => {
      if (picked !== null) return;
      setPicked(i);
      const ok = i === correctIdx;
      timerRef.current = window.setTimeout(() => onPick(ok), ok ? 240 : 580);
    },
    [correctIdx, onPick, picked]
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (picked !== null) return;
      if (document.body.dataset.mrPaused === '1') return;
      const idx = Number(e.key) - 1;
      if (idx >= 0 && idx < options.length) {
        e.preventDefault();
        choose(idx);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [choose, options.length, picked]);

  return (
    <div className="anim-fade-up">
      <div
        className={`bg-card/95 rounded-3xl border-2 border-[var(--h-bfe2f5)] shadow-[0_5px_0_var(--h-8ec5e8)] text-center flex items-center justify-center mb-4 px-4 ${
          compactCard ? 'py-4 min-h-[210px]' : 'py-8 min-h-[146px]'
        }`}
      >
        <div className="w-full text-[var(--h-253358)]">{prompt}</div>
      </div>

      <div className={`grid gap-3 ${cols === 3 ? 'grid-cols-3' : 'grid-cols-2'}`}>
        {options.map((opt, i) => {
          const isOk = picked !== null && i === correctIdx;
          const isBad = picked === i && i !== correctIdx;
          return (
            <button
              key={i}
              type="button"
              onClick={() => choose(i)}
              className={`toy-btn opt-btn relative ${isOk ? 'is-ok' : isBad ? 'is-bad' : ''}`}
            >
              {options.length <= 6 && (
                <span className="hidden sm:inline-flex absolute top-1.5 left-2 text-[10px] font-bold opacity-35 pointer-events-none">
                  {i + 1}
                </span>
              )}
              {opt}
            </button>
          );
        })}
      </div>
    </div>
  );
};

/* -------------------- 1. TIMED QUIZ (19 GAMES) -------------------- */
const TimedQuizMode: React.FC<{ id: string; ctx: EngineCtx }> = ({ id, ctx }) => {
  const [qNum, setQNum] = useState(0);
  const [q, setQ] = useState<QuizQuestion>(() => generateQuizQuestion(id, ctx.lv, 0));

  const handlePick = (ok: boolean) => {
    if (ctx.isTimedOver()) return;
    const nextScore = ok ? ctx.hit(5, 3) : ctx.miss(3);
    setQ(generateQuizQuestion(id, ctx.lv, nextScore));
    setQNum((n) => n + 1);
  };

  return (
    <ChoiceView
      key={qNum}
      prompt={q.prompt}
      options={q.options}
      correctIdx={q.correctIdx}
      cols={q.cols}
      compactCard={q.compactCard}
      onPick={handlePick}
    />
  );
};

/* -------------------- 2. COUNT (Câte sunt?) -------------------- */
const CountMode: React.FC<{ ctx: EngineCtx }> = ({ ctx }) => {
  const [phase, setPhase] = useState<'show' | 'ask'>('show');
  const [items, setItems] = useState<string[]>([]);
  const [opts, setOpts] = useState<number[]>([]);
  const [ci, setCi] = useState(0);
  const [round, setRound] = useState(0);

  const [mx, t0, tm] = [
    [8, 2000, 1000],
    [12, 1500, 700],
    [16, 1100, 500],
    [20, 800, 350],
  ][ctx.lv];

  const startRound = useCallback(() => {
    const emojis = ['🍎', '⭐', '🐟', '🎈', '🍪', '⛄', '🎁', '🎄'];
    const sc = ctx.getScore();
    const n = rnd(3, Math.min(mx, 4 + Math.floor(sc / 10)));
    const em = emojis[rnd(0, emojis.length - 1)];
    const [o, idx] = nums(n);
    setItems(Array(n).fill(em));
    setOpts(o);
    setCi(idx);
    setPhase('show');
    setRound((r) => r + 1);
    return Math.max(tm, t0 - sc * 5);
  }, [ctx, mx, t0, tm]);

  useEffect(() => {
    let alive = true;
    const dur = startRound();
    const h = window.setTimeout(() => {
      if (alive && !ctx.isTimedOver()) setPhase('ask');
    }, dur);
    return () => {
      alive = false;
      window.clearTimeout(h);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const timerRef = useRef<number | null>(null);
  useEffect(() => () => { if (timerRef.current) clearTimeout(timerRef.current); }, []);

  const handlePick = (ok: boolean) => {
    if (ctx.isTimedOver()) return;
    if (ok) ctx.hit(5, 3);
    else ctx.miss(3);
    const dur = startRound();
    timerRef.current = window.setTimeout(() => {
      if (!ctx.isTimedOver()) setPhase('ask');
    }, dur);
  };

  if (phase === 'show') {
    return (
      <div className="bg-card/95 rounded-3xl border-2 border-[var(--h-bfe2f5)] shadow-[0_5px_0_var(--h-8ec5e8)] p-6 min-h-[240px] flex flex-col items-center justify-center text-center anim-fade-up">
        <p className="font-body text-xs font-bold uppercase tracking-wide text-[var(--h-8397bb)] mb-3">
          {tr('Numără repede! 👀')}
        </p>
        <div className="flex flex-wrap items-center justify-center gap-2.5 text-4xl leading-none max-w-[340px]">
          {items.map((em, i) => (
            <span key={i} className="anim-target" style={{ animationDelay: `${i * 15}ms` }}>
              {em}
            </span>
          ))}
        </div>
      </div>
    );
  }

  return (
    <ChoiceView
      key={round}
      prompt={
        <div>
          <span className="text-4xl block mb-1">🤔</span>
          <span className="text-3xl font-extrabold">{tr('Câte au fost?')}</span>
        </div>
      }
      options={opts}
      correctIdx={ci}
      onPick={handlePick}
    />
  );
};

/* -------------------- 3. REACT (Prinde-l!) -------------------- */
const ReactMode: React.FC<{ ctx: EngineCtx }> = ({ ctx }) => {
  const [i0, im, sz] = [
    [1700, 1000, 80],
    [1300, 600, 64],
    [1000, 450, 52],
    [800, 350, 44],
  ][ctx.lv];

  const [pos, setPos] = useState({ x: 45, y: 42, em: '🌟', key: 0 });
  const [pop, setPop] = useState<{ x: number; y: number; key: number } | null>(null);
  const timerRef = useRef<number | null>(null);

  const spawn = useCallback(
    (sc: number) => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
      if (ctx.isTimedOver()) return;
      const icons = ['🌟', '🐞', '🎈', '🍭', '🦋', '🎄', '⛄'];
      setPos((prev) => ({
        x: rnd(10, 84),
        y: rnd(12, 82),
        em: icons[rnd(0, icons.length - 1)],
        key: prev.key + 1,
      }));
      timerRef.current = window.setTimeout(
        () => spawn(ctx.getScore()),
        Math.max(im, i0 - sc * 6)
      );
    },
    [ctx, i0, im]
  );

  useEffect(() => {
    spawn(0);
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, [spawn]);

  const catchTarget = () => {
    if (ctx.isTimedOver()) return;
    setPop({ x: pos.x, y: pos.y, key: pos.key });
    const next = ctx.hit(4, 0);
    spawn(next);
  };

  return (
    <div>
      <div className="relative h-[360px] bg-card/95 rounded-3xl border-[3px] border-dashed border-[var(--h-ffa8cc)] shadow-[0_5px_0_var(--h-8ec5e8)] overflow-hidden select-none">
        {pop && (
          <span
            key={`p-${pop.key}`}
            style={{ left: `${pop.x}%`, top: `${pop.y}%` }}
            className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 text-lg font-extrabold text-[var(--h-19a352)] anim-score-rise"
          >
            +4
          </span>
        )}
        <button
          key={pos.key}
          type="button"
          onClick={catchTarget}
          style={{
            left: `${pos.x}%`,
            top: `${pos.y}%`,
            width: sz,
            height: sz,
            fontSize: sz * 0.64,
          }}
          className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full flex items-center justify-center cursor-pointer border-0 bg-[var(--h-fff8d6)]/80 hover:bg-[var(--h-ffe899)] active:scale-75 transition-transform shadow-md anim-target"
          aria-label={tr('Prinde ținta')}
        >
          {pos.em}
        </button>
      </div>
      <p className="text-center font-body text-sm text-[var(--h-5b6a91)] mt-2.5">
        {tr('Atinge cât mai repede ce apare pe ecran! ⚡')}
      </p>
    </div>
  );
};

/* -------------------- 4. ODD (Găsește intrusul) -------------------- */
const ODD_PAIRS: Array<Array<[string, string]>> = [
  [
    ['🍎', '🐟'],
    ['🐱', '🌳'],
    ['😀', '🚗'],
    ['⭐', '🔴'],
    ['🐶', '🍌'],
  ],
  [
    ['🍎', '🍅'],
    ['🐱', '🐯'],
    ['😀', '😁'],
    ['🔴', '🟠'],
    ['🐶', '🐺'],
    ['🌞', '🌝'],
  ],
  [
    ['🙂', '🙃'],
    ['🔵', '🟣'],
    ['🍅', '🍎'],
    ['🐶', '🐕'],
    ['🕐', '🕑'],
    ['👍', '👌'],
    ['🌗', '🌘'],
  ],
];

const OddMode: React.FC<{ ctx: EngineCtx }> = ({ ctx }) => {
  const [n0, nc, sp] = [
    [3, 4, 30],
    [3, 5, 25],
    [4, 6, 25],
    [5, 7, 25],
  ][ctx.lv];
  const pairs = ODD_PAIRS[Math.min(ctx.lv, 2)];

  const makeBoard = useCallback(
    (sc: number) => {
      const n = Math.min(nc, n0 + Math.floor(sc / sp));
      const p = pairs[rnd(0, pairs.length - 1)];
      const oddIdx = rnd(0, n * n - 1);
      return { n, pair: p, oddIdx };
    },
    [n0, nc, sp, pairs]
  );

  const [board, setBoard] = useState(() => makeBoard(0));
  const [badIdx, setBadIdx] = useState<number | null>(null);

  const tap = (i: number) => {
    if (ctx.isTimedOver()) return;
    if (i === board.oddIdx) {
      const sc = ctx.hit(5, 3);
      setBadIdx(null);
      setBoard(makeBoard(sc));
    } else {
      ctx.miss(3);
      setBadIdx(i);
      window.setTimeout(() => setBadIdx((cur) => (cur === i ? null : cur)), 280);
    }
  };

  const fontSize =
    board.n >= 7 ? 'text-xl' : board.n === 6 ? 'text-2xl' : board.n === 5 ? 'text-2xl sm:text-3xl' : 'text-3xl sm:text-4xl';

  return (
    <div>
      <p className="text-center font-body text-sm font-bold text-[var(--h-5b6a91)] mb-2.5">
        {tr('Găsește-l pe cel diferit! 🔍')}
      </p>
      <div
        className="grid"
        style={{
          gridTemplateColumns: `repeat(${board.n}, minmax(0, 1fr))`,
          gap: board.n > 5 ? 6 : 9,
        }}
      >
        {Array.from({ length: board.n * board.n }, (_, i) => (
          <button
            key={i}
            type="button"
            onClick={() => tap(i)}
            className={`toy-btn tile-btn ${fontSize} ${badIdx === i ? 'is-bad' : ''}`}
          >
            {i === board.oddIdx ? board.pair[1] : board.pair[0]}
          </button>
        ))}
      </div>
    </div>
  );
};

/* -------------------- 5. GREEN (Doar verde!) -------------------- */
const GreenMode: React.FC<{ ctx: EngineCtx }> = ({ ctx }) => {
  const [t0, tm, pg, sz] = [
    [1200, 800, 0.6, 160],
    [1000, 550, 0.5, 150],
    [800, 400, 0.4, 128],
    [600, 300, 0.33, 108],
  ][ctx.lv];
  const badColors = ctx.lv > 1 ? ['#ff4757', '#ffd23f', '#54a0ff'] : ['#ff4757'];

  const [dot, setDot] = useState<{ on: boolean; good: boolean; color: string }>({
    on: false,
    good: false,
    color: 'transparent',
  });
  const [feedback, setFeedback] = useState<'ok' | 'bad' | null>(null);
  const timerRef = useRef<number | null>(null);

  const scheduleNext = useCallback(() => {
    if (timerRef.current) window.clearTimeout(timerRef.current);
    if (ctx.isTimedOver()) return;
    if (ctx.isPaused()) {
      setDot({ on: false, good: false, color: 'transparent' });
      timerRef.current = window.setTimeout(scheduleNext, 200);
      return;
    }
    const good = Math.random() < pg;
    const color = good ? 'var(--h-26cc6b)' : badColors[rnd(0, badColors.length - 1)];
    setDot({ on: true, good, color });
    const stay = Math.max(tm, t0 - ctx.getScore() * 4);
    timerRef.current = window.setTimeout(() => {
      setDot({ on: false, good: false, color: 'transparent' });
      timerRef.current = window.setTimeout(scheduleNext, 250);
    }, stay);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ctx, pg, t0, tm]);

  useEffect(() => {
    scheduleNext();
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, [scheduleNext]);

  const tap = useCallback(() => {
    if (ctx.isTimedOver() || ctx.isPaused() || !dot.on) return;
    if (timerRef.current) window.clearTimeout(timerRef.current);
    const wasGood = dot.good;
    setDot({ on: false, good: false, color: 'transparent' });
    if (wasGood) {
      ctx.hit(5, 3);
      setFeedback('ok');
    } else {
      ctx.miss(6);
      setFeedback('bad');
    }
    window.setTimeout(() => setFeedback(null), 200);
    timerRef.current = window.setTimeout(scheduleNext, 210);
  }, [ctx, dot.good, dot.on, scheduleNext]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.key === 'Enter') {
        if (ctx.isPaused()) return;
        e.preventDefault();
        tap();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [ctx, tap]);

  return (
    <div>
      <div
        className={`h-[330px] rounded-3xl border-[3px] border-dashed flex items-center justify-center transition-colors shadow-[0_5px_0_var(--h-8ec5e8)] ${
          feedback === 'ok'
            ? 'bg-[var(--h-e3fce9)] border-[var(--h-26cc6b)]'
            : feedback === 'bad'
            ? 'bg-[var(--h-ffe4e7)] border-[var(--h-ff5d6c)]'
            : 'bg-card/95 border-[var(--h-bfe2f5)]'
        }`}
      >
        <button
          type="button"
          onClick={tap}
          style={{
            width: sz,
            height: sz,
            backgroundColor: dot.on ? dot.color : '#eef4fa',
            boxShadow: dot.on
              ? `0 8px 0 rgba(0,0,0,0.16), 0 0 28px ${dot.color}66`
              : 'inset 0 4px 10px rgba(0,0,0,0.06)',
          }}
          className={`rounded-full border-4 border-white cursor-pointer transition-transform ${
            dot.on ? 'scale-100 active:scale-90' : 'scale-90'
          }`}
          aria-label={tr('Cerc colorat')}
        />
      </div>
      <p className="text-center font-bold text-base text-[var(--h-253358)] mt-3">
        {tr('Atinge')} <span className="text-[var(--h-19a352)]">{tr('DOAR')}</span> {tr('cercul VERDE 🟢')}
      </p>
      <p className="text-center font-body text-xs text-[var(--h-5b6a91)]">
        {tr('Atenție: altă culoare scade 6 puncte!')}
      </p>
    </div>
  );
};

/* -------------------- 6. SIZE (Cel mai mare cerc) -------------------- */
const CIRCLE_COLORS = ['#ff85b3', '#ffb36b', '#6cd9a0', '#7bb9ff', '#b5a3ff', '#ffd452'];

const SizeMode: React.FC<{ ctx: EngineCtx }> = ({ ctx }) => {
  const n = [3, 4, 5, 6][ctx.lv];
  const gap = [20, 10, 6, 3][ctx.lv];

  const makeRound = useCallback(() => {
    const base = rnd(40, 68);
    const sizes = Array.from({ length: n }, (_, i) => base + i * gap);
    return { sizes: shuf(sizes), max: Math.max(...sizes), color: CIRCLE_COLORS[rnd(0, CIRCLE_COLORS.length - 1)] };
  }, [n, gap]);

  const [round, setRound] = useState(makeRound);
  const [badSizes, setBadSizes] = useState<Set<number>>(new Set());

  const tap = (s: number) => {
    if (ctx.isTimedOver()) return;
    if (s === round.max) {
      ctx.hit(5, 3);
      setBadSizes(new Set());
      setRound(makeRound());
    } else {
      ctx.miss(3);
      setBadSizes((prev) => new Set(prev).add(s));
    }
  };

  return (
    <div>
      <p className="text-center font-extrabold text-lg text-[var(--h-253358)] mb-3">
        {tr('⭕ Atinge cercul cel mai MARE!')}
      </p>
      <div className="min-h-[310px] bg-card/95 rounded-3xl border-[3px] border-dashed border-[var(--h-ffa8cc)] shadow-[0_5px_0_var(--h-8ec5e8)] p-4 flex flex-wrap items-center justify-center gap-3.5">
        {round.sizes.map((s) => {
          const isBad = badSizes.has(s);
          return (
            <button
              key={s}
              type="button"
              onClick={() => tap(s)}
              style={{
                width: s,
                height: s,
                backgroundColor: isBad ? 'var(--h-ff5d6c)' : round.color,
                boxShadow: isBad
                  ? '0 2px 0 var(--h-c92a38)'
                  : '0 5px 0 rgba(43,34,80,0.18), inset 0 4px 0 rgba(255,255,255,0.45)',
              }}
              className={`rounded-full border-0 cursor-pointer transition-transform active:scale-90 ${
                isBad ? 'opacity-40' : ''
              }`}
              aria-label={tr('Cerc')}
            />
          );
        })}
      </div>
    </div>
  );
};

/* -------------------- 7. HUNT (Vânătoare de litere) -------------------- */
const SIMILAR_GROUPS = ['OQCG', 'EFLT', 'MNWH', 'PRBD', 'IJLT', 'UVWY'];
const SIMILAR_GROUPS_RU = ['БВДЗ', 'ПТНМ', 'ИЙЫЦ', 'ШЩЖЧ', 'ЕЁЭА', 'СОГЛ'];
const ALPHA_RO = 'ABCDEFGHIJLMNOPRSTUVZ';
const ALPHA_RU = 'АБВГДЕЖЗИЙКЛМНОПРСТУФХЦЧШЩЫЭЮЯ';

const HuntMode: React.FC<{ ctx: EngineCtx }> = ({ ctx }) => {
  const [rows, cols] = [
    [4, 4],
    [5, 5],
    [6, 5],
    [7, 5],
  ][ctx.lv];

  const makeBoard = useCallback(() => {
    const groups = getLang() === 'ru' ? SIMILAR_GROUPS_RU : SIMILAR_GROUPS;
    const gr = ctx.lv
      ? groups[rnd(0, groups.length - 1)]
      : getLang() === 'ru'
        ? ALPHA_RU
        : ALPHA_RO;
    const tg = gr[rnd(0, gr.length - 1)];
    const oth = [...gr].filter((x) => x !== tg);
    const total = rows * cols;
    const k = rnd(3, 6);
    const cells = new Set(shuf(Array.from({ length: total }, (_, i) => i)).slice(0, k));
    const letters = Array.from({ length: total }, (_, i) =>
      cells.has(i) ? tg : oth[rnd(0, oth.length - 1)]
    );
    return { tg, k, letters };
  }, [ctx.lv, rows, cols]);

  const [board, setBoard] = useState(makeBoard);
  const [found, setFound] = useState<Set<number>>(new Set());
  const [badIdx, setBadIdx] = useState<number | null>(null);

  const tap = (i: number) => {
    if (ctx.isTimedOver() || found.has(i)) return;
    if (board.letters[i] === board.tg) {
      ctx.hit(5, 3);
      const next = new Set(found).add(i);
      setFound(next);
      if (next.size === board.k) {
        window.setTimeout(() => {
          if (!ctx.isTimedOver()) {
            setFound(new Set());
            setBadIdx(null);
            setBoard(makeBoard());
          }
        }, 200);
      }
    } else {
      ctx.miss(3);
      setBadIdx(i);
      window.setTimeout(() => setBadIdx((cur) => (cur === i ? null : cur)), 280);
    }
  };

  return (
    <div>
      <div className="flex items-center justify-center gap-3 mb-3 bg-card/95 rounded-2xl py-2 px-4 border-2 border-[var(--h-bfe2f5)] shadow-[0_3px_0_var(--h-8ec5e8)]">
        <span className="font-body text-sm font-bold text-[var(--h-5b6a91)]">{tr('Găsește toate:')}</span>
        <span className="text-3xl font-extrabold text-[var(--h-e23b48)] bg-[var(--h-fff0f6)] px-3 py-0.5 rounded-xl border border-[var(--h-ffc2da)]">
          {board.tg}
        </span>
        <span className="text-xs font-extrabold bg-[var(--h-fff4d6)] text-[var(--h-253358)] px-2.5 py-1 rounded-full">
          {found.size} / {board.k}
        </span>
      </div>

      <div
        className="grid gap-1.5"
        style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}
      >
        {board.letters.map((ch, i) => (
          <button
            key={i}
            type="button"
            onClick={() => tap(i)}
            className={`toy-btn tile-btn ${rows >= 6 ? 'text-xl' : 'text-2xl'} ${
              found.has(i) ? 'is-done' : badIdx === i ? 'is-bad' : ''
            }`}
            style={rows >= 7 ? { aspectRatio: '1 / 0.85' } : undefined}
          >
            {ch}
          </button>
        ))}
      </div>
    </div>
  );
};

/* -------------------- 8. N-BACK (La fel ca înainte?) -------------------- */
const NBackMode: React.FC<{ ctx: EngineCtx }> = ({ ctx }) => {
  const ms = [2200, 1800, 1500, 1500][ctx.lv];
  const N = ctx.lv === 3 ? 2 : 1;
  const AB = (getLang() === 'ru' ? 'АБВГДЕ' : 'ABCDEFG').slice(0, [3, 4, 6, 6][ctx.lv]);

  const [letter, setLetter] = useState('·');
  const [step, setStep] = useState(0);
  const [tapped, setTapped] = useState(false);
  const [flash, setFlash] = useState<'ok' | 'bad' | null>(null);
  const tappedRef = useRef(false);

  useEffect(() => {
    let alive = true;
    const hist: string[] = [];

    const run = async () => {
      while (alive && !ctx.isTimedOver()) {
        while (alive && !ctx.isTimedOver() && ctx.isPaused()) {
          await sl(120);
        }
        if (!alive || ctx.isTimedOver()) return;
        const prev = hist[hist.length - N];
        const c = prev && rnd(0, 2) === 0 ? prev : AB[rnd(0, AB.length - 1)];
        hist.push(c);
        tappedRef.current = false;
        setTapped(false);
        setLetter(c);
        setStep(hist.length);

        let waited = 0;
        while (alive && !ctx.isTimedOver() && waited < ms) {
          await sl(100);
          if (!ctx.isPaused()) waited += 100;
        }
        if (!alive || ctx.isTimedOver()) return;

        if (prev !== undefined && c === prev) {
          if (tappedRef.current) {
            ctx.hit(6, 3);
            setFlash('ok');
          } else {
            ctx.miss(4);
            setFlash('bad');
          }
          window.setTimeout(() => alive && setFlash(null), 220);
        } else if (tappedRef.current) {
          ctx.miss(4);
          setFlash('bad');
          window.setTimeout(() => alive && setFlash(null), 220);
        }
      }
    };
    run();
    return () => {
      alive = false;
    };
  }, [AB, N, ctx, ms]);

  const press = useCallback(() => {
    if (step <= N || tappedRef.current || ctx.isPaused()) return;
    sfx.tap();
    tappedRef.current = true;
    setTapped(true);
  }, [N, ctx, step]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.key === 'Enter') {
        if (ctx.isPaused()) return;
        e.preventDefault();
        press();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [ctx, press]);

  return (
    <div className="text-center">
      <div
        className={`rounded-3xl border-[3px] min-h-[200px] flex flex-col items-center justify-center shadow-[0_5px_0_var(--h-8ec5e8)] mb-4 transition-colors ${
          flash === 'ok'
            ? 'bg-[var(--h-dcfce7)] border-[var(--h-26cc6b)]'
            : flash === 'bad'
            ? 'bg-[var(--h-ffe4e7)] border-[var(--h-ff5d6c)]'
            : 'bg-card/95 border-[var(--h-bfe2f5)]'
        }`}
      >
        <span className="text-xs font-body font-bold text-[var(--h-8397bb)] mb-1">{tr('Litera #')}{step}</span>
        <span key={step} className="text-8xl font-extrabold text-[var(--h-253358)] anim-target">
          {letter}
        </span>
      </div>

      <p className="font-body text-sm text-[var(--h-4a5a82)] mb-4">
        {tr('Atinge butonul când litera e la fel ca')}{' '}
        <b>{N === 1 ? tr('cea de dinainte') : tr('cea de acum două litere')}</b>.
      </p>

      <button
        type="button"
        onClick={press}
        disabled={step <= N}
        className={`toy-btn w-full min-h-[64px] rounded-2xl text-xl font-extrabold border-0 ${
          tapped
            ? 'bg-[var(--h-26cc6b)] text-white shadow-[0_5px_0_var(--h-19a352)]'
            : 'toy-pri'
        } ${step <= N ? 'opacity-45' : ''}`}
      >
        {step <= N ? tr('👀 Memorează…') : tapped ? tr('✅ Înregistrat!') : tr('🔂 La fel!')}
      </button>
    </div>
  );
};

/* -------------------- 9. FLASH (Suma fulger) -------------------- */
const FlashSumMode: React.FC<{ ctx: EngineCtx }> = ({ ctx }) => {
  const [L0, sp0, spm, Lm, nm] = [
    [2, 1000, 600, 4, 9],
    [3, 800, 350, 6, 9],
    [4, 650, 300, 7, 9],
    [5, 500, 250, 8, 20],
  ][ctx.lv];

  const [display, setDisplay] = useState<string | null>(null);
  const [flashKey, setFlashKey] = useState(0);
  const [question, setQuestion] = useState<{ opts: number[]; ci: number; key: number } | null>(null);
  const [info, setInfo] = useState(tr('Runda {a} / {b}').replace('{a}', '1').replace('{b}', '8'));
  const resolverRef = useRef<((ok: boolean) => void) | null>(null);

  useEffect(() => {
    let alive = true;
    let score = 0;
    let L = L0;

    const run = async () => {
      for (let r = 0; r < 8; r++) {
        if (!alive) return;
        const k = Math.min(L, Lm);
        const seq = Array.from({ length: k }, () => rnd(1, nm));
        const sp = Math.max(spm, sp0 - r * 50);
        ctx.setProgress(((r + 1) / 8) * 100, tr('Runda {a} / {b}').replace('{a}', String(r + 1)).replace('{b}', '8'));
        setInfo(tr('Runda {a} / 8 · {n} numere').replace('{a}', String(r + 1)).replace('{n}', String(k)));
        setQuestion(null);

        await sl(280);
        let sum = 0;
        for (let i = 0; i < seq.length; i++) {
          if (!alive) return;
          sfx.tick();
          setDisplay(String(seq[i]));
          setFlashKey((fk) => fk + 1);
          await sl(sp);
          if (!alive) return;
          setDisplay(null);
          await sl(130);
          sum += seq[i];
        }
        if (!alive) return;

        const [opts, ci] = nums(sum);
        setQuestion({ opts, ci, key: r });
        const ok = await new Promise<boolean>((res) => {
          resolverRef.current = res;
        });
        if (!alive) return;

        ctx.noteResult(ok);
        if (ok) {
          score += k * 5;
          sfx.ok();
          ctx.setScoreDirect(score, `+${k * 5}`);
        } else {
          sfx.bad();
        }
        if (ok && r % 2 === 1) L++;
      }
      if (alive) ctx.finish(score);
    };

    run();
    return () => {
      alive = false;
      resolverRef.current = null;
    };
  }, [L0, Lm, ctx, nm, sp0, spm]);

  if (question) {
    return (
      <ChoiceView
        key={question.key}
        prompt={
          <div>
            <small className="block text-xs font-body font-bold text-[var(--h-8397bb)] mb-1">{info}</small>
            <span className="text-3xl font-extrabold">{tr('⚡ Care e suma?')}</span>
          </div>
        }
        options={question.opts}
        correctIdx={question.ci}
        onPick={(ok) => resolverRef.current?.(ok)}
      />
    );
  }

  return (
    <div className="bg-card/95 rounded-3xl border-2 border-[var(--h-bfe2f5)] shadow-[0_5px_0_var(--h-8ec5e8)] min-h-[240px] flex flex-col items-center justify-center p-6 text-center">
      <small className="font-body text-xs font-bold uppercase tracking-wide text-[var(--h-8397bb)] mb-2">
        {info} · Adună în minte!
      </small>
      <div className="h-28 flex items-center justify-center">
        {display !== null ? (
          <span key={flashKey} className="text-8xl font-extrabold text-[var(--h-e23b48)] anim-target">
            {display}
          </span>
        ) : (
          <span className="text-3xl text-[var(--h-b9c8da)]">• • •</span>
        )}
      </div>
    </div>
  );
};

/* -------------------- 10. READ (Citire rapidă) -------------------- */
const FastReadMode: React.FC<{ ctx: EngineCtx }> = ({ ctx }) => {
  const [t0, tm, k] = [
    [1000, 500, 3],
    [700, 200, 2],
    [500, 120, 1],
    [350, 90, 1],
  ][ctx.lv];

  const [shown, setShown] = useState<string>('…');
  const [roundLabel, setRoundLabel] = useState(tr('Cuvânt {a} / {b}').replace('{a}', '1').replace('{b}', '10'));
  const [question, setQuestion] = useState<{ opts: string[]; ci: number; key: number } | null>(
    null
  );
  const resolverRef = useRef<((ok: boolean) => void) | null>(null);

  useEffect(() => {
    let alive = true;
    const W = getLang() === 'ru' ? WORDS_RU : WORDS;
    const pool = W.filter(
      (w) => [w.length <= 6, true, w.length >= 7, w.length >= 8][ctx.lv]
    );
    const list = shuf(pool.length >= 10 ? pool : W).slice(0, 10);
    let score = 0;

    const run = async () => {
      for (let r = 0; r < list.length; r++) {
        if (!alive) return;
        const w = list[r];
        ctx.setProgress(((r + 1) / list.length) * 100, `${r + 1} / ${list.length}`);
        setRoundLabel(tr('Cuvânt {a} / {b}').replace('{a}', String(r + 1)).replace('{b}', String(list.length)));
        setQuestion(null);
        setShown(w);
        await sl(Math.max(tm, t0 - r * 40));
        if (!alive) return;
        setShown('…');
        await sl(150);
        if (!alive) return;

        const set = new Set<string>([w]);
        let guard = 0;
        while (set.size < 4 && guard++ < 60) set.add(sim(w, k));
        const opts = shuf([...set]);
        setQuestion({ opts, ci: opts.indexOf(w), key: r });

        const ok = await new Promise<boolean>((res) => {
          resolverRef.current = res;
        });
        if (!alive) return;
        ctx.noteResult(ok);
        if (ok) {
          score += 10;
          sfx.ok();
          ctx.setScoreDirect(score, '+10');
        } else {
          sfx.bad();
        }
      }
      if (alive) ctx.finish(score);
    };

    run();
    return () => {
      alive = false;
      resolverRef.current = null;
    };
  }, [ctx, k, t0, tm]);

  if (question) {
    return (
      <ChoiceView
        key={question.key}
        prompt={
          <div>
            <small className="block text-xs font-body font-bold text-[var(--h-8397bb)] mb-1">
              {roundLabel}
            </small>
            <span className="text-3xl font-extrabold">{tr('👀 Ce cuvânt ai văzut?')}</span>
          </div>
        }
        options={question.opts}
        correctIdx={question.ci}
        onPick={(ok) => resolverRef.current?.(ok)}
      />
    );
  }

  return (
    <div className="bg-card/95 rounded-3xl border-2 border-[var(--h-bfe2f5)] shadow-[0_5px_0_var(--h-8ec5e8)] min-h-[230px] flex flex-col items-center justify-center p-6 text-center">
      <small className="font-body text-xs font-bold uppercase tracking-wide text-[var(--h-8397bb)] mb-3">
        {roundLabel} · {tr('Fii atent!')}
      </small>
      <span className="text-4xl sm:text-5xl font-extrabold text-[var(--h-253358)] tracking-wide">
        {shown}
      </span>
    </div>
  );
};

/* -------------------- 11. PAIRS (Perechi) -------------------- */
const PairsMode: React.FC<{ ctx: EngineCtx }> = ({ ctx }) => {
  const n = [4, 6, 8, 10][ctx.lv];
  const cols = [4, 3, 4, 5][ctx.lv];
  const base = [90, 150, 210, 270][ctx.lv];

  const [cards] = useState<string[]>(() => {
    const emojis = ['🐶', '🐱', '🦊', '🐸', '🐵', '🦁', '🐼', '🐙', '🦄', '🐢'].slice(0, n);
    return shuf([...emojis, ...emojis]);
  });
  const [flipped, setFlipped] = useState<number[]>([]);
  const [matched, setMatched] = useState<Set<number>>(new Set());
  const [moves, setMoves] = useState(0);
  const lockRef = useRef(false);
  const t0Ref = useRef(Date.now());

  useEffect(() => {
    ctx.setProgress((matched.size / (n * 2)) * 100, tr('Perechi: {a} / {b}').replace('{a}', String(matched.size / 2)).replace('{b}', String(n)));
  }, [ctx, matched.size, n]);

  const flipCard = (i: number) => {
    if (lockRef.current || flipped.includes(i) || matched.has(i)) return;
    sfx.flip();
    const nextFlipped = [...flipped, i];
    setFlipped(nextFlipped);

    if (nextFlipped.length === 2) {
      const nextMoves = moves + 1;
      setMoves(nextMoves);
      lockRef.current = true;
      const [x, y] = nextFlipped;
      if (cards[x] === cards[y]) {
        sfx.match();
        ctx.noteResult(true);
        const nextMatched = new Set(matched);
        nextMatched.add(x);
        nextMatched.add(y);
        setMatched(nextMatched);
        setFlipped([]);
        lockRef.current = false;
        if (nextMatched.size === n * 2) {
          const sec = Math.floor((Date.now() - t0Ref.current) / 1000);
          const sc = Math.max(10, base - nextMoves * 5 - sec);
          ctx.setScoreDirect(sc);
          window.setTimeout(() => ctx.finish(sc), 480);
        }
      } else {
        ctx.noteResult(false);
        window.setTimeout(() => {
          setFlipped([]);
          lockRef.current = false;
        }, 680);
      }
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between text-xs font-extrabold text-[var(--h-5b6a91)] px-1 mb-2.5">
        <span>
          {tr('Perechi găsite:')} <b className="text-[var(--h-253358)]">{matched.size / 2} / {n}</b>
        </span>
        <span>
          {tr('Mutări:')} <b className="text-[var(--h-253358)]">{moves}</b>
        </span>
      </div>
      <div
        className="grid gap-2.5"
        style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}
      >
        {cards.map((em, i) => {
          const isDone = matched.has(i);
          const isUp = flipped.includes(i);
          return (
            <button
              key={i}
              type="button"
              onClick={() => flipCard(i)}
              className={`toy-btn tile-btn ${cols === 5 ? 'text-2xl sm:text-3xl' : 'text-4xl'} ${
                isDone ? 'is-done' : isUp ? 'is-up' : 'bg-gradient-to-b from-card to-[var(--h-fff5e4)]'
              }`}
              aria-label={isUp || isDone ? em : tr('Carte ascunsă')}
            >
              {isUp || isDone ? (
                em
              ) : (
                <span className="text-[var(--h-e0a86a)] text-2xl font-extrabold">?</span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};

/* -------------------- 12. DIGITS & REV (Ține minte cifrele / Cifre pe dos) -------------------- */
const DigitsMode: React.FC<{ reverse: boolean; ctx: EngineCtx }> = ({ reverse, ctx }) => {
  const [L0, sp] = reverse
    ? [
        [2, 900],
        [3, 800],
        [3, 650],
        [4, 500],
      ][ctx.lv]
    : [
        [2, 900],
        [3, 700],
        [4, 550],
        [5, 400],
      ][ctx.lv];

  const [phase, setPhase] = useState<'show' | 'input'>('show');
  const [curDigit, setCurDigit] = useState<string | null>(null);
  const [digitKey, setDigitKey] = useState(0);
  const [len, setLen] = useState(L0);
  const [typed, setTyped] = useState('');
  const [feedback, setFeedback] = useState<'ok' | 'bad' | null>(null);
  const resolverRef = useRef<((val: string) => void) | null>(null);

  useEffect(() => {
    let alive = true;
    let L = L0;
    let score = 0;

    const run = async () => {
      for (;;) {
        if (!alive) return;
        setLen(L);
        setTyped('');
        setFeedback(null);
        setPhase('show');
        ctx.setProgress(null, `${L} cifre`);

        const seq = Array.from({ length: L }, () => rnd(0, 9));
        await sl(300);
        for (const d of seq) {
          if (!alive) return;
          sfx.tick();
          setCurDigit(String(d));
          setDigitKey((k) => k + 1);
          await sl(sp);
          if (!alive) return;
          setCurDigit(null);
          await sl(200);
        }
        if (!alive) return;

        setPhase('input');
        const got = await new Promise<string>((res) => {
          resolverRef.current = res;
        });
        if (!alive) return;

        const expected = (reverse ? [...seq].reverse() : seq).join('');
        if (got === expected) {
          score = L * 10;
          setFeedback('ok');
          sfx.ok();
          ctx.setScoreDirect(score, `+10`);
          await sl(420);
          L++;
        } else {
          setFeedback('bad');
          sfx.bad();
          await sl(500);
          break;
        }
      }
      if (alive) ctx.finish(score);
    };

    run();
    return () => {
      alive = false;
      resolverRef.current = null;
    };
  }, [L0, ctx, reverse, sp]);

  const pressKey = useCallback(
    (k: number) => {
      if (phase !== 'input' || typed.length >= len) return;
      sfx.tap();
      const next = typed + String(k);
      setTyped(next);
      if (next.length === len) {
        window.setTimeout(() => resolverRef.current?.(next), 220);
      }
    },
    [len, phase, typed]
  );

  const backspace = useCallback(() => {
    if (phase !== 'input' || typed.length === 0 || typed.length >= len) return;
    sfx.tap();
    setTyped((prev) => prev.slice(0, -1));
  }, [len, phase, typed.length]);

  useEffect(() => {
    if (phase !== 'input') return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key >= '0' && e.key <= '9') {
        e.preventDefault();
        pressKey(Number(e.key));
      } else if (e.key === 'Backspace') {
        e.preventDefault();
        backspace();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [backspace, phase, pressKey]);

  if (phase === 'show') {
    return (
      <div className="bg-card/95 rounded-3xl border-2 border-[var(--h-bfe2f5)] shadow-[0_5px_0_var(--h-8ec5e8)] min-h-[240px] flex flex-col items-center justify-center p-6 text-center">
        <small className="font-body text-xs font-bold uppercase tracking-wide text-[var(--h-8397bb)] mb-2">
          {tr('Memorează')} {len} cifre {reverse ? '(apoi pe dos!)' : ''}
        </small>
        <div className="h-28 flex items-center justify-center">
          {curDigit !== null ? (
            <span key={digitKey} className="text-8xl font-extrabold text-[var(--h-253358)] anim-target">
              {curDigit}
            </span>
          ) : (
            <span className="text-3xl text-[var(--h-b9c8da)]">• • •</span>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="anim-fade-up">
      <div
        className={`rounded-3xl border-2 shadow-[0_5px_0_var(--h-8ec5e8)] p-5 text-center mb-4 transition-colors ${
          feedback === 'ok'
            ? 'bg-[var(--h-dcfce7)] border-[var(--h-26cc6b)]'
            : feedback === 'bad'
            ? 'bg-[var(--h-ffe4e7)] border-[var(--h-ff5d6c)]'
            : 'bg-card/95 border-[var(--h-bfe2f5)]'
        }`}
      >
        <small className="block font-body text-sm font-bold text-[var(--h-5b6a91)] mb-3">
          {reverse ? tr('🔙 Scrie cifrele în ordine INVERSĂ') : tr('🔢 Scrie șirul de cifre')}
        </small>
        <div className="flex items-center justify-center gap-2 flex-wrap">
          {Array.from({ length: len }, (_, i) => (
            <span
              key={i}
              className={`w-11 h-13 rounded-2xl border-2 inline-flex items-center justify-center text-3xl font-extrabold ${
                typed[i] !== undefined
                  ? 'bg-[var(--h-fff4d6)] border-[var(--h-ff9f43)] text-[var(--h-253358)]'
                  : 'bg-[var(--h-f2f7fc)] border-dashed border-[var(--h-b9cfe2)] text-[var(--h-b0bfd1)]'
              }`}
            >
              {typed[i] ?? '_'}
            </span>
          ))}
        </div>
        {typed.length > 0 && typed.length < len && (
          <button
            type="button"
            onClick={backspace}
            className="mt-3 text-xs font-extrabold text-[var(--h-5b6a91)] hover:text-[var(--h-253358)] bg-[var(--h-fff4d6)] border border-[var(--h-bfe2f5)] px-3 py-1 rounded-full cursor-pointer"
          >
            {tr('⌫ Șterge ultima cifră')}
          </button>
        )}
      </div>

      <div className="grid grid-cols-5 gap-2.5">
        {[1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map((n) => (
          <button
            key={n}
            type="button"
            onClick={() => pressKey(n)}
            className="toy-btn opt-btn min-h-[58px] text-2xl"
          >
            {n}
          </button>
        ))}
      </div>
    </div>
  );
};

/* -------------------- 13. SIMON (Culori în ordine) -------------------- */
const SIMON_COLORS = ['#ff6b6b', '#2ed573', '#54a0ff', '#ffd23f', '#a78bfa', 'var(--h-ff9f43)'];

const SimonMode: React.FC<{ ctx: EngineCtx }> = ({ ctx }) => {
  const [fl, gp, s0, np] = [
    [600, 900, 1, 4],
    [450, 650, 1, 4],
    [350, 500, 2, 4],
    [250, 400, 3, 6],
  ][ctx.lv];
  const colors = SIMON_COLORS.slice(0, np);

  const [litIdx, setLitIdx] = useState<number | null>(null);
  const [status, setStatus] = useState(tr('👀 Privește…'));
  const [canTap, setCanTap] = useState(false);
  const [progress, setProg] = useState({ pos: 0, total: s0 });

  const seqRef = useRef<number[]>([]);
  const posRef = useRef(0);
  const resolverRef = useRef<((ok: boolean) => void) | null>(null);

  const lightPad = useCallback((idx: number, ms: number) => {
    sfx.simon(idx);
    setLitIdx(idx);
    window.setTimeout(() => setLitIdx((cur) => (cur === idx ? null : cur)), ms);
  }, []);

  useEffect(() => {
    let alive = true;
    const seq: number[] = [];
    for (let i = 1; i < s0; i++) seq.push(rnd(0, np - 1));
    seqRef.current = seq;
    let score = 0;

    const run = async () => {
      for (;;) {
        if (!alive) return;
        seq.push(rnd(0, np - 1));
        ctx.setProgress(null, tr('Secvență: {n}').replace('{n}', String(seq.length)));
        setCanTap(false);
        setStatus('👀 Privește cu atenție…');
        setProg({ pos: 0, total: seq.length });
        await sl(520);

        for (const pad of seq) {
          if (!alive) return;
          lightPad(pad, fl);
          await sl(gp);
        }
        if (!alive) return;

        posRef.current = 0;
        setCanTap(true);
        setStatus('🎵 Acum tu!');

        const ok = await new Promise<boolean>((res) => {
          resolverRef.current = res;
        });
        if (!alive) return;
        if (!ok) {
          sfx.bad();
          setStatus('❌ Ups! Altă ordine.');
          await sl(450);
          break;
        }
        score = seq.length * 10;
        ctx.setScoreDirect(score, '+10');
        setStatus('✨ Super!');
        await sl(420);
      }
      if (alive) ctx.finish(score);
    };

    run();
    return () => {
      alive = false;
      resolverRef.current = null;
    };
  }, [ctx, fl, gp, lightPad, np, s0]);

  const tapPad = (i: number) => {
    if (!canTap) return;
    lightPad(i, 160);
    if (i !== seqRef.current[posRef.current]) {
      setCanTap(false);
      resolverRef.current?.(false);
      return;
    }
    const nextPos = posRef.current + 1;
    posRef.current = nextPos;
    setProg({ pos: nextPos, total: seqRef.current.length });
    if (nextPos === seqRef.current.length) {
      setCanTap(false);
      resolverRef.current?.(true);
    }
  };

  return (
    <div>
      <div className="bg-card/95 rounded-2xl py-2.5 px-4 border-2 border-[var(--h-bfe2f5)] shadow-[0_3px_0_var(--h-8ec5e8)] flex items-center justify-between mb-4">
        <span className="font-extrabold text-[var(--h-253358)]">{tr(status)}</span>
        <span className="text-xs font-extrabold bg-[var(--h-fff4d6)] px-2.5 py-1 rounded-full text-[var(--h-253358)]">
          {progress.pos} / {progress.total}
        </span>
      </div>

      <div
        className={`grid gap-3.5 max-w-[360px] mx-auto ${
          np > 4 ? 'grid-cols-3' : 'grid-cols-2'
        }`}
      >
        {colors.map((c, i) => (
          <button
            key={i}
            type="button"
            onClick={() => tapPad(i)}
            style={{ backgroundColor: c }}
            className={`simon-pad cursor-pointer ${litIdx === i ? 'is-lit' : ''} ${
              !canTap ? 'cursor-default' : ''
            }`}
            aria-label={tr('Culoare {n}').replace('{n}', String(i + 1))}
          />
        ))}
      </div>
    </div>
  );
};

/* -------------------- 14. ORDER & ABC (În ordine! / Ordine alfabetică) -------------------- */
const SequenceTapMode: React.FC<{ isAbc: boolean; ctx: EngineCtx }> = ({ isAbc, ctx }) => {
  const N = isAbc ? [8, 12, 16, 20][ctx.lv] : [9, 16, 25, 36][ctx.lv];
  const cols = isAbc ? [4, 4, 4, 5][ctx.lv] : [3, 4, 5, 6][ctx.lv];

  const [{ tiles, sorted }] = useState(() => {
    if (isAbc) {
      const picked = shuf([...(getLang() === 'ru' ? ALPHA_RU : ALPHA_RO)]).slice(0, N);
      return { tiles: picked, sorted: [...picked].sort() };
    }
    const arr = Array.from({ length: N }, (_, i) => String(i + 1));
    return { tiles: shuf(arr), sorted: arr };
  });

  const [nextIdx, setNextIdx] = useState(0);
  const [bad, setBad] = useState<string | null>(null);
  const t0Ref = useRef(Date.now());

  useEffect(() => {
    ctx.setProgress((nextIdx / N) * 100, `${nextIdx} / ${N}`);
  }, [N, ctx, nextIdx]);

  const tap = (val: string) => {
    if (nextIdx >= N) return;
    if (val !== sorted[nextIdx]) {
      sfx.bad();
      ctx.noteResult(false);
      setBad(val);
      window.setTimeout(() => setBad((cur) => (cur === val ? null : cur)), 280);
      return;
    }
    sfx.ok();
    ctx.noteResult(true);
    const nx = nextIdx + 1;
    setNextIdx(nx);
    ctx.setScoreDirect(nx);
    if (nx >= N) {
      const sec = (Date.now() - t0Ref.current) / 1000;
      const finalScore = Math.max(10, Math.round(N * 10 - sec * 4));
      window.setTimeout(() => ctx.finish(finalScore), 380);
    }
  };

  const doneSet = new Set(sorted.slice(0, nextIdx));

  return (
    <div>
      <div className="flex items-center justify-center gap-2.5 mb-3 bg-card/95 rounded-2xl py-2 px-4 border-2 border-[var(--h-bfe2f5)] shadow-[0_3px_0_var(--h-8ec5e8)]">
        <span className="font-body text-sm font-bold text-[var(--h-5b6a91)]">
          {nextIdx < N ? tr('Atinge acum:') : tr('🎉 Gata!')}
        </span>
        {nextIdx < N && (
          <span className="text-2xl font-extrabold text-[var(--h-e23b48)] bg-[var(--h-fff0f6)] px-3 py-0.5 rounded-xl border border-[var(--h-ffc2da)]">
            {sorted[nextIdx]}
          </span>
        )}
      </div>

      <div
        className="grid"
        style={{
          gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`,
          gap: cols >= 5 ? 6 : 9,
        }}
      >
        {tiles.map((val) => (
          <button
            key={val}
            type="button"
            onClick={() => tap(val)}
            className={`toy-btn tile-btn ${
              cols >= 6 ? 'text-lg' : cols === 5 ? 'text-xl' : 'text-2xl'
            } ${doneSet.has(val) ? 'is-done' : bad === val ? 'is-bad' : ''}`}
          >
            {val}
          </button>
        ))}
      </div>
    </div>
  );
};

/* -------------------- 15. ANAG (Cuvinte amestecate) -------------------- */
const AnagramMode: React.FC<{ ctx: EngineCtx }> = ({ ctx }) => {
  // Cuvintele vin din bancul cu imagini, ca să primească un indiciu vizual
  const [words] = useState<Array<[string, string]>>(() => {
    const PICx = getLang() === 'ru' ? PIC_RU : PIC;
    const pool = PICx.filter(([, w]) =>
      [w.length <= 6, w.length <= 7, w.length >= 6, w.length >= 7][ctx.lv]
    );
    return shuf(pool.length >= 6 ? pool : PICx).slice(0, 6);
  });

  const scramble = (w: string) => {
    const chars = [...w];
    let out = shuf(chars);
    let g = 0;
    while (out.join('') === w && g++ < 20) out = shuf(chars);
    return out;
  };

  const [wIdx, setWIdx] = useState(0);
  const [tiles, setTiles] = useState<string[]>(() => scramble(words[0][1]));
  const [used, setUsed] = useState<Set<number>>(new Set());
  const [pos, setPos] = useState(0);
  const [badIdx, setBadIdx] = useState<number | null>(null);
  const scoreRef = useRef(0);
  const t0Ref = useRef(Date.now());

  const [hintEmoji, currentWord] = words[wIdx];
  const currentChars = [...currentWord];

  useEffect(() => {
    ctx.setProgress(((wIdx + 1) / words.length) * 100, tr('Cuvânt {a} / {b}').replace('{a}', String(wIdx + 1)).replace('{b}', String(words.length)));
  }, [ctx, wIdx, words.length]);

  const tapTile = (i: number) => {
    if (used.has(i) || pos >= currentChars.length) return;
    if (tiles[i] === currentChars[pos]) {
      sfx.tap();
      const nextUsed = new Set(used).add(i);
      const nextPos = pos + 1;
      setUsed(nextUsed);
      setPos(nextPos);
      if (nextPos === currentChars.length) {
        const gain = Math.max(5, 15 - Math.floor((Date.now() - t0Ref.current) / 3000));
        scoreRef.current += gain;
        sfx.ok();
        ctx.noteResult(true);
        ctx.setScoreDirect(scoreRef.current, `+${gain}`);
        window.setTimeout(() => {
          if (wIdx + 1 >= words.length) {
            ctx.finish(scoreRef.current);
          } else {
            const nextW = words[wIdx + 1][1];
            setWIdx(wIdx + 1);
            setTiles(scramble(nextW));
            setUsed(new Set());
            setPos(0);
            t0Ref.current = Date.now();
          }
        }, 380);
      }
    } else {
      sfx.bad();
      ctx.noteResult(false);
      setBadIdx(i);
      window.setTimeout(() => setBadIdx((cur) => (cur === i ? null : cur)), 280);
    }
  };

  return (
    <div className="anim-fade-up">
      <div className="bg-card/95 rounded-3xl border-2 border-[var(--h-bfe2f5)] shadow-[0_5px_0_var(--h-8ec5e8)] p-5 text-center mb-4">
        <small className="block font-body text-xs font-bold text-[var(--h-8397bb)] mb-1">
          {tr('Cuvânt')} {wIdx + 1} / {words.length} · {tr('Formează cuvântul')}
          {ctx.lv >= 3 ? ` ${tr('(fără indiciu!)')}` : ''}
        </small>
        {ctx.lv < 3 && <div className="text-5xl leading-none mb-2.5">{hintEmoji}</div>}
        <div className="flex items-center justify-center flex-wrap gap-1.5">
          {currentChars.map((ch, idx) => (
            <span
              key={idx}
              className={`min-w-[32px] h-11 px-1.5 rounded-xl border-2 inline-flex items-center justify-center text-2xl font-extrabold uppercase ${
                idx < pos
                  ? 'bg-[var(--h-dcfce7)] border-[var(--h-26cc6b)] text-[var(--h-145e32)]'
                  : 'bg-[var(--h-f2f9ff)] border-dashed border-[var(--h-a9c6dd)] text-[var(--h-b0bfd1)]'
              }`}
            >
              {idx < pos ? ch : '_'}
            </span>
          ))}
        </div>
      </div>

      <div
        className="grid gap-2"
        style={{
          gridTemplateColumns: `repeat(${Math.min(5, tiles.length)}, minmax(0, 1fr))`,
        }}
      >
        {tiles.map((ch, i) => (
          <button
            key={i}
            type="button"
            onClick={() => tapTile(i)}
            className={`toy-btn tile-btn text-2xl uppercase ${
              used.has(i) ? 'is-done' : badIdx === i ? 'is-bad' : ''
            }`}
          >
            {ch}
          </button>
        ))}
      </div>
    </div>
  );
};

/* -------------------- 16. SYL (Silabe) -------------------- */
const SyllablesMode: React.FC<{ ctx: EngineCtx }> = ({ ctx }) => {
  const [words] = useState<string[][]>(() => {
    const SYLx = getLang() === 'ru' ? SYL_RU : SYL;
    const src = ctx.lv === 3 ? [...SYLx[1], ...SYLx[2], ...SYLx[3]] : SYLx[ctx.lv];
    return shuf(src).slice(0, 5);
  });

  const makeTiles = useCallback(
    (w: string[]) => {
      let tl = w.slice();
      if (ctx.lv === 3) {
        const allFlat = (getLang() === 'ru' ? SYL_RU : SYL).flat().flat();
        const decoys = shuf(allFlat.filter((x) => !w.includes(x))).slice(0, 2);
        tl = [...w, ...decoys];
      }
      return shuf(tl);
    },
    [ctx.lv]
  );

  const [wIdx, setWIdx] = useState(0);
  const [tiles, setTiles] = useState<string[]>(() => makeTiles(words[0]));
  const [used, setUsed] = useState<Set<number>>(new Set());
  const [pos, setPos] = useState(0);
  const [badIdx, setBadIdx] = useState<number | null>(null);
  const scoreRef = useRef(0);
  const t0Ref = useRef(Date.now());

  const current = words[wIdx];
  const hint = ctx.lv < 3 ? PIC.find(([, w]) => w === current.join(''))?.[0] : undefined;

  useEffect(() => {
    ctx.setProgress(((wIdx + 1) / words.length) * 100, tr('Cuvânt {a} / {b}').replace('{a}', String(wIdx + 1)).replace('{b}', String(words.length)));
  }, [ctx, wIdx, words.length]);

  const tapTile = (i: number) => {
    if (used.has(i) || pos >= current.length) return;
    if (tiles[i] === current[pos]) {
      sfx.tap();
      const nextUsed = new Set(used).add(i);
      const nextPos = pos + 1;
      setUsed(nextUsed);
      setPos(nextPos);
      if (nextPos === current.length) {
        const gain = Math.max(5, 15 - Math.floor((Date.now() - t0Ref.current) / 3000));
        scoreRef.current += gain;
        sfx.ok();
        ctx.noteResult(true);
        ctx.setScoreDirect(scoreRef.current, `+${gain}`);
        window.setTimeout(() => {
          if (wIdx + 1 >= words.length) {
            ctx.finish(scoreRef.current);
          } else {
            const nextW = words[wIdx + 1];
            setWIdx(wIdx + 1);
            setTiles(makeTiles(nextW));
            setUsed(new Set());
            setPos(0);
            t0Ref.current = Date.now();
          }
        }, 400);
      }
    } else {
      sfx.bad();
      ctx.noteResult(false);
      setBadIdx(i);
      window.setTimeout(() => setBadIdx((cur) => (cur === i ? null : cur)), 280);
    }
  };

  return (
    <div className="anim-fade-up">
      <div className="bg-card/95 rounded-3xl border-2 border-[var(--h-bfe2f5)] shadow-[0_5px_0_var(--h-8ec5e8)] p-6 text-center mb-4">
        <small className="block font-body text-xs font-bold text-[var(--h-8397bb)] mb-1">
          {tr('Cuvânt')} {wIdx + 1} / {words.length} · Pune silabele în ordine
          {ctx.lv === 3 ? ' (2 sunt capcane!)' : ''}
        </small>
        {hint && <div className="text-4xl leading-none mb-2">{hint}</div>}
        <div className="text-3xl sm:text-4xl font-extrabold text-[var(--h-253358)] min-h-[48px] flex items-center justify-center">
          {pos > 0 ? (
            <>
              <span className="text-[var(--h-19a352)]">{current.slice(0, pos).join('')}</span>
              {pos < current.length && <span className="text-[var(--h-b0bfd1)]">…</span>}
            </>
          ) : (
            <span className="text-[var(--h-b0bfd1)]">…</span>
          )}
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2.5">
        {tiles.map((syl, i) => (
          <button
            key={i}
            type="button"
            onClick={() => tapTile(i)}
            className={`toy-btn opt-btn min-h-[60px] text-xl ${
              used.has(i) ? 'opacity-45 bg-[var(--h-dcfce7)] border-[var(--h-26cc6b)]' : badIdx === i ? 'is-bad' : ''
            }`}
          >
            {syl}
          </button>
        ))}
      </div>
    </div>
  );
};

/* -------------------- 17. RECALL (Ce cuvânt a fost?) -------------------- */
const RecallMode: React.FC<{ ctx: EngineCtx }> = ({ ctx }) => {
  const [K, t0] = [
    [3, 2500],
    [4, 2500],
    [5, 2200],
    [6, 2000],
  ][ctx.lv];

  const [shownList, setShownList] = useState<string[]>([]);
  const [question, setQuestion] = useState<{
    neg: boolean;
    opts: string[];
    ci: number;
    key: number;
  } | null>(null);
  const [rLabel, setRLabel] = useState(tr('Runda {a} / {b}').replace('{a}', '1').replace('{b}', '8'));
  const resolverRef = useRef<((ok: boolean) => void) | null>(null);

  useEffect(() => {
    let alive = true;
    let score = 0;

    const run = async () => {
      for (let r = 0; r < 8; r++) {
        if (!alive) return;
        const ws = shuf(getLang() === 'ru' ? WORDS_RU : WORDS).slice(0, K + 3);
        const shown = ws.slice(0, K);
        const out = ws.slice(K);
        const neg = ctx.lv > 1 && r % 2 === 1;

        ctx.setProgress(((r + 1) / 8) * 100, tr('Runda {a} / {b}').replace('{a}', String(r + 1)).replace('{b}', '8'));
        setRLabel(tr('Runda {a} / {b}').replace('{a}', String(r + 1)).replace('{b}', '8'));
        setQuestion(null);
        setShownList(shown);

        await sl(t0 + K * 300);
        if (!alive) return;

        // Cuvântul întrebat e ales aleator din listă (nu mereu primul!)
        const right = neg ? out[rnd(0, out.length - 1)] : shown[rnd(0, shown.length - 1)];
        const opts = shuf(neg ? [right, ...shuf(shown).slice(0, 3)] : [right, ...shuf(out).slice(0, 3)]);
        setQuestion({ neg, opts, ci: opts.indexOf(right), key: r });

        const ok = await new Promise<boolean>((res) => {
          resolverRef.current = res;
        });
        if (!alive) return;
        ctx.noteResult(ok);
        if (ok) {
          score += 10;
          sfx.ok();
          ctx.setScoreDirect(score, '+10');
        } else {
          sfx.bad();
        }
      }
      if (alive) ctx.finish(score);
    };

    run();
    return () => {
      alive = false;
      resolverRef.current = null;
    };
  }, [K, ctx, t0]);

  if (question) {
    return (
      <ChoiceView
        key={question.key}
        prompt={
          <div>
            <small className="block text-xs font-body font-bold text-[var(--h-8397bb)] mb-1">
              {rLabel}
            </small>
            <span className="text-2xl sm:text-3xl font-extrabold">
              {question.neg ? (
                <>
                  {tr('Care cuvânt')} <span className="text-[var(--h-ff5d6c)] underline">{tr('NU')}</span> {tr('a fost în listă?')}
                </>
              ) : (
                tr('Care cuvânt a fost în listă?')
              )}
            </span>
          </div>
        }
        options={question.opts}
        correctIdx={question.ci}
        onPick={(ok) => resolverRef.current?.(ok)}
      />
    );
  }

  return (
    <div className="bg-card/95 rounded-3xl border-2 border-[var(--h-bfe2f5)] shadow-[0_5px_0_var(--h-8ec5e8)] p-6 text-center anim-fade-up">
      <small className="block font-body text-xs font-bold uppercase tracking-wide text-[var(--h-8397bb)] mb-3">
        {rLabel} · Memorează lista! 📋
      </small>
      <div className="space-y-1.5">
        {shownList.map((w) => (
          <div
            key={w}
            className="text-2xl font-extrabold text-[var(--h-253358)] bg-[var(--h-f2f9ff)] rounded-xl py-1.5 border border-[var(--h-ffe4bd)]"
          >
            {w}
          </div>
        ))}
      </div>
    </div>
  );
};

/* -------------------- 18. WHERE (Unde era?) -------------------- */
const WhereMode: React.FC<{ ctx: EngineCtx }> = ({ ctx }) => {
  const [n, K, t] = [
    [3, 1, 1800],
    [3, 2, 2000],
    [4, 3, 2500],
    [4, 4, 2500],
  ][ctx.lv];

  const [show, setShow] = useState(true);
  const [cells, setCells] = useState<number[]>([]);
  const [emojis, setEmojis] = useState<string[]>([]);
  const [targetIdx, setTargetIdx] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [rNum, setRNum] = useState(1);
  const resolverRef = useRef<((ok: boolean) => void) | null>(null);

  useEffect(() => {
    let alive = true;
    const pool = ['🐱', '🐶', '🍎', '⭐', '🚗', '🌸', '🎈', '🐟', '⛄', '🎄', '🎁'];
    let score = 0;

    const run = async () => {
      for (let r = 0; r < 8; r++) {
        if (!alive) return;
        const em = shuf(pool).slice(0, K);
        const cs = shuf(Array.from({ length: n * n }, (_, i) => i)).slice(0, K);
        const tg = rnd(0, K - 1);

        ctx.setProgress(((r + 1) / 8) * 100, tr('Runda {a} / {b}').replace('{a}', String(r + 1)).replace('{b}', '8'));
        setRNum(r + 1);
        setEmojis(em);
        setCells(cs);
        setTargetIdx(tg);
        setPicked(null);
        setShow(true);

        await sl(t);
        if (!alive) return;
        setShow(false);

        const ok = await new Promise<boolean>((res) => {
          resolverRef.current = res;
        });
        if (!alive) return;
        if (ok) {
          score += 10;
          ctx.setScoreDirect(score, '+10');
        }
      }
      if (alive) ctx.finish(score);
    };

    run();
    return () => {
      alive = false;
      resolverRef.current = null;
    };
  }, [K, ctx, n, t]);

  const tap = (i: number) => {
    if (show || picked !== null) return;
    setPicked(i);
    const ok = i === cells[targetIdx];
    ctx.noteResult(ok);
    if (ok) sfx.ok();
    else sfx.bad();
    window.setTimeout(() => resolverRef.current?.(ok), 520);
  };

  return (
    <div>
      <div className="bg-card/95 rounded-2xl py-2.5 px-4 border-2 border-[var(--h-bfe2f5)] shadow-[0_3px_0_var(--h-8ec5e8)] text-center mb-3">
        <span className="font-extrabold text-lg text-[var(--h-253358)]">
          {show ? tr('Runda {n}/8 · Ține minte unde sunt! 👀').replace('{n}', String(rNum)) : tr('Unde era {e} ?').replace('{e}', emojis[targetIdx])}
        </span>
      </div>

      <div
        className="grid gap-2.5 max-w-[380px] mx-auto"
        style={{ gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))` }}
      >
        {Array.from({ length: n * n }, (_, i) => {
          const cellPos = cells.indexOf(i);
          const isTarget = i === cells[targetIdx];
          const isPicked = picked === i;
          const revealRight = picked !== null && isTarget;

          let content = '';
          let cls = '';
          if (show && cellPos >= 0) {
            content = emojis[cellPos];
            cls = 'is-up';
          } else if (isPicked) {
            content = isTarget ? '✅' : '❌';
            cls = isTarget ? 'is-done' : 'is-bad';
          } else if (revealRight) {
            content = emojis[targetIdx];
            cls = 'is-done';
          }

          return (
            <button
              key={i}
              type="button"
              onClick={() => tap(i)}
              className={`toy-btn tile-btn ${n === 4 ? 'text-3xl' : 'text-4xl'} ${cls}`}
            >
              {content}
            </button>
          );
        })}
      </div>
    </div>
  );
};

/* -------------------- 19. PAT (Modelul) -------------------- */
const PatternMode: React.FC<{ ctx: EngineCtx }> = ({ ctx }) => {
  const [n, K0, t] = [
    [3, 3, 1500],
    [3, 4, 1500],
    [4, 5, 1800],
    [5, 6, 2000],
  ][ctx.lv];

  const [show, setShow] = useState(true);
  const [target, setTarget] = useState<Set<number>>(new Set());
  const [found, setFound] = useState<Set<number>>(new Set());
  const [badIdx, setBadIdx] = useState<number | null>(null);
  const [rNum, setRNum] = useState(1);
  const lockedRef = useRef(true);
  const resolverRef = useRef<((ok: boolean) => void) | null>(null);

  useEffect(() => {
    let alive = true;
    let score = 0;

    const run = async () => {
      for (let r = 0; r < 8; r++) {
        if (!alive) return;
        const K = K0 + Math.floor(r / 3);
        const cells = new Set(shuf(Array.from({ length: n * n }, (_, i) => i)).slice(0, K));

        ctx.setProgress(((r + 1) / 8) * 100, tr('Runda {a} / {b}').replace('{a}', String(r + 1)).replace('{b}', '8'));
        setRNum(r + 1);
        setTarget(cells);
        setFound(new Set());
        setBadIdx(null);
        setShow(true);
        lockedRef.current = true;

        await sl(t);
        if (!alive) return;
        setShow(false);
        lockedRef.current = false;

        const ok = await new Promise<boolean>((res) => {
          resolverRef.current = res;
        });
        if (!alive) return;
        ctx.noteResult(ok);
        if (ok) {
          score += K * 3;
          ctx.setScoreDirect(score, `+${K * 3}`);
        }
      }
      if (alive) ctx.finish(score);
    };

    run();
    return () => {
      alive = false;
      resolverRef.current = null;
    };
  }, [K0, ctx, n, t]);

  const tap = (i: number) => {
    if (lockedRef.current || show || found.has(i)) return;
    if (target.has(i)) {
      sfx.tap();
      const next = new Set(found).add(i);
      setFound(next);
      if (next.size === target.size) {
        lockedRef.current = true;
        sfx.ok();
        window.setTimeout(() => resolverRef.current?.(true), 320);
      }
    } else {
      lockedRef.current = true;
      sfx.bad();
      setBadIdx(i);
      window.setTimeout(() => resolverRef.current?.(false), 520);
    }
  };

  return (
    <div>
      <div className="bg-card/95 rounded-2xl py-2.5 px-4 border-2 border-[var(--h-bfe2f5)] shadow-[0_3px_0_var(--h-8ec5e8)] flex items-center justify-between mb-3">
        <span className="font-extrabold text-[var(--h-253358)]">
          {show ? tr('Runda {n}/8 · Ține minte modelul!').replace('{n}', String(rNum)) : tr('Atinge pătrățelele din model')}
        </span>
        <span className="text-xs font-extrabold bg-[var(--h-fff4d6)] px-2.5 py-1 rounded-full">
          {show ? `${target.size}` : `${found.size} / ${target.size}`}
        </span>
      </div>

      <div
        className="grid max-w-[390px] mx-auto"
        style={{
          gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))`,
          gap: n > 4 ? 6 : 10,
        }}
      >
        {Array.from({ length: n * n }, (_, i) => {
          const isLit = (show && target.has(i)) || (badIdx !== null && target.has(i) && !found.has(i));
          const isDone = found.has(i);
          const isBad = badIdx === i;
          return (
            <button
              key={i}
              type="button"
              onClick={() => tap(i)}
              className={`toy-btn tile-btn ${
                isBad ? 'is-bad' : isDone ? 'is-done' : isLit ? 'is-pat' : ''
              }`}
              aria-label={tr('Celula {n}').replace('{n}', String(i + 1))}
            />
          );
        })}
      </div>
    </div>
  );
};

/* -------------------- 20. GONE (Ce lipsește?) -------------------- */
const GoneMode: React.FC<{ ctx: EngineCtx }> = ({ ctx }) => {
  const [K, t] = [
    [4, 2500],
    [5, 2800],
    [6, 3000],
    [8, 3000],
  ][ctx.lv];

  const [shown, setShown] = useState<string[]>([]);
  const [question, setQuestion] = useState<{
    rest: string[];
    opts: string[];
    ci: number;
    key: number;
  } | null>(null);
  const [rNum, setRNum] = useState(1);
  const resolverRef = useRef<((ok: boolean) => void) | null>(null);

  useEffect(() => {
    let alive = true;
    const pool = ['🐱', '🐶', '🍎', '⭐', '🚗', '🌸', '🎈', '🐟', '🍌', '🦋', '🐸', '🍓', '⛄', '🎄', '🎁'];
    let score = 0;

    const run = async () => {
      for (let r = 0; r < 8; r++) {
        if (!alive) return;
        const a = shuf(pool).slice(0, K);
        const missing = a[0];
        const rest = shuf(a.slice(1));

        ctx.setProgress(((r + 1) / 8) * 100, tr('Runda {a} / {b}').replace('{a}', String(r + 1)).replace('{b}', '8'));
        setRNum(r + 1);
        setQuestion(null);
        setShown(shuf(a));

        await sl(t);
        if (!alive) return;

        const opts = shuf([missing, ...shuf(rest).slice(0, 3)]);
        setQuestion({ rest, opts, ci: opts.indexOf(missing), key: r });

        const ok = await new Promise<boolean>((res) => {
          resolverRef.current = res;
        });
        if (!alive) return;
        ctx.noteResult(ok);
        if (ok) {
          score += 10;
          sfx.ok();
          ctx.setScoreDirect(score, '+10');
        } else {
          sfx.bad();
        }
      }
      if (alive) ctx.finish(score);
    };

    run();
    return () => {
      alive = false;
      resolverRef.current = null;
    };
  }, [K, ctx, t]);

  if (question) {
    return (
      <ChoiceView
        key={question.key}
        prompt={
          <div>
            <small className="block text-sm font-body font-bold text-[var(--h-5b6a91)] mb-2">
              {tr('🕵️ Acum lipsește unul. Care a dispărut?')}
            </small>
            <div className="flex flex-wrap justify-center gap-2.5 text-4xl leading-none">
              {question.rest.map((em, i) => (
                <span key={i}>{em}</span>
              ))}
            </div>
          </div>
        }
        options={question.opts.map((em) => <span className="text-4xl leading-none">{em}</span>)}
        correctIdx={question.ci}
        onPick={(ok) => resolverRef.current?.(ok)}
      />
    );
  }

  return (
    <div className="bg-card/95 rounded-3xl border-2 border-[var(--h-bfe2f5)] shadow-[0_5px_0_var(--h-8ec5e8)] min-h-[230px] p-6 flex flex-col items-center justify-center text-center anim-fade-up">
      <small className="font-body text-xs font-bold uppercase tracking-wide text-[var(--h-8397bb)] mb-3">
        {tr('Runda')} {rNum} / 8{tr(' · Ține minte obiectele! 👀')}
      </small>
      <div className="flex flex-wrap justify-center gap-3 text-5xl leading-none max-w-[340px]">
        {shown.map((em, i) => (
          <span key={i} className="anim-target" style={{ animationDelay: `${i * 35}ms` }}>
            {em}
          </span>
        ))}
      </div>
    </div>
  );
};

/* ==================== MAIN SINGLE-PLAYER WRAPPER ==================== */
export const SinglePlayerGame: React.FC<SinglePlayerGameProps> = ({
  game,
  level,
  useCountdown = false,
  onBack,
  onRestart,
  onEnd,
}) => {
  const isTimed = TIMED_30_IDS.has(game.id);
  const [countdown, setCountdown] = useState<number>(isTimed && useCountdown ? 3 : 0);
  const [paused, setPaused] = useState(false);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [burst, setBurst] = useState<ScoreBurst | null>(null);
  const [barPct, setBarPct] = useState<number>(100);
  const [secLeft, setSecLeft] = useState<number>(30);
  const [progressLabel, setProgressLabel] = useState<string>('');

  const scoreRef = useRef(0);
  const comboRef = useRef(0);
  const maxComboRef = useRef(0);
  const correctRef = useRef(0);
  const mistakesRef = useRef(0);
  const pausedRef = useRef(false);
  const burstIdRef = useRef(0);
  const endedRef = useRef(false);
  const overRef = useRef(false);
  const onEndRef = useRef(onEnd);
  onEndRef.current = onEnd;

  // Pause flag mirrored for ChoiceView keyboard guard
  useEffect(() => {
    pausedRef.current = paused;
    document.body.dataset.mrPaused = paused ? '1' : '0';
    return () => {
      document.body.dataset.mrPaused = '0';
    };
  }, [paused]);

  // Escape key toggles pause menu
  useEffect(() => {
    if (countdown > 0) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !endedRef.current) {
        e.preventDefault();
        sfx.tap();
        setPaused((p) => !p);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [countdown]);

  // Optional 3-2-1 start countdown for timed games
  useEffect(() => {
    if (countdown <= 0) return;
    sfx.countdown(false);
    const t = window.setTimeout(() => {
      if (countdown === 1) sfx.countdown(true);
      setCountdown((c) => Math.max(0, c - 1));
    }, 700);
    return () => window.clearTimeout(t);
  }, [countdown]);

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
    });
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
        setBarPct((remMs / totalMs) * 100);
        setSecLeft(Math.ceil(remMs / 1000));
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

  const ctxRef = useRef<EngineCtx | null>(null);
  if (!ctxRef.current) {
    ctxRef.current = {
      lv: level,
      isTimedOver: () => overRef.current || endedRef.current,
      isPaused: () => pausedRef.current,
      setProgress: (pct, label) => {
        if (pct !== null) setBarPct(Math.max(4, Math.min(100, pct)));
        else setBarPct(100);
        if (label !== undefined) setProgressLabel(label);
      },
      setScoreDirect: (n, burstText) => {
        scoreRef.current = n;
        setScore(n);
        if (burstText) triggerBurst(burstText, true);
      },
      noteResult: (ok) => {
        if (ok) {
          correctRef.current++;
          comboRef.current++;
          if (comboRef.current > maxComboRef.current) {
            maxComboRef.current = comboRef.current;
          }
        } else {
          mistakesRef.current++;
          comboRef.current = 0;
        }
      },
      hit: (base = 5, comboBonus = 3) => {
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
          triggerBurst(`+${delta} 🔥`, true);
        } else {
          sfx.ok();
          triggerBurst(`+${delta}`, true);
        }
        return scoreRef.current;
      },
      miss: (penalty = 3) => {
        mistakesRef.current++;
        comboRef.current = 0;
        setCombo(0);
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
    };
  }
  ctxRef.current.lv = level;

  const ctx = ctxRef.current;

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
              sfx.tap();
              endedRef.current = true;
              overRef.current = true;
              onBack();
            }}
            aria-label={tr('Înapoi')}
          >
            <ArrowLeft className="w-5 h-5" />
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
              <Pause className="w-4 h-4" />
            </button>
          )}
        </div>

        <div className="flex flex-col items-center min-w-0">
          <div className="flex items-center gap-1.5 font-extrabold text-base sm:text-lg text-[var(--h-253358)] truncate max-w-[230px]">
            <span>{game.e}</span>
            <span className="truncate">{tr(game.n)}</span>
            <span className="text-sm">{LV[level].e}</span>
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

        <div className="relative">
          {burst && (
            <span
              key={burst.id}
              className={`pointer-events-none absolute -top-2 right-0 text-sm font-extrabold whitespace-nowrap anim-score-rise ${
                burst.good ? 'text-[var(--h-19a352)]' : 'text-[var(--h-d93c4b)]'
              }`}
            >
              {burst.text}
            </span>
          )}
          <div className="min-w-[54px] h-11 px-3 rounded-2xl bg-card border-2 border-[var(--h-bfe2f5)] shadow-[0_3px_0_var(--h-8ec5e8)] flex items-center justify-center font-extrabold text-xl text-[var(--h-253358)]">
            {score}
          </div>
        </div>
      </header>

      {/* Progress / Timer Bar */}
      <div className="flex items-center gap-2 mb-4">
        <div className="flex-1 h-4 bg-card rounded-full border-2 border-[var(--h-bfe2f5)] overflow-hidden p-0.5">
          <div
            className="h-full rounded-full transition-[width] duration-75"
            style={{
              width: `${barPct}%`,
              background: isTimed
                ? secLeft <= 6
                  ? 'linear-gradient(90deg,var(--h-ff5d6c),var(--h-ff8787))'
                  : 'linear-gradient(90deg,var(--h-26cc6b),var(--h-ffd43b),var(--h-e23b48))'
                : 'linear-gradient(90deg,#54a0ff,#a78bfa,var(--h-e23b48))',
            }}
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
        <div className={paused ? 'pointer-events-none blur-[3px] select-none transition' : ''}>
          {renderGame()}
        </div>
      )}

      {/* Pause modal */}
      {paused && (
        <div className="fixed inset-0 bg-[var(--h-1a1033)]/55 backdrop-blur-[2px] flex items-center justify-center p-5 z-50">
          <div className="bg-card rounded-3xl p-6 w-full max-w-[340px] text-center border-2 border-[var(--h-bfe2f5)] shadow-2xl anim-fade-up">
            <div className="text-4xl mb-1">{game.e}</div>
            <h3 className="text-2xl font-extrabold text-[var(--h-253358)] mb-0.5">{tr('Pauză')}</h3>
            <p className="font-body text-sm text-[var(--h-5b6a91)] mb-4">
              {tr(game.n)} · {LV[level].e} {tr(LV[level].n)} · {tr('Scor:')} <b className="text-[var(--h-253358)]">{score}</b>
            </p>
            <div className="space-y-2.5">
              <button
                type="button"
                className="toy-btn toy-pri w-full flex items-center justify-center gap-2"
                onClick={() => {
                  sfx.tap();
                  setPaused(false);
                }}
              >
                <Play className="w-5 h-5 fill-current" />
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
                {tr('Alt nivel')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
