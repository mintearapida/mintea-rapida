// Moduri de joc de memorie (mutate din SinglePlayerGame.tsx).

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { tr, getLang } from '../../lib/i18n';
import { sfx } from '../../lib/sound';
import { WORDS, rnd, shuf, sl } from '../../lib/constants';
import { WORDS_RU } from '../../lib/contentRu';
import type { EngineCtx } from './types';
import { ChoiceView, waitMs } from './shared';
import { Emoji } from '../Glyph';

export const NBackMode: React.FC<{ ctx: EngineCtx }> = ({ ctx }) => {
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

export const PairsMode: React.FC<{ ctx: EngineCtx }> = ({ ctx }) => {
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
  const wordStartRef = useRef(ctx.activeElapsed());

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
          const sec = Math.floor((ctx.activeElapsed() - wordStartRef.current) / 1000);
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
                isDone
                  ? 'is-done anim-match-pop'
                  : isUp
                    ? `is-up${flipped.length === 2 ? ' anim-try-again' : ''}`
                    : 'bg-gradient-to-b from-card to-[var(--h-fff5e4)]'
              }`}
              aria-label={isUp || isDone ? em : tr('Carte ascunsă')}
            >
              {isUp || isDone ? (
                <Emoji code={em} fillPercent={76} />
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

export const DigitsMode: React.FC<{ reverse: boolean; ctx: EngineCtx }> = ({ reverse, ctx }) => {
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
        await waitMs(ctx, 300);
        for (const d of seq) {
          if (!alive) return;
          sfx.tick();
          setCurDigit(String(d));
          setDigitKey((k) => k + 1);
          await waitMs(ctx, sp);
          if (!alive) return;
          setCurDigit(null);
          await waitMs(ctx, 200);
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
          await waitMs(ctx, 420);
          L++;
        } else {
          setFeedback('bad');
          sfx.bad();
          await waitMs(ctx, 500);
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
          {tr('Memorează')} {len} cifre {reverse ? ` ${tr('(apoi pe dos!)')}` : ''}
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

export const RecallMode: React.FC<{ ctx: EngineCtx }> = ({ ctx }) => {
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

        await waitMs(ctx, t0 + K * 300);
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
        {rLabel} · {tr('Memorează lista! 📋')}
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

export const WhereMode: React.FC<{ ctx: EngineCtx }> = ({ ctx }) => {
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

        await waitMs(ctx, t);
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
          {show ? tr('Runda {n}/8 · Ține minte unde sunt! 👀').replace('{n}', String(rNum)) : tr('Unde era {e}?').replace('{e}', emojis[targetIdx])}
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
              <Emoji code={String(content)} size={30} />
            </button>
          );
        })}
      </div>
    </div>
  );
};

/* -------------------- 19. PAT (Modelul) -------------------- */
