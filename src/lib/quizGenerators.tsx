import React from 'react';
import { PIC, WORDS, nums, rnd, shuf, sim } from './constants';
import { AnalogClock, DieFace } from '../components/Mascot';

export interface QuizQuestion {
  prompt: React.ReactNode;
  options: React.ReactNode[];
  correctIdx: number;
  cols?: 2 | 3;
  compactCard?: boolean;
}

export const TIMED_QUIZ_IDS = new Set([
  'calc',
  'cmp',
  'blank',
  'color',
  'est',
  'pic',
  'lcount',
  'back',
  'clock',
  'seq',
  'even',
  'tbl',
  'tf',
  'mx',
  'miss',
  'typo',
  'vow',
  'dice',
  'logic',
]);

function filterWords(lv: number): string[] {
  const pool = WORDS.filter((w) => [w.length <= 6, true, w.length >= 7, w.length >= 8][lv]);
  return pool.length ? pool : WORDS;
}

export function generateQuizQuestion(id: string, lv: number, score: number): QuizQuestion {
  switch (id) {
    case 'calc': {
      const cap = [20, 60, 99, 150][lv];
      const b0 = [6, 10, 20, 30][lv];
      const mm = lv > 2 ? 12 : 9;
      const m = Math.min(cap, b0 + Math.floor(score * 0.4));
      let a = rnd(2, m);
      let b = rnd(2, m);
      const o = rnd(0, lv > 1 || (lv === 1 && score > 30) ? 2 : 1);
      let c = 0;
      let q = '';
      if (lv === 3 && rnd(0, 2) === 0) {
        const d = rnd(2, a + b - 1);
        c = a + b - d;
        q = `${a} + ${b} − ${d}`;
      } else if (o === 0) {
        c = a + b;
        q = `${a} + ${b}`;
      } else if (o === 1) {
        if (b > a) [a, b] = [b, a];
        c = a - b;
        q = `${a} − ${b}`;
      } else {
        a = rnd(2, mm);
        b = rnd(2, mm);
        c = a * b;
        q = `${a} × ${b}`;
      }
      const [opts, ci] = nums(c);
      return {
        prompt: <span className="text-4xl sm:text-5xl font-extrabold tracking-tight">{q} = ?</span>,
        options: opts,
        correctIdx: ci,
      };
    }

    case 'cmp': {
      const [b0, cap, gap] = [
        [5, 15, 99],
        [8, 30, 99],
        [15, 60, 6],
        [25, 99, 3],
      ][lv];
      const ex = (): [string, number] => {
        const m = Math.min(cap, b0 + Math.floor(score * 0.3));
        let a = rnd(2, m);
        let b = rnd(2, m);
        const o = rnd(0, lv ? 2 : 1);
        if (lv === 3 && rnd(0, 1)) {
          a = rnd(2, 9);
          b = rnd(2, 9);
          const c = rnd(2, 20);
          return [`${a} × ${b} + ${c}`, a * b + c];
        }
        if (o === 0) return [`${a} + ${b}`, a + b];
        if (o === 1) {
          if (b > a) [a, b] = [b, a];
          return [`${a} − ${b}`, a - b];
        }
        a = rnd(2, lv > 1 ? 12 : 9);
        b = rnd(2, lv > 1 ? 12 : 9);
        return [`${a} × ${b}`, a * b];
      };
      const x = ex();
      let y = ex();
      let t = 0;
      while ((y[1] === x[1] || Math.abs(y[1] - x[1]) > gap) && t++ < 35) {
        y = ex();
      }
      if (y[1] === x[1]) y = [`${y[1] + 1}`, y[1] + 1];
      return {
        prompt: (
          <div>
            <span className="text-3xl block mb-1">⚖️</span>
            <span className="text-2xl sm:text-3xl font-extrabold">Care rezultat e mai mare?</span>
          </div>
        ),
        options: [x[0], y[0]],
        correctIdx: x[1] > y[1] ? 0 : 1,
      };
    }

    case 'blank': {
      const cap = [15, 40, 60, 99][lv];
      const b0 = [5, 10, 15, 20][lv];
      const m = Math.min(cap, b0 + Math.floor(score * 0.4));
      const a = rnd(2, m);
      const b = rnd(2, m);
      const t = rnd(0, lv > 2 ? 3 : lv > 1 ? 2 : 1);
      let left = '';
      let right = '';
      let c = b;
      if (t === 0) {
        left = `${a} + `;
        right = ` = ${a + b}`;
      } else if (t === 1) {
        left = `${a + b} − `;
        right = ` = ${a}`;
      } else {
        const x = rnd(2, lv > 2 ? 12 : 9);
        const y = rnd(2, lv > 2 ? 12 : 9);
        left = t === 2 ? `${x} × ` : `${x * y} ÷ `;
        right = t === 2 ? ` = ${x * y}` : ` = ${x}`;
        c = y;
      }
      const [opts, ci] = nums(c);
      return {
        prompt: (
          <span className="text-3xl sm:text-5xl font-extrabold inline-flex items-center flex-wrap justify-center gap-1.5">
            <span>{left}</span>
            <span className="inline-flex items-center justify-center px-3 py-0.5 rounded-2xl bg-[#ffe470] border-2 border-[#dfb930] text-[#253358]">
              ?
            </span>
            <span>{right}</span>
          </span>
        ),
        options: opts,
        correctIdx: ci,
      };
    }

    case 'color': {
      const palette: Array<[string, string]> = [
        ['roșu', '#e5484d'],
        ['albastru', '#2b7bf6'],
        ['verde', '#18a369'],
        ['galben', '#d69d00'],
        ['portocaliu', '#ff7a00'],
        ['mov', '#8b5cf6'],
      ].slice(0, [3, 4, 5, 6][lv]) as Array<[string, string]>;
      const wordIdx = rnd(0, palette.length - 1);
      const inkIdx = rnd(0, palette.length - 1);
      return {
        prompt: (
          <div>
            <small className="block text-sm font-body font-bold text-[#5b6a91] mb-1">
              Care e <u>culoarea literelor</u>?
            </small>
            <span
              className="text-4xl sm:text-5xl font-extrabold tracking-wide uppercase"
              style={{ color: palette[inkIdx][1] }}
            >
              {palette[wordIdx][0]}
            </span>
          </div>
        ),
        options: palette.map((x) => x[0]),
        correctIdx: inkIdx,
      };
    }

    case 'est': {
      const u = [10, 10, 100, 100][lv];
      const m = [30, 99, 999, 999][lv];
      const isSub = lv === 3 && rnd(0, 1) === 1;
      let a = 11;
      let b = 11;
      let exact = 22;
      let guard = 0;
      do {
        a = rnd(11, m);
        b = rnd(11, m);
        exact = isSub ? Math.abs(a - b) : a + b;
      } while (exact % u === u / 2 && guard++ < 40);
      const c = Math.round(exact / u) * u;
      const s = new Set<number>([c]);
      let g2 = 0;
      while (s.size < 4 && g2++ < 60) {
        const d = c + u * rnd(-3, 3);
        if (d >= 0) s.add(d);
      }
      let extra = u;
      while (s.size < 4) {
        s.add(c + extra);
        extra += u;
      }
      const opts = shuf([...s]);
      return {
        prompt: (
          <div>
            <small className="block text-sm font-body font-bold text-[#5b6a91] mb-1">
              Cam cât e (rotunjit la {u === 10 ? 'zeci' : 'sute'})?
            </small>
            <span className="text-4xl sm:text-5xl font-extrabold">
              {isSub ? `${Math.max(a, b)} − ${Math.min(a, b)}` : `${a} + ${b}`}
            </span>
          </div>
        ),
        options: opts,
        correctIdx: opts.indexOf(c),
      };
    }

    case 'pic': {
      const p = PIC[rnd(0, PIC.length - 1)];
      const s = new Set<string>([p[1]]);
      let guard = 0;
      while (s.size < 4 && guard++ < 60) {
        s.add(lv ? sim(p[1], lv === 1 ? 2 : 1) : PIC[rnd(0, PIC.length - 1)][1]);
      }
      let fallback = 0;
      while (s.size < 4) s.add(PIC[fallback++ % PIC.length][1]);
      const opts = shuf([...s]);
      return {
        prompt: (
          <div>
            <small className="block text-sm font-body font-bold text-[#5b6a91] mb-1">
              Ce este în imagine?
            </small>
            <span className="text-7xl leading-none block py-1">{p[0]}</span>
          </div>
        ),
        options: opts,
        correctIdx: opts.indexOf(p[1]),
      };
    }

    case 'lcount': {
      const pool = filterWords(lv);
      const w = pool[rnd(0, pool.length - 1)];
      const V = 'aeiouăîâ';
      const chars = [...w];
      let sub = '';
      let c = 0;
      if (lv < 2) {
        const letter = chars[rnd(0, chars.length - 1)];
        c = chars.filter((x) => x === letter).length;
        sub = `Câte litere „${letter.toUpperCase()}” sunt în:`;
      } else {
        const isV = lv === 2;
        c = chars.filter((x) => V.includes(x) === isV).length;
        sub = `Câte ${isV ? 'vocale' : 'consoane'} are cuvântul:`;
      }
      const [opts, ci] = nums(c);
      return {
        prompt: (
          <div>
            <small className="block text-sm font-body font-bold text-[#5b6a91] mb-1.5">{sub}</small>
            <span className="text-3xl sm:text-4xl font-extrabold tracking-widest uppercase">
              {w}
            </span>
          </div>
        ),
        options: opts,
        correctIdx: ci,
      };
    }

    case 'back': {
      const pool = filterWords(lv);
      const w = pool[rnd(0, pool.length - 1)];
      const s = new Set<string>([w]);
      let guard = 0;
      while (s.size < 4 && guard++ < 60) {
        s.add(sim(w, [3, 2, 1, 1][lv]));
      }
      const opts = shuf([...s]);
      return {
        prompt: (
          <div>
            <small className="block text-sm font-body font-bold text-[#5b6a91] mb-1.5">
              Citește de la coadă la cap:
            </small>
            <span className="text-3xl sm:text-4xl font-extrabold tracking-widest uppercase text-[#e23b48]">
              {[...w].reverse().join('')}
            </span>
          </div>
        ),
        options: opts,
        correctIdx: opts.indexOf(w),
      };
    }

    case 'clock': {
      const isNight = lv > 1 && rnd(0, 1) === 1;
      const h = rnd(1, 12);
      const minsPool = [
        [0],
        [0, 30],
        [0, 15, 30, 45],
        Array.from({ length: 12 }, (_, x) => x * 5),
      ][lv];
      const mm = minsPool[rnd(0, minsPool.length - 1)];
      const fmt = (a: number, b: number, night: boolean) =>
        night
          ? `${String(a === 12 ? 0 : a + 12).padStart(2, '0')}:${String(b).padStart(2, '0')}`
          : `${a}:${String(b).padStart(2, '0')}`;
      const correct = fmt(h, mm, isNight);
      const s = new Set<string>([correct]);
      let guard = 0;
      while (s.size < 4 && guard++ < 80) {
        const d = rnd(0, 3);
        if (d === 0) s.add(fmt((h % 12) + 1, mm, isNight));
        else if (d === 1) s.add(fmt(h, minsPool[rnd(0, minsPool.length - 1)], isNight));
        else if (d === 2 || lv < 2) s.add(fmt(rnd(1, 12), mm, isNight));
        else s.add(fmt(h, mm, !isNight));
      }
      const opts = shuf([...s]);
      return {
        compactCard: true,
        prompt: (
          <div className="flex flex-col items-center">
            <div className="flex items-center justify-center gap-3">
              <AnalogClock hour={h} minute={mm} />
              {lv > 1 && (
                <div className="flex flex-col items-center bg-[#f2f9ff] rounded-2xl px-3 py-2 border-2 border-[#cfe8f8]">
                  <span className="text-4xl leading-none">{isNight ? '🌙' : '☀️'}</span>
                  <span className="text-xs font-extrabold text-[#5b6a91] mt-1">
                    {isNight ? 'seara/noaptea' : 'ziua'}
                  </span>
                </div>
              )}
            </div>
            {lv > 1 && (
              <small className="block text-[11px] font-body text-[#5b6a91] mt-1.5">
                ☀️ = până la 12 · 🌙 = de la 12 la 00
              </small>
            )}
            <small className="block text-sm font-body font-bold text-[#253358] mt-1">
              Cât arată ceasul?
            </small>
          </div>
        ),
        options: opts,
        correctIdx: opts.indexOf(correct),
      };
    }

    case 'seq': {
      const a = rnd(1, [9, 15, 25, 40][lv]);
      const d = rnd(2, [3, 5, 9, 12][lv]);
      let seq: number[];
      let c: number;
      if (lv > 1 && rnd(0, 2) === 0) {
        const r = rnd(2, lv > 2 ? 4 : 3);
        const b = rnd(1, 5);
        seq = [b, b * r, b * r * r, b * r ** 3];
        c = b * r ** 4;
      } else {
        seq = [a, a + d, a + 2 * d, a + 3 * d];
        c = a + 4 * d;
      }
      const [opts, ci] = nums(c);
      return {
        prompt: (
          <div>
            <small className="block text-sm font-body font-bold text-[#5b6a91] mb-2">
              Care număr urmează?
            </small>
            <div className="flex items-center justify-center flex-wrap gap-2">
              {seq.map((n, idx) => (
                <span
                  key={idx}
                  className="px-3 py-1 rounded-2xl bg-[#fff4d6] border-2 border-[#bfe2f5] text-2xl sm:text-3xl font-extrabold"
                >
                  {n}
                </span>
              ))}
              <span className="px-3.5 py-1 rounded-2xl bg-[#e23b48] text-white text-2xl sm:text-3xl font-extrabold">
                ?
              </span>
            </div>
          </div>
        ),
        options: opts,
        correctIdx: ci,
      };
    }

    case 'even': {
      const k = lv > 1 ? [2, 3, 5][rnd(0, 2)] : 2;
      let n = rnd(2, [20, 99, 300, 999][lv]);
      if (k > 2 && rnd(0, 1)) n = Math.max(k, n - (n % k));
      return {
        prompt: (
          <div>
            <span className="text-5xl sm:text-6xl font-extrabold block mb-1">{n}</span>
            <small className="block text-base font-body font-bold text-[#5b6a91]">
              {k === 2 ? 'Par sau impar?' : `Se împarte exact la ${k}?`}
            </small>
          </div>
        ),
        options: k === 2 ? ['Par', 'Impar'] : ['Da', 'Nu'],
        correctIdx: n % k === 0 ? 0 : 1,
      };
    }

    case 'tbl': {
      const m = [5, 9, 12, 12][lv];
      const a = rnd(2, m);
      const b = rnd(2, m);
      const isDiv = lv === 3 && rnd(0, 1) === 1;
      const [opts, ci] = nums(isDiv ? b : a * b);
      return {
        prompt: (
          <span className="text-4xl sm:text-5xl font-extrabold">
            {isDiv ? `${a * b} ÷ ${a} = ?` : `${a} × ${b} = ?`}
          </span>
        ),
        options: opts,
        correctIdx: ci,
      };
    }

    case 'tf': {
      const isMul = lv > 1 && rnd(0, 1) === 1;
      const m = [10, 30, 60, 99][lv];
      const a = isMul ? rnd(2, 12) : rnd(2, m);
      const b = isMul ? rnd(2, 12) : rnd(2, m);
      const exact = isMul ? a * b : a + b;
      const ok = rnd(0, 1) === 1;
      const shown = ok ? exact : Math.max(0, exact + [1, -1, 2, -2, 10][rnd(0, 4)]);
      const actualOk = shown === exact;
      return {
        prompt: (
          <div>
            <small className="block text-sm font-body font-bold text-[#5b6a91] mb-1">
              Este calculul corect?
            </small>
            <span className="text-4xl sm:text-5xl font-extrabold">
              {a} {isMul ? '×' : '+'} {b} = {shown}
            </span>
          </div>
        ),
        options: ['✅ Adevărat', '❌ Fals'],
        correctIdx: actualOk ? 0 : 1,
      };
    }

    case 'mx': {
      const n = [4, 4, 6, 6][lv];
      const mm = [20, 99, 999, 999][lv];
      const s = new Set<number>();
      while (s.size < n) s.add(rnd(1, mm));
      const arr = [...s];
      const findMin = lv === 3 && rnd(0, 1) === 1;
      const target = findMin ? Math.min(...arr) : Math.max(...arr);
      return {
        prompt: (
          <div>
            <span className="text-3xl block mb-1">{findMin ? '⬇️' : '🏔️'}</span>
            <span className="text-2xl sm:text-3xl font-extrabold">
              {findMin ? 'Care e cel mai MIC?' : 'Care e cel mai MARE?'}
            </span>
          </div>
        ),
        options: arr,
        correctIdx: arr.indexOf(target),
        cols: n === 6 ? 3 : 2,
      };
    }

    case 'miss': {
      const pool = filterWords(lv);
      const w = pool[rnd(0, pool.length - 1)];
      const chars = [...w];
      const idx = rnd(1, chars.length - 2);
      const c = chars[idx];
      const al = [...'aeioulnrstmcdpbfgvzăîșțâ'];
      const L = new Set<string>([c]);
      const targetCount = lv > 1 ? 6 : 4;
      let guard = 0;
      while (L.size < targetCount && guard++ < 60) {
        L.add(al[rnd(0, al.length - 1)]);
      }
      const opts = shuf([...L]);
      return {
        prompt: (
          <div>
            <small className="block text-sm font-body font-bold text-[#5b6a91] mb-1.5">
              Completează litera lipsă:
            </small>
            <span className="text-4xl font-extrabold tracking-widest uppercase inline-flex items-center justify-center flex-wrap">
              <span>{chars.slice(0, idx).join('')}</span>
              <span className="mx-1 px-2.5 rounded-xl bg-[#ffe470] border-2 border-[#dfb930] text-[#e23b48]">
                _
              </span>
              <span>{chars.slice(idx + 1).join('')}</span>
            </span>
          </div>
        ),
        options: opts.map((x) => x.toUpperCase()),
        correctIdx: opts.indexOf(c),
        cols: targetCount === 6 ? 3 : 2,
      };
    }

    case 'typo': {
      const pool = filterWords(lv);
      const w = pool[rnd(0, pool.length - 1)];
      let wrong: string;
      if (lv === 3 && [...w].length >= 4) {
        const a = [...w];
        const i = rnd(1, a.length - 3);
        [a[i], a[i + 1]] = [a[i + 1], a[i]];
        wrong = a.join('');
        if (wrong === w) wrong = sim(w, 1);
      } else {
        wrong = sim(w, [3, 2, 1][Math.min(lv, 2)]);
      }
      const flip = rnd(0, 1);
      return {
        prompt: (
          <div>
            <span className="text-3xl block mb-1">📝</span>
            <span className="text-2xl sm:text-3xl font-extrabold">Care cuvânt e scris corect?</span>
          </div>
        ),
        options: flip ? [wrong, w] : [w, wrong],
        correctIdx: flip,
      };
    }

    case 'vow': {
      const V = 'aeiou' + (lv > 1 ? 'ăîâ' : '');
      const C = 'bcdfglmnprstvz' + (lv > 1 ? 'șț' : '');
      if (lv === 3) {
        const vArr = [...V];
        const cArr = [...C];
        const letters = Array.from({ length: 6 }, () =>
          rnd(0, 1) ? vArr[rnd(0, vArr.length - 1)] : cArr[rnd(0, cArr.length - 1)]
        );
        const count = letters.filter((x) => V.includes(x)).length;
        const [opts, ci] = nums(count);
        return {
          prompt: (
            <div>
              <small className="block text-sm font-body font-bold text-[#5b6a91] mb-2">
                Câte vocale sunt?
              </small>
              <div className="flex items-center justify-center gap-1.5 flex-wrap">
                {letters.map((ch, idx) => (
                  <span
                    key={idx}
                    className="w-10 h-11 rounded-xl bg-[#fff4d6] border-2 border-[#bfe2f5] inline-flex items-center justify-center text-2xl font-extrabold uppercase"
                  >
                    {ch}
                  </span>
                ))}
              </div>
            </div>
          ),
          options: opts,
          correctIdx: ci,
        };
      }
      const isVowel = rnd(0, 1) === 1;
      const pool = [...(isVowel ? V : C)];
      const ch = pool[rnd(0, pool.length - 1)];
      return {
        prompt: (
          <div>
            <small className="block text-sm font-body font-bold text-[#5b6a91] mb-1">
              Vocală sau consoană?
            </small>
            <span className="text-6xl font-extrabold uppercase text-[#253358]">{ch}</span>
          </div>
        ),
        options: ['Vocală', 'Consoană'],
        correctIdx: isVowel ? 0 : 1,
      };
    }

    case 'dice': {
      const n = [2, 3, 4, 5][lv];
      const vals = Array.from({ length: n }, () => rnd(1, 6));
      const total = vals.reduce((a, b) => a + b, 0);
      const [opts, ci] = nums(total);
      return {
        prompt: (
          <div>
            <div className="flex items-center justify-center flex-wrap gap-2.5 mb-3">
              {vals.map((v, i) => (
                <DieFace key={i} value={v} />
              ))}
            </div>
            <small className="block text-sm font-body font-bold text-[#5b6a91]">
              Câte puncte sunt în total?
            </small>
          </div>
        ),
        options: opts,
        correctIdx: ci,
      };
    }

    case 'logic':
    default: {
      const cats: Record<string, string[]> = {
        a: ['🐶', '🐱', '🐭', '🐰', '🦊', '🐻', '🐼', '🦁'],
        f: ['🍎', '🍌', '🍇', '🍓', '🍒', '🍑', '🍍', '🍉'],
        v: ['🚗', '🚌', '🚲', '✈️', '🚂', '🚢', '🚁', '🛴'],
        s: ['🐟', '🐙', '🦀', '🐬', '🐳', '🦈'],
        g: ['🥕', '🌽', '🥦', '🥒', '🧅', '🥔'],
        b: ['⚽', '🏀', '🎾', '🏐', '🏈', '🎱'],
        w: ['⛄', '🎄', '🎁', '🎅', '🔔', '❄️'],
      };
      const pair = [
        ['a', 'v'],
        null,
        ['a', 's'],
        ['f', 'g'],
      ][lv];
      const n = [4, 4, 5, 6][lv];
      const keys = pair ? shuf(pair) : shuf(Object.keys(cats)).slice(0, 2);
      const main = shuf(cats[keys[0]]).slice(0, n - 1);
      const odd = cats[keys[1]][rnd(0, cats[keys[1]].length - 1)];
      const opts = shuf([...main, odd]);
      return {
        prompt: (
          <div>
            <span className="text-3xl block mb-1">🧐</span>
            <span className="text-2xl sm:text-3xl font-extrabold">Care nu se potrivește?</span>
          </div>
        ),
        options: opts.map((em) => <span className="text-4xl leading-none">{em}</span>),
        correctIdx: opts.indexOf(odd),
        cols: n >= 5 ? 3 : 2,
      };
    }
  }
}
