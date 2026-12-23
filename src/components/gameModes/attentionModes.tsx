// Moduri de joc de atenție/observație (mutate din SinglePlayerGame.tsx).

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { tr, getLang } from '../../lib/i18n';
import { sfx } from '../../lib/sound';
import { rnd, shuf } from '../../lib/constants';
import { Emoji, Glyph } from '../Glyph';
import type { EngineCtx } from './types';
import { ChoiceView, waitMs } from './shared';

export const ReactMode: React.FC<{ ctx: EngineCtx }> = ({ ctx }) => {
  const [i0, im, sz] = [
    [1700, 1000, 80],
    [1300, 600, 64],
    [1000, 450, 52],
    [800, 350, 44],
  ][ctx.lv];

  const [pos, setPos] = useState({ x: 45, y: 42, em: '🌟', key: 0 });
  const [pop, setPop] = useState<{ x: number; y: number; key: number } | null>(null);
  const timerRef = useRef<number | null>(null);

  const spawnRef = useRef<(sc: number) => void>(() => {});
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
      timerRef.current = window.setTimeout(() => {
        // În pauză ținta rămâne pe loc (se reia după)
        if (ctx.isPaused()) {
          timerRef.current = window.setTimeout(() => spawnRef.current(ctx.getScore()), 200);
          return;
        }
        spawnRef.current(ctx.getScore());
      }, Math.max(im, i0 - sc * 6));
    },
    [ctx, i0, im]
  );
  useEffect(() => {
    spawnRef.current = spawn;
  }, [spawn]);

  useEffect(() => {
    // Pornire în lanț asincron (nu corp de efect): spawn setează starea din
    // callback-uri; la prima pictură comportamentul e identic.
    queueMicrotask(() => {
      spawnRef.current(0);
    });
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
          <Emoji code={pos.em} size={Math.round(sz * 0.78)} />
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
  // Nivel avansat: aproape identice — doar detaliile fine le deosebesc
  [
    ['🚗', '🚙'],
    ['⚽', '🏐'],
    ['🌲', '🌳'],
    ['🦆', '🐦'],
    ['🧦', '🧤'],
    ['🥕', '🍠'],
  ],
];


export const OddMode: React.FC<{ ctx: EngineCtx }> = ({ ctx }) => {
  const [n0, nc, sp] = [
    [3, 4, 30],
    [3, 5, 25],
    [4, 6, 25],
    [5, 7, 25],
  ][ctx.lv];
  const pairs = ODD_PAIRS[Math.min(ctx.lv, 3)];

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
      <div className="text-center mb-2.5">
        <span className="block mb-1"><Glyph name="search" size={30} /></span>
        <span className="text-2xl sm:text-3xl font-extrabold block">{tr('Găsește-l pe cel diferit!')}</span>
        <small className="block text-sm font-body font-bold text-[var(--h-5b6a91)] mt-1">{tr('O literă se ascunde printre altele')}</small>
      </div>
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
            <Emoji code={i === board.oddIdx ? board.pair[1] : board.pair[0]} fillPercent={76} />
          </button>
        ))}
      </div>
    </div>
  );
};

/* -------------------- 5. GREEN (Doar verde!) -------------------- */

export const GreenMode: React.FC<{ ctx: EngineCtx }> = ({ ctx }) => {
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

  const scheduleNextRef = useRef<() => void>(() => {});
  const scheduleNext = useCallback(() => {
    if (timerRef.current) window.clearTimeout(timerRef.current);
    if (ctx.isTimedOver()) return;
    if (ctx.isPaused()) {
      setDot({ on: false, good: false, color: 'transparent' });
      timerRef.current = window.setTimeout(scheduleNextRef.current, 200);
      return;
    }
    const good = Math.random() < pg;
    const color = good ? 'var(--h-26cc6b)' : badColors[rnd(0, badColors.length - 1)];
    setDot({ on: true, good, color });
    const stay = Math.max(tm, t0 - ctx.getScore() * 4);
    timerRef.current = window.setTimeout(() => {
      setDot({ on: false, good: false, color: 'transparent' });
      timerRef.current = window.setTimeout(scheduleNextRef.current, 250);
    }, stay);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ctx, pg, t0, tm]);
  useEffect(() => {
    scheduleNextRef.current = scheduleNext;
  }, [scheduleNext]);

  useEffect(() => {
    // Pornire în lanț asincron (nu corp de efect) — ca la spawn.
    queueMicrotask(() => {
      scheduleNextRef.current();
    });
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

export const CIRCLE_COLORS = ['#ff85b3', '#ffb36b', '#6cd9a0', '#7bb9ff', '#b5a3ff', '#ffd452'];


export const SizeMode: React.FC<{ ctx: EngineCtx }> = ({ ctx }) => {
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

export const SIMILAR_GROUPS = ['OQCG', 'EFLT', 'MNWH', 'PRBD', 'IJLT', 'UVWY'];
export const SIMILAR_GROUPS_RU = ['БВДЗ', 'ПТНМ', 'ИЙЫЦ', 'ШЩЖЧ', 'ЕЁЭА', 'СОГЛ'];
export const ALPHA_RO = 'ABCDEFGHIJLMNOPRSTUVZ';
export const ALPHA_RU = 'АБВГДЕЖЗИЙКЛМНОПРСТУФХЦЧШЩЫЭЮЯ';


export const HuntMode: React.FC<{ ctx: EngineCtx }> = ({ ctx }) => {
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

export const SIMON_COLORS = ['#ff6b6b', '#2ed573', '#54a0ff', '#ffd23f', '#a78bfa', 'var(--h-ff9f43)'];


export const SimonMode: React.FC<{ ctx: EngineCtx }> = ({ ctx }) => {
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
        setStatus(tr('👀 Privește cu atenție…'));
        setProg({ pos: 0, total: seq.length });
        await waitMs(ctx, 520);

        for (const pad of seq) {
          if (!alive) return;
          lightPad(pad, fl);
          await waitMs(ctx, gp);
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
          setStatus(tr('❌ Ups! Altă ordine.'));
          await waitMs(ctx, 450);
          break;
        }
        score = seq.length * 10;
        ctx.setScoreDirect(score, '+10');
        setStatus('✨ Super!');
        await waitMs(ctx, 420);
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

export const SequenceTapMode: React.FC<{ isAbc: boolean; ctx: EngineCtx }> = ({ isAbc, ctx }) => {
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
      const sec = ctx.activeElapsed() / 1000;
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

export const PatternMode: React.FC<{ ctx: EngineCtx }> = ({ ctx }) => {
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

        await waitMs(ctx, t);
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

export const GoneMode: React.FC<{ ctx: EngineCtx }> = ({ ctx }) => {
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

        await waitMs(ctx, t);
        if (!alive) return;

        const opts = (() => {
          // La nivele ușoare distractorii rămân vizibili (eliminare = prietenoasă).
          // La greu/avansat vin din AFARA setului arătat — cere memorie reală.
          const outside = shuf(pool.filter((x) => !a.includes(x)));
          const mix =
            ctx.lv >= 3
              ? outside.slice(0, 3)
              : ctx.lv === 2
                ? [...outside.slice(0, 2), ...shuf(rest).slice(0, 1)]
                : shuf(rest).slice(0, 3);
          return shuf([missing, ...mix]);
        })();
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
        options={question.opts.map((em, i) => (
          <span key={i} className="text-4xl leading-none">
            {em}
          </span>
        ))}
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
