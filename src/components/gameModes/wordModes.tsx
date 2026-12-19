// Moduri de joc de cuvinte (mutate din SinglePlayerGame.tsx).

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { tr, getLang } from '../../lib/i18n';
import { sfx } from '../../lib/sound';
import { PIC, SYL, shuf } from '../../lib/constants';
import { PIC_RU, SYL_RU } from '../../lib/contentRu';
import type { EngineCtx } from './types';
import { Emoji } from '../Glyph';

export const AnagramMode: React.FC<{ ctx: EngineCtx }> = ({ ctx }) => {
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
  const wordStartRef = useRef(ctx.activeElapsed());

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
        const gain = Math.max(5, 15 - Math.floor((ctx.activeElapsed() - wordStartRef.current) / 3000));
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
            wordStartRef.current = ctx.activeElapsed();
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
        {ctx.lv < 3 && <div className="leading-none mb-2.5"><Emoji code={hintEmoji} size={44} /></div>}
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

export const SyllablesMode: React.FC<{ ctx: EngineCtx }> = ({ ctx }) => {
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
  const wordStartRef = useRef(ctx.activeElapsed());

  const current = words[wIdx];
  const PICx = getLang() === 'ru' ? PIC_RU : PIC;
  const hint = ctx.lv < 3 ? PICx.find(([, w]) => w === current.join(''))?.[0] : undefined;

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
        const gain = Math.max(5, 15 - Math.floor((ctx.activeElapsed() - wordStartRef.current) / 3000));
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
            wordStartRef.current = ctx.activeElapsed();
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
          {tr('Cuvânt')} {wIdx + 1} / {words.length} · {tr('Pune silabele în ordine')}
          {ctx.lv === 3 ? ` ${tr('(2 sunt capcane!)')}` : ''}
        </small>
        {hint && <div className="leading-none mb-2"><Emoji code={hint} size={34} /></div>}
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
