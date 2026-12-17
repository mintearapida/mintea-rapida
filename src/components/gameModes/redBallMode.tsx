// „Bila Roșie" — joc de atenție: urmărește biluța roșie printre schimbări.
// Inspirat de exercițiul @neobalance_lab: siluetă, biluțe VIZIBILE care se
// schimbă (cu dâră de mișcare), camuflaj de culoare, dezvăluire „Era asta!".
// Joc de atenție pură: nimic nu se ascunde, trebuie doar să nu-ți iei ochii.

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { tr } from '../../lib/i18n';
import { sfx } from '../../lib/sound';
import {
  ROUNDS_PER_LEVEL,
  planRound,
  answerOf,
  traceOf,
  DECOY_COLORS,
  TARGET_COLOR,
  CAMO_COLOR,
  INTRO_MS,
  type RoundPlan,
} from '../../lib/redBall';
import { waitMs } from './shared';
import type { EngineCtx } from './types';

/** Puncte fixe pe siluetă (în % din scenă). */
const ANCHORS: Array<{ x: number; y: number }> = [
  { x: 50, y: 13 }, // cap
  { x: 35, y: 37 }, // umăr stâng
  { x: 65, y: 37 }, // umăr drept
  { x: 50, y: 53 }, // burtă
  { x: 27, y: 57 }, // mână stângă
  { x: 74, y: 57 }, // mână dreaptă
];

/** Ce puncte se folosesc, în funcție de numărul de biluțe. */
const ANCHOR_SETS: number[][] = [
  [0, 4, 5], // 3 bile: cap + mâini
  [0, 1, 2, 3], // 4 bile: cap, umeri, burtă
  [0, 1, 2, 4, 5], // 5 bile: cap, umeri, mâini
];

type Phase = 'intro' | 'shuffle' | 'guess' | 'reveal';

