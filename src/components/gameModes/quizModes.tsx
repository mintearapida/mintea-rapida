// Moduri de joc tip chestionar (mutate din SinglePlayerGame.tsx).

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { tr, getLang } from '../../lib/i18n';
import { sfx } from '../../lib/sound';
import { Emoji, Glyph } from '../Glyph';
import { WORDS, nums, rnd, shuf, sim } from '../../lib/constants';
import { WORDS_RU } from '../../lib/contentRu';
import { generateQuizQuestion, type QuizQuestion } from '../../lib/quizGenerators';
import type { EngineCtx } from './types';
import { ChoiceView, waitMs } from './shared';

export const TimedQuizMode: React.FC<{ id: string; ctx: EngineCtx }> = ({ id, ctx }) => {
  const [qNum, setQNum] = useState(0);
  const [q, setQ] = useState<QuizQuestion>(() => generateQuizQuestion(id, ctx.lv, 0));

  const handlePick = (ok: boolean) => {
    if (ctx.isTimedOver()) return;
    const nextScore = ok ? ctx.hit(5, 3) : ctx.miss(3, q.item);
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
      missMessage={q.missMessage ?? (<>{tr('Răspunsul corect este:')} <b>{q.options[q.correctIdx]}</b></>)}
      onPick={handlePick}
    />
  );
};

/* -------------------- 2. COUNT (Câte sunt?) -------------------- */

export const CountMode: React.FC<{ ctx: EngineCtx }> = ({ ctx }) => {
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
    // Inițializarea rundei (conține valori aleatoare) rulează într-un
    // callback asincron, nu în corpul efectului — setările ajung în aceeași
    // micro-sarcină, înainte de pictură (identic vizual).
    queueMicrotask(() => {
      if (!alive) return;
      const dur = startRound();
      waitMs(ctx, dur).then(() => {
        if (alive && !ctx.isTimedOver()) setPhase('ask');
      });
    });
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const aliveRef = useRef(true);
  useEffect(() => () => { aliveRef.current = false; }, []);

  const handlePick = (ok: boolean) => {
    if (ctx.isTimedOver()) return;
    if (ok) ctx.hit(5, 3);
    else ctx.miss(3);
    const dur = startRound();
    waitMs(ctx, dur).then(() => {
      if (aliveRef.current && !ctx.isTimedOver()) setPhase('ask');
    });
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
              <Emoji code={em} size={36} />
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
          <span className="block mb-1"><Glyph name="question" size={38} /></span>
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

export const FlashSumMode: React.FC<{ ctx: EngineCtx }> = ({ ctx }) => {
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

        await waitMs(ctx, 280);
        let sum = 0;
        for (let i = 0; i < seq.length; i++) {
          if (!alive) return;
          sfx.tick();
          setDisplay(String(seq[i]));
          setFlashKey((fk) => fk + 1);
          await waitMs(ctx, sp);
          if (!alive) return;
          setDisplay(null);
          await waitMs(ctx, 130);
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
        {info} · {tr('Adună în minte!')}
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

export const FastReadMode: React.FC<{ ctx: EngineCtx }> = ({ ctx }) => {
  const [t0, tm, k] = [
    [1000, 500, 3],
    [700, 200, 2],
    [500, 120, 1],
    // BL-9 (2026-12-21): minim 150 ms la nivelul maxim (90 ms era sub pragul de
    // recunoaștere pentru vârsta țintă); vezi ROADMAP-CONSTATARI.md.
    [350, 150, 1],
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
        await waitMs(ctx, Math.max(tm, t0 - r * 40));
        if (!alive) return;
        setShown('…');
        await waitMs(ctx, 150);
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
        ctx.noteResult(ok, ok ? undefined : w);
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
        missMessage={<>{tr('Răspunsul corect este:')} <b>{question.opts[question.ci]}</b></>}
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
