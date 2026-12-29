// Vizual comun de alegeri (mutat din SinglePlayerGame.tsx).

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { sl } from '../../lib/constants';
import { tr } from '../../lib/i18n';
import { Glyph } from '../Glyph';
import type { EngineCtx } from './types';

/**
 * Așteaptă `ms` de joc efectiv — se oprește la pauză și continuă după.
 * Înlocuiește sl() în motoarele care NU trebuie să ruleze prin pauză
 * (afișaje, secvențe, ceasuri de scor).
 */
export const waitMs = async (ctx: EngineCtx, ms: number): Promise<void> => {
  let left = ms;
  while (left > 0) {
    await sl(Math.min(80, left));
    if (!ctx.isPaused()) left -= 80;
    if (ctx.isTimedOver()) return;
  }
};

export const ChoiceView: React.FC<{
  prompt: React.ReactNode;
  options: React.ReactNode[];
  correctIdx: number;
  cols?: 2 | 3;
  compactCard?: boolean;
  /** Feedback corectiv (textual) afișat după o alegere greșită — Learning Design P1/P5. */
  missMessage?: React.ReactNode;
  onPick: (ok: boolean) => void;
}> = ({ prompt, options, correctIdx, cols = 2, compactCard = false, missMessage, onPick }) => {
  const [picked, setPicked] = useState<number | null>(null);
  // P56: un singur anunț, după alegere (cititorul nu primește răspunsul înainte).
  const [announce, setAnnounce] = useState('');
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
      setAnnounce(ok ? tr('Corect') : `${tr('Greșit')}. ${tr('Răspunsul corect era')}: ${options[correctIdx]}`);
      // P1: după o greșeală, corecția rămâne suficient de mult pe ecran
      // (efectul informației tranzitorii — Cognitive Load Theory).
      timerRef.current = window.setTimeout(() => onPick(ok), ok ? 240 : missMessage ? 1500 : 580);
    },
    [correctIdx, onPick, picked, missMessage, options]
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

      <p role="status" aria-live="polite" aria-atomic="true" className="sr-only">
        {announce}
      </p>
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
              <span className="flex items-center justify-center gap-2">
                {isOk && <Glyph name="check" size={22} />}
                {isBad && <Glyph name="multiply" size={22} />}
                {opt}
              </span>
            </button>
          );
        })}
      </div>

      {picked !== null && picked !== correctIdx && missMessage && (
        <p className="mt-3 inline-flex items-start gap-2 bg-[var(--h-f2f9ff)] border-2 border-[var(--h-cfe8f8)] rounded-2xl px-4 py-2.5 text-sm font-bold text-[var(--h-3c4c73)] anim-fade-up">
          <Glyph name="check" size={18} />
          <span>{missMessage}</span>
        </p>
      )}
    </div>
  );
};

/* -------------------- 1. TIMED QUIZ (19 GAMES) -------------------- */