export const RedBallMode: React.FC<{ ctx: EngineCtx }> = ({ ctx }) => {
  const [phase, setPhase] = useState<Phase>('intro');
  const [status, setStatus] = useState(tr('👀 Privește cu atenție…'));
  const [camo, setCamo] = useState(false);
  const [moving, setMoving] = useState(false);
  /** `posOf[ball]` = poziția pe care se află bila respectivă. */
  const [posOf, setPosOf] = useState<number[]>([0, 1, 2]);
  const [plan, setPlan] = useState<RoundPlan | null>(null);
  const [revealPick, setRevealPick] = useState<number | null>(null);

  const resolverRef = useRef<((ok: boolean) => void) | null>(null);
  const blurTimerRef = useRef<number | null>(null);

  const anchorPoints = (plan ? ANCHOR_SETS[plan.balls - 3] : ANCHOR_SETS[0]).map((i) => ANCHORS[i]);
  const ballSize = plan ? [46, 46, 42, 38][plan.balls - 3] : 46;

  /** Aplică o stare nouă a biluțelor cu dâră de mișcare. */
  const moveBalls = useCallback((next: number[], ms: number) => {
    setPosOf(next);
    setMoving(true);
    if (blurTimerRef.current) window.clearTimeout(blurTimerRef.current);
    blurTimerRef.current = window.setTimeout(() => setMoving(false), Math.min(380, Math.round(ms * 0.55)));
  }, []);

  useEffect(() => {
    let alive = true;
    let score = 0;
    let streak = 0;

    const run = async () => {
      for (let r = 0; r < ROUNDS_PER_LEVEL; r++) {
        if (!alive) return;
        const p = planRound(ctx.lv, Math.random, r);
        const answer = answerOf(p);
        const trace = traceOf(p);
        setPlan(p);
        setPosOf(trace[0]);
        setRevealPick(null);
        ctx.setProgress(
          (r / ROUNDS_PER_LEVEL) * 100,
          tr('Runda {a} / {b}').replace('{a}', String(r + 1)).replace('{b}', String(ROUNDS_PER_LEVEL)),
        );

        // 1) Intro: culorile și inelul auriu — ține minte roșia!
        setPhase('intro');
        setCamo(false);
        setMoving(false);
        setStatus(tr('Urmărește biluța roșie!'));
        await waitMs(ctx, INTRO_MS[Math.max(0, Math.min(3, ctx.lv))]);
        if (!alive) return;

        // 2) Schimbări: camuflaj total — biluțele rămân vizibile, doar
        //    urmărirea atentă cu ochii te salvează.
        setPhase('shuffle');
        setCamo(true);
        setStatus(tr('🎨 Culorile se ascund — rămâi cu ochii pe mișcare!'));
        for (let i = 0; i < p.steps.length; i++) {
          if (!alive) return;
          sfx.tick();
          moveBalls(trace[i + 1], p.speed);
          await waitMs(ctx, p.speed);
        }
        if (!alive) return;

        // 3) Ghicirea: atinge bila crezută roșie.
        setPhase('guess');
        setStatus(tr('Unde e biluța roșie?'));
        const ok = await new Promise<boolean>((res) => {
          resolverRef.current = res;
        });
        if (!alive) return;

        // 4) Reveal: „Era asta!" — exact ca în video.
        setPhase('reveal');
        setStatus(ok ? tr('Bravo! Ai găsit-o!') : tr('Ups! Roșia era aici.'));
        ctx.noteResult(ok);
        if (ok) {
          streak += 1;
          const bonus = 5 + Math.round((1200 - p.speed) / 120);
          score += 10 + bonus;
          if (streak >= 2) sfx.streak();
          else sfx.ok();
          ctx.setScoreDirect(score, `+${10 + bonus}`);
        } else {
          streak = 0;
          sfx.bad();
          score = Math.max(0, score - 4);
          ctx.setScoreDirect(score);
        }
        await waitMs(ctx, 1500);
      }
      if (alive) ctx.finish(score);
    };

    run();
    return () => {
      alive = false;
      resolverRef.current = null;
      if (blurTimerRef.current) window.clearTimeout(blurTimerRef.current);
    };
  }, [ctx, moveBalls]);

  const pick = useCallback(
    (pos: number) => {
      if (phase !== 'guess' || !plan) return;
      setRevealPick(pos);
      const ok = pos === answerOf(plan);
      const resolve = resolverRef.current;
      resolverRef.current = null;
      if (resolve) resolve(ok);
    },
    [phase, plan],
  );

  // Tastatură: tastele 1–5 aleg poziția.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const n = Number(e.key);
      if (n >= 1 && n <= 5) pick(n - 1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [pick]);

  return (
    <div>
      {/* Scena de noapte cu silueta neon */}
      <div
        className="relative w-full h-[360px] rounded-3xl overflow-hidden border-[3px] border-[var(--h-8577d0)]/40"
        style={{ background: 'radial-gradient(120% 90% at 50% 0%, #2a3568 0%, #1b2447 55%, #141c3a 100%)' }}
      >
        {/* stele discrete */}
        {[{ l: 12, t: 10 }, { l: 82, t: 14 }, { l: 70, t: 6 }, { l: 24, t: 22 }, { l: 90, t: 38 }, { l: 8, t: 40 }].map((s, i) => (
          <span
            key={i}
            className="absolute w-1 h-1 rounded-full bg-white/70"
            style={{ left: `${s.l}%`, top: `${s.t}%` }}
          />
        ))}

        {/* silueta */}
        <svg viewBox="0 0 100 100" className="absolute inset-0 w-full h-full" aria-hidden="true">
          <defs>
            <linearGradient id="rbNeon" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#8b5cf6" />
              <stop offset="55%" stopColor="#6d7df2" />
              <stop offset="100%" stopColor="#4f96da" />
            </linearGradient>
            <filter id="rbGlow" x="-40%" y="-40%" width="180%" height="180%">
              <feGaussianBlur stdDeviation="1.6" result="b" />
              <feMerge>
                <feMergeNode in="b" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>
          <g
            stroke="url(#rbNeon)"
            strokeWidth="1.6"
            fill="rgba(139, 92, 246, 0.07)"
            filter="url(#rbGlow)"
            strokeLinecap="round"
          >
            <circle cx="50" cy="14" r="8" />
            <path d="M42 23 L58 23 Q64 23 64 30 L64 52 Q64 56 60 56 L40 56 Q36 56 36 52 L36 30 Q36 23 42 23 Z" />
            <path d="M36 30 L28 40 Q25 43 26 47 L28 55" fill="none" />
            <path d="M64 30 L72 40 Q75 43 74 47 L72 55" fill="none" />
            <path d="M43 56 L41 88" fill="none" />
            <path d="M57 56 L59 88" fill="none" />
          </g>
        </svg>

        {/* biluțele */}
        {plan &&
          Array.from({ length: plan.balls }, (_, ball) => {
            const pos = posOf[ball] ?? ball;
            const a = anchorPoints[pos] ?? anchorPoints[0];
            const isTarget = ball === plan.target;
            const revealed = phase === 'reveal';
            const decoys = DECOY_COLORS[Math.max(0, Math.min(3, ctx.lv))];
            const shown =
              camo && !(revealed && isTarget)
                ? CAMO_COLOR
                : isTarget
                ? TARGET_COLOR
                : decoys[ball % decoys.length];
            const dimmed = revealed && !isTarget;
            const pickedWrong = revealed && !isTarget && revealPick === pos;
            return (
              <button
                key={ball}
                type="button"
                onClick={() => pick(pos)}
                aria-label={tr('Biluță')}
                disabled={phase !== 'guess'}
                className={`absolute rounded-full border-[3px] border-white/80 transition-all ease-in-out ${
                  phase === 'guess' ? 'cursor-pointer active:scale-90' : 'cursor-default'
                }`}
                style={{
                  left: `${a.x}%`,
                  top: `${a.y}%`,
                  width: ballSize,
                  height: ballSize,
                  transform: 'translate(-50%, -50%)',
                  transitionDuration: `${Math.min(450, Math.round((plan?.speed ?? 500) * 0.55))}ms`,
                  background: `radial-gradient(circle at 32% 28%, rgba(255,255,255,0.85), ${shown} 42%, ${shown} 70%, rgba(0,0,0,0.25))`,
                  boxShadow: `0 6px 14px rgba(0,0,0,0.35), 0 0 22px ${shown}66`,
                  opacity: dimmed ? 0.35 : 1,
                  filter: moving ? 'blur(2.5px)' : 'blur(0px)',
                }}
              >
                {/* inel puls doar pe roșie la intro */}
                {isTarget && phase === 'intro' && (
                  <span className="absolute inset-[-7px] rounded-full border-[3px] border-[#ffd23f] animate-pulse" />
                )}
                {/* steag reveal */}
                {revealed && isTarget && (
                  <span className="absolute -top-7 left-1/2 -translate-x-1/2 whitespace-nowrap bg-[var(--h-26cc6b)] text-white text-[11px] font-extrabold px-2 py-[3px] rounded-full shadow">
                    {tr('Era asta!')}
                  </span>
                )}
                {/* alegerea greșită */}
                {pickedWrong && (
                  <span className="absolute -top-7 left-1/2 -translate-x-1/2 whitespace-nowrap bg-[var(--h-ff5d6c)] text-white text-[11px] font-extrabold px-2 py-[3px] rounded-full shadow">
                    ✗
                  </span>
                )}
              </button>
            );
          })}

        {/* numerotarea pozițiilor (ca în video: 1, 2, 3) */}
        {plan &&
          anchorPoints.map((a, i) => (
            <span
              key={i}
              className="absolute text-white/80 font-extrabold text-sm"
              style={{ left: `${a.x}%`, top: `${a.y + 8.5}%`, transform: 'translate(-50%, -50%)' }}
            >
              {i + 1}
            </span>
          ))}
      </div>

      {/* mesaj de fază */}
      <p className="text-center font-bold text-base text-[var(--h-253358)] mt-3">{status}</p>
      <p className="text-center font-body text-xs text-[var(--h-5b6a91)]">
        {phase === 'guess' ? tr('Atinge biluța (sau tasta 1–5).') : ''}
      </p>
    </div>
  );
};
