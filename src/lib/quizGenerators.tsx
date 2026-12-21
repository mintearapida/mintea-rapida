import React from 'react';
import { CONS_RU, PIC, SENT, SYN, VOWELS_RU, WORDS, isCyr, nums, rnd, shuf, sim } from './constants';
import { PIC_RU, SENT_RU, SYN_RU, WORDS_RU } from './contentRu';
import { getLang, plural, tr } from './i18n';
import { Emoji, Glyph } from '../components/Glyph';
import { AnalogClock, DieFace } from '../components/Mascot';

export interface QuizQuestion {
  prompt: React.ReactNode;
  options: React.ReactNode[];
  correctIdx: number;
  cols?: 2 | 3;
  compactCard?: boolean;
  /** Feedback corectiv afișat după o alegere greșită (Learning Design P1/P5). */
  missMessage?: React.ReactNode;
  /** Eticheta textuală a itemului, pentru recapitularea „De repetat" (P6). */
  item?: string;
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
  'sent',
  'syn',
  'pattern',
  'money',
  'cal',
]);

function filterWords(lv: number): string[] {
  const W = getLang() === 'ru' ? WORDS_RU : WORDS;
  const pool = W.filter((w) => [w.length <= 6, true, w.length >= 7, w.length >= 8][lv]);
  return pool.length ? pool : W;
}

/** Litere care se confundă frecvent în ortografia românească. */
const CONFUSABLE: Record<string, string[]> = {
  a: ['ă', 'â', 'e'], ă: ['a', 'â', 'e'], â: ['a', 'ă', 'i'], e: ['a', 'i', 'o'],
  i: ['î', 'e', 'a'], î: ['i', 'ă', 'e'], o: ['a', 'u', 'e'], u: ['o', 'i', 'a'],
  s: ['ș', 'z', 'c'], ș: ['s', 'z', 't'], t: ['ț', 'd', 'c'], ț: ['t', 'd', 'z'],
  c: ['k', 'g', 't'], k: ['c', 'g'], g: ['c', 'j', 'b'], z: ['s', 'ș', 'd'],
  b: ['d', 'p', 'f'], d: ['b', 't', 'p'], p: ['b', 'f', 'd'], f: ['v', 't', 'p'],
  v: ['f', 'u', 'b'], m: ['n', 'r'], n: ['m', 'u', 'r'], r: ['l', 'n', 'u'],
  l: ['i', 'r', 'n'], j: ['g', 'i'], h: ['c', 'k'],
};

/** Litere care se confundă frecvent în ortografia rusă. */
const CONFUSABLE_RU: Record<string, string[]> = {
  а: ['о', 'я'], о: ['а', 'е'], е: ['ё', 'и'], ё: ['е', 'и'], и: ['й', 'ы'], й: ['и'],
  ы: ['и', 'э'], э: ['е'], ю: ['у', 'я'], я: ['а', 'е'], у: ['ю'],
  с: ['з', 'ц'], з: ['с', 'ж'], т: ['д', 'п'], д: ['т', 'з'], п: ['б', 'р'], б: ['п', 'в'],
  в: ['ф', 'б'], ф: ['в', 'т'], к: ['г', 'х'], г: ['к', 'х'], х: ['к', 'г'],
  м: ['н'], н: ['м', 'л'], л: ['р', 'н'], р: ['л', 'п'], ж: ['ш', 'з'],
  ш: ['щ', 'с'], щ: ['ш', 'ч'], ч: ['щ', 'ц'], ц: ['ч', 'з'],
};

/** Perechea de litere confundabile după scriptul literei (RO sau RU). */
function confusableFor(ch: string): string[] | undefined {
  return isCyr(ch) ? CONFUSABLE_RU[ch] : CONFUSABLE[ch];
}

/** O greșeală plauzibilă de ortografie (nu litere aleatorii fără sens). */
function misspellOnce(w: string): string {
  const a = [...w];
  const type = rnd(0, 3);
  if (type === 0) {
    for (const i of shuf(a.map((_, j) => j))) {
      const reps = confusableFor(a[i]);
      if (reps) {
        a[i] = reps[rnd(0, reps.length - 1)];
        return a.join('');
      }
    }
    return '';
  }
  if (type === 1 && a.length >= 4) {
    const i = rnd(1, a.length - 2);
    [a[i], a[i + 1]] = [a[i + 1], a[i]];
    return a.join('');
  }
  if (type === 2 && a.length >= 4) {
    const i = rnd(1, a.length - 2);
    return a.slice(0, i).join('') + a.slice(i + 1).join('');
  }
  const i = rnd(1, a.length - 1);
  return a.slice(0, i).join('') + a[i] + a.slice(i).join('');
}

/** Aplică una sau mai multe greșeli plauzibile; garantează rezultat ≠ w. */
export function misspell(w: string, times = 1): string {
  let out = w;
  for (let t = 0; t < times; t++) {
    let nx = misspellOnce(out);
    let guard = 0;
    while ((!nx || nx === out) && guard++ < 12) nx = misspellOnce(out);
    if (nx && nx !== out) out = nx;
  }
  return out === w ? sim(w, 1) : out;
}

export function generateQuizQuestion(id: string, lv: number, score: number): QuizQuestion {
  const ru = getLang() === 'ru';
  const PICx = ru ? PIC_RU : PIC;
  const SENTx = ru ? SENT_RU : SENT;
  const SYNx = ru ? SYN_RU : SYN;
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
        missMessage: (
          <>
            {tr('Răspunsul corect este:')} <b>{q} = {c}</b>
          </>
        ),
        item: `${q} = ${c}`,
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
      let t2 = 0;
      while (y[1] === x[1] && t2++ < 50) y = ex();
      if (y[1] === x[1]) y = [`${y[1] + 1} + 0`, y[1] + 1];
      const askBig = rnd(0, 1) === 1;
      return {
        prompt: (
          <div>
            <span className="block mb-1"><Glyph name="scale" size={30} /></span>
            <span className="text-2xl sm:text-3xl font-extrabold">
              {askBig ? tr('Care rezultat e mai mare?') : tr('Care rezultat e mai mic?')}
            </span>
          </div>
        ),
        options: [x[0], y[0]],
        correctIdx: askBig ? (x[1] > y[1] ? 0 : 1) : (x[1] < y[1] ? 0 : 1),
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
            <span className="inline-flex items-center justify-center px-3 py-0.5 rounded-2xl bg-[var(--h-ffe470)] border-2 border-[var(--h-dfb930)] text-[var(--h-253358)]">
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
            <small className="block text-sm font-body font-bold text-[var(--h-5b6a91)] mb-1">{tr('Care e')}{' '}<u>{tr('culoarea literelor')}</u>?
            </small>
            <span
              className="text-4xl sm:text-5xl font-extrabold tracking-wide uppercase"
              style={{ color: palette[inkIdx][1] }}
            >
              {tr(palette[wordIdx][0])}
            </span>
          </div>
        ),
        options: palette.map((x) => tr(x[0])),
        correctIdx: inkIdx,
        missMessage: (
          <>
            {tr('Ai ales ce scrie, nu culoarea!')}{' '}
            {tr('Răspunsul corect este:')} <b>{tr(palette[inkIdx][0])}</b>
          </>
        ),
        item: `${tr(palette[wordIdx][0])} → ${tr(palette[inkIdx][0])}`,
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
            <small className="block text-sm font-body font-bold text-[var(--h-5b6a91)] mb-1">
              {tr('Cam cât e (rotunjit la {u})?').replace('{u}', u === 10 ? tr('zeci') : tr('sute'))}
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
      const p = PICx[rnd(0, PICx.length - 1)];
      const s = new Set<string>([p[1]]);
      // Distractori = cuvinte REALE din banc (test de vocabular, nu șiruri fără sens)
      const others = PICx.filter((x) => x[1] !== p[1]);
      let guard = 0;
      while (s.size < 4 && guard++ < 120) {
        const cand = others[rnd(0, others.length - 1)][1];
        // La niveluri grele: distractori care încep cu ACEEAȘI literă (vocabular real)
        const ok =
          lv >= 2 ? cand[0] === p[1][0] : lv === 1 ? Math.abs(cand.length - p[1].length) <= 2 : true;
        if (ok) s.add(cand);
      }
      let fi = 0;
      while (s.size < 4 && fi < others.length) s.add(others[fi++][1]);
      const opts = shuf([...s]);
      return {
        prompt: (
          <div>
            <small className="block text-sm font-body font-bold text-[var(--h-5b6a91)] mb-1">{tr('Ce este în imagine?')}</small>
            <span className="leading-none block py-1"><Emoji code={p[0]} size={64} /></span>
          </div>
        ),
        options: opts,
        correctIdx: opts.indexOf(p[1]),
      };
    }

    case 'lcount': {
      const pool = filterWords(lv);
      const w = pool[rnd(0, pool.length - 1)];
      const V = isCyr(w) ? VOWELS_RU : 'aeiouăîâ';
      const chars = [...w];
      let sub = '';
      let c = 0;
      if (lv < 2) {
        const letter = chars[rnd(0, chars.length - 1)];
        c = chars.filter((x) => x === letter).length;
        sub = tr('Câte litere „X” sunt în:').replace('X', letter.toUpperCase());
      } else {
        const isV = lv === 2;
        c = chars.filter((x) => V.includes(x) === isV).length;
        sub = tr(isV ? 'Câte vocale are cuvântul:' : 'Câte consoane are cuvântul:');
      }
      const [opts, ci] = nums(c);
      return {
        prompt: (
          <div>
            <small className="block text-sm font-body font-bold text-[var(--h-5b6a91)] mb-1.5">{sub}</small>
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
            <small className="block text-sm font-body font-bold text-[var(--h-5b6a91)] mb-1.5">{tr('Citește de la coadă la cap:')}</small>
            <span className="text-3xl sm:text-4xl font-extrabold tracking-widest uppercase text-[var(--h-e23b48)]">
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
      // La avansat: ORICE minut (7:13), nu doar pași de 5 minute
      const mm = lv === 3 ? rnd(0, 59) : minsPool[rnd(0, minsPool.length - 1)];
      const dstr = (x: number) => (x + 60) % 60;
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
        else if (d === 1)
          s.add(
            lv === 3
              ? fmt(h, dstr(mm + [3, 7, 11, 17, 23][rnd(0, 4)]), isNight)
              : fmt(h, minsPool[rnd(0, minsPool.length - 1)], isNight)
          );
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
                <div className="flex flex-col items-center bg-[var(--h-f2f9ff)] rounded-2xl px-3 py-2 border-2 border-[var(--h-cfe8f8)]">
                  <span className="inline-flex items-center"><Glyph name={isNight ? 'moon' : 'sun'} size={34} /></span>
                  <span className="text-xs font-extrabold text-[var(--h-5b6a91)] mt-1">
                    {isNight ? tr('seara/noaptea') : tr('ziua')}
                  </span>
                </div>
              )}
            </div>
            {lv > 1 && (
              <small className="block text-[11px] font-body text-[var(--h-5b6a91)] mt-1.5">{tr('☀️ = înainte de ora 12 · 🌙 = după ora 12')}</small>
            )}
            <small className="block text-sm font-body font-bold text-[var(--h-253358)] mt-1">{tr('Cât arată ceasul?')}</small>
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
      if (lv > 2 && rnd(0, 2) === 0) {
        // Pași care cresc (diferență de ordinul 2) — ex: 3, 5, 8, 12, ?
        const a2 = rnd(1, 20);
        let cur = a2;
        let step = rnd(2, 6);
        const e = rnd(1, 4);
        seq = [cur];
        for (let i = 0; i < 3; i++) {
          cur += step;
          seq.push(cur);
          step += e;
        }
        c = cur + step;
      } else if (lv > 1 && rnd(0, 2) === 0) {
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
            <small className="block text-sm font-body font-bold text-[var(--h-5b6a91)] mb-2">{tr('Care număr urmează?')}</small>
            <div className="flex items-center justify-center flex-wrap gap-2">
              {seq.map((n, idx) => (
                <span
                  key={idx}
                  className="px-3 py-1 rounded-2xl bg-[var(--h-fff4d6)] border-2 border-[var(--h-bfe2f5)] text-2xl sm:text-3xl font-extrabold"
                >
                  {n}
                </span>
              ))}
              <span className="px-3.5 py-1 rounded-2xl bg-[var(--h-e23b48)] text-white text-2xl sm:text-3xl font-extrabold">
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
      // L0: par/impar · L1: par/impar + multiplu de 3 · L2: multiplu de 2/3/5 ·
      // L3: divizori mai greu de verificat (7, 9, 11)
      const k = lv > 2 ? [3, 5, 7, 9, 11][rnd(0, 4)] : lv > 1 ? [2, 3, 5][rnd(0, 2)] : lv === 1 ? [2, 2, 3][rnd(0, 2)] : 2;
      let n = rnd(2, [20, 99, 300, 999][lv]);
      if (k > 2 && rnd(0, 1)) n = Math.max(k, n - (n % k));
      return {
        prompt: (
          <div>
            <span className="text-5xl sm:text-6xl font-extrabold block mb-1">{n}</span>
            <small className="block text-base font-body font-bold text-[var(--h-5b6a91)]">
              {k === 2 ? tr('Par sau impar?') : tr('Se împarte exact la {k}?').replace('{k}', String(k))}
            </small>
          </div>
        ),
        options: k === 2 ? [tr('Par'), tr('Impar')] : [tr('Da'), tr('Nu')],
        correctIdx: n % k === 0 ? 0 : 1,
      };
    }

    case 'tbl': {
      // La avansat: înmulțiri/împărțiri cu număr de 2 cifre (nu doar tabla până la 12)
      const m = [5, 9, 12, 12][lv];
      const a = lv > 2 ? rnd(11, 20) : rnd(2, m);
      const b = lv > 2 ? rnd(3, 9) : rnd(2, m);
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
      // 0: + · 1: × · 2: − · 3: ÷ (tot mai multe operații la nivele grele)
      const op = [[0], [0], [0, 1, 2], [0, 1, 2, 3]][lv][rnd(0, [1, 1, 3, 4][lv] - 1)];
      const m = [10, 30, 60, 99][lv];
      let a = rnd(2, m);
      let b = rnd(2, m);
      let exact = 0;
      let sym = '+';
      if (op === 1) {
        a = rnd(2, 12);
        b = rnd(2, 12);
        exact = a * b;
        sym = '×';
      } else if (op === 2) {
        if (b > a) [a, b] = [b, a];
        exact = a - b;
        sym = '−';
      } else if (op === 3) {
        b = rnd(2, 12);
        const q = rnd(2, 12);
        a = b * q;
        exact = q;
        sym = '÷';
      } else {
        exact = a + b;
      }
      // Erori tot mai subtile pe măsură ce nivelul crește
      const offs = [
        [1, -1, 2, -2, 5, 10],
        [1, -1, 2, -2, 5],
        [1, -1, 2, -2],
        [1, -1, 2, -2],
      ][lv];
      const ok = rnd(0, 1) === 1;
      let shown = exact;
      if (!ok) {
        shown = exact + offs[rnd(0, offs.length - 1)];
        if (shown < 0 || shown === exact) shown = exact + Math.abs(offs[0]) + 1;
      }
      const actualOk = shown === exact;
      return {
        prompt: (
          <div>
            <small className="block text-sm font-body font-bold text-[var(--h-5b6a91)] mb-1">{tr('Este calculul corect?')}</small>
            <span className="text-4xl sm:text-5xl font-extrabold">
              {a} {sym} {b} = {shown}
            </span>
          </div>
        ),
        options: [tr('✅ Adevărat'), tr('❌ Fals')],
        correctIdx: actualOk ? 0 : 1,
      };
    }

    case 'mx': {
      // La niveluri grele: numere „înghesuite" (aceeași lungime, valori apropiate)
      // — comparația cere citirea atentă a cifrelor, nu doar lungimea
      let arr: number[];
      if (lv >= 2) {
        const n = lv > 2 ? 8 : 6;
        const base = lv > 2 ? rnd(1000, 8999) : rnd(100, 899);
        const spread = lv > 2 ? 60 : 40;
        const s = new Set<number>();
        while (s.size < n) s.add(base + rnd(0, spread));
        arr = [...s];
      } else {
        const n = 4;
        const mm = [20, 99, 999, 999][lv];
        const s = new Set<number>();
        while (s.size < n) s.add(rnd(1, mm));
        arr = [...s];
      }
      const findMin = lv === 3 && rnd(0, 1) === 1;
      const target = findMin ? Math.min(...arr) : Math.max(...arr);
      return {
        prompt: (
          <div>
            <span className="text-3xl block mb-1">{findMin ? '⬇️' : '🏔️'}</span>
            <span className="text-2xl sm:text-3xl font-extrabold">
              {findMin ? tr('Care e cel mai MIC?') : tr('Care e cel mai MARE?')}
            </span>
          </div>
        ),
        options: arr,
        correctIdx: arr.indexOf(target),
        cols: arr.length >= 6 ? 3 : 2,
      };
    }

    case 'miss': {
      // Cuvinte de minimum 3 litere: litera lipsă trebuie să rămână ÎN INTERIOR
      let pool = filterWords(lv).filter((w) => w.length >= 3);
      if (!pool.length) pool = filterWords(lv);
      const w = pool[rnd(0, pool.length - 1)];
      const chars = [...w];
      const idx = rnd(1, chars.length - 2);
      const c = chars[idx];
      const al = [...(ru ? 'аеёиоуыэюябвгджзклмнпрстфхцчшщ' : 'aeioulnrstmcdpbfgvzăîșțâ')];
      const L = new Set<string>([c]);
      const targetCount = lv > 1 ? 6 : 4;
      // Opțiuni plauzibile: litere confundabile + litere chiar din cuvânt
      for (const x of shuf(confusableFor(c) || [])) {
        if (L.size < targetCount) L.add(x);
      }
      for (const x of shuf([...new Set(chars)])) {
        if (L.size < targetCount && x !== c) L.add(x);
      }
      let guard = 0;
      while (L.size < targetCount && guard++ < 60) {
        L.add(al[rnd(0, al.length - 1)]);
      }
      const opts = shuf([...L]);
      return {
        prompt: (
          <div>
            <small className="block text-sm font-body font-bold text-[var(--h-5b6a91)] mb-1.5">{tr('Completează litera lipsă:')}</small>
            <span className="text-4xl font-extrabold tracking-widest uppercase inline-flex items-center justify-center flex-wrap">
              <span>{chars.slice(0, idx).join('')}</span>
              <span className="mx-1 px-2.5 rounded-xl bg-[var(--h-ffe470)] border-2 border-[var(--h-dfb930)] text-[var(--h-e23b48)]">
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
      // Greșeli plauzibile de ortografie (diacritice, litere schimbate/dublate/șterse)
      const wrong = misspell(w, [2, 2, 1, 1][lv]);
      const flip = rnd(0, 1);
      return {
        prompt: (
          <div>
            <span className="block mb-1"><Glyph name="clipboard" size={30} /></span>
            <span className="text-2xl sm:text-3xl font-extrabold">{tr('Care cuvânt e scris corect?')}</span>
          </div>
        ),
        options: flip ? [wrong, w] : [w, wrong],
        correctIdx: flip,
      };
    }

    case 'vow': {
      const V = ru ? VOWELS_RU : 'aeiou' + (lv > 1 ? 'ăîâ' : '');
      const C = ru ? CONS_RU : 'bcdfglmnprstvz' + (lv > 1 ? 'șț' : '');
      if (lv === 3) {
        const vArr = [...V];
        const cArr = [...C];
        const letters = Array.from({ length: 8 }, () =>
          rnd(0, 1) ? vArr[rnd(0, vArr.length - 1)] : cArr[rnd(0, cArr.length - 1)]
        );
        const count = letters.filter((x) => V.includes(x)).length;
        const [opts, ci] = nums(count);
        return {
          prompt: (
            <div>
              <small className="block text-sm font-body font-bold text-[var(--h-5b6a91)] mb-2">{tr('Câte vocale sunt?')}</small>
              <div className="flex items-center justify-center gap-1.5 flex-wrap">
                {letters.map((ch, idx) => (
                  <span
                    key={idx}
                    className="w-10 h-11 rounded-xl bg-[var(--h-fff4d6)] border-2 border-[var(--h-bfe2f5)] inline-flex items-center justify-center text-2xl font-extrabold uppercase"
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
            <small className="block text-sm font-body font-bold text-[var(--h-5b6a91)] mb-1">{tr('Vocală sau consoană?')}</small>
            <span className="text-6xl font-extrabold uppercase text-[var(--h-253358)]">{ch}</span>
          </div>
        ),
        options: [tr('Vocală'), tr('Consoană')],
        correctIdx: isVowel ? 0 : 1,
      };
    }

    case 'dice': {
      const n = [2, 3, 4, 6][lv];
      const vals = Array.from({ length: n }, () => rnd(1, 6));
      // La avansat: jumătate dintre întrebări cer diferența max−min, nu suma
      const diffQ = lv === 3 && rnd(0, 1) === 1;
      const total = diffQ
        ? Math.max(...vals) - Math.min(...vals)
        : vals.reduce((a, b) => a + b, 0);
      const [opts, ci] = nums(total);
      return {
        prompt: (
          <div>
            <div className="flex items-center justify-center flex-wrap gap-2.5 mb-3">
              {vals.map((v, i) => (
                <DieFace key={i} value={v} />
              ))}
            </div>
            <small className="block text-sm font-body font-bold text-[var(--h-5b6a91)]">
              {diffQ
                ? tr('Care e diferența dintre cel mai mare și cel mai mic zar?')
                : tr('Câte puncte sunt în total?')}
            </small>
          </div>
        ),
        options: opts,
        correctIdx: ci,
      };
    }

    case 'sent': {
      // Fereastră de dificultate: nivelurile grele NU mai trag întrebări ușoare
      const [lo, hi] = ([[0, 0], [0, 1], [1, 2], [2, 3]] as Array<[number, number]>)[lv] ?? [2, 3];
      let pool = SENTx.filter((s) => s[3] >= lo && s[3] <= hi);
      if (!pool.length) pool = SENTx.filter((s) => s[3] <= hi);
      const [template, answer, wrongs] = pool[rnd(0, pool.length - 1)];
      const opts = shuf([answer, ...shuf(wrongs).slice(0, 3)]);
      const [left, right] = template.split('___');
      return {
        prompt: (
          <div>
            <small className="block text-sm font-body font-bold text-[var(--h-5b6a91)] mb-1.5">{tr('Completează propoziția:')}</small>
            <span className="text-2xl sm:text-3xl font-extrabold inline-flex items-center justify-center flex-wrap gap-1.5">
              <span>{left}</span>
              <span className="inline-flex items-center justify-center px-3 py-0.5 rounded-2xl bg-[var(--h-ffe470)] border-2 border-[var(--h-dfb930)] text-[var(--h-253358)]">
                ?
              </span>
              <span>{right}</span>
            </span>
          </div>
        ),
        options: opts,
        correctIdx: opts.indexOf(answer),
      };
    }

    case 'syn': {
      // Fereastră de dificultate: la nivel greu doar sinonime mai puțin evidente
      const [lo, hi] = ([[0, 0], [0, 1], [1, 2], [2, 3]] as Array<[number, number]>)[lv] ?? [2, 3];
      let pool = SYNx.filter((s) => s[3] >= lo && s[3] <= hi);
      if (!pool.length) pool = SYNx.filter((s) => s[3] <= hi);
      const [w1, w2, wrongs] = pool[rnd(0, pool.length - 1)];
      const askFirst = rnd(0, 1) === 1;
      const asked = askFirst ? w1 : w2;
      const answer = askFirst ? w2 : w1;
      const opts = shuf([answer, ...shuf(wrongs).slice(0, 3)]);
      return {
        prompt: (
          <div>
            <small className="block text-sm font-body font-bold text-[var(--h-5b6a91)] mb-1.5">{tr('Care cuvânt înseamnă')}<u>{tr('la fel')}</u>?
            </small>
            <span className="text-4xl sm:text-5xl font-extrabold">{asked}</span>
          </div>
        ),
        options: opts,
        correctIdx: opts.indexOf(answer),
      };
    }

    case 'pattern': {
      const pool = ['🔴', '🔵', '🟢', '🟡', '🟣', '⭐', '🟠', '🔺'];
      const k = [2, 2, 3, 3][lv];
      const syms = shuf(pool).slice(0, k);
      const unit = shuf(syms.slice());
      // Repetiție în unitate (AAB…): aproape sigur la nivel greu, mereu la avansat
      const dupChance = lv === 3 ? 1 : lv > 0 ? 0.75 : 0;
      if (rnd(0, 99) < dupChance * 100) unit.splice(rnd(0, unit.length), 0, syms[rnd(0, k - 1)]);
      const repeats = unit.length <= 2 ? 3 : 2;
      const seq: string[] = [];
      for (let r = 0; r < repeats; r++) seq.push(...unit);
      // La avansat șirul e incomplet (al doilea ciclu nu se vede întreg) → extrapolare reală
      if (lv === 3 && unit.length > 2 && seq.length > 4) seq.pop();
      const next = unit[seq.length % unit.length];
      const wrongs = shuf(pool.filter((s) => s !== next));
      const opts = shuf([next, ...wrongs.slice(0, 3)]);
      return {
        prompt: (
          <div>
            <small className="block text-sm font-body font-bold text-[var(--h-5b6a91)] mb-2">{tr('Ce formă urmează în șir?')}</small>
            <div className="flex items-center justify-center flex-wrap gap-1.5">
              {seq.map((s, i) => (
                <span
                  key={i}
                  className="w-11 h-11 rounded-xl bg-[var(--h-f2f9ff)] border-2 border-[var(--h-cfe8f8)] inline-flex items-center justify-center text-2xl"
                >
                  {s}
                </span>
              ))}
              <span className="w-11 h-11 rounded-xl bg-[var(--h-e23b48)] text-white text-2xl font-extrabold inline-flex items-center justify-center">
                ?
              </span>
            </div>
          </div>
        ),
        options: opts.map((s, i) => (
          <span key={i} className="text-4xl leading-none">
            {s}
          </span>
        )),
        correctIdx: opts.indexOf(next),
        compactCard: true,
      };
    }

    case 'money': {
      const SHOP: Array<[string, number]> = [
        ['🍦', 5], ['🍫', 7], ['🍪', 3], ['🎈', 8], ['📖', 15], ['✏️', 4],
        ['🧸', 25], ['🥤', 6], ['🍎', 2], ['🎁', 20], ['⚽', 18], ['🧢', 12],
        ['🍌', 4], ['🧃', 6], ['🖍️', 5], ['🧩', 22],
      ];
      const unit = (v: number) => plural(v, ['lei', 'lei'], ['лей', 'лея', 'лей']);
      const chips = (picks: Array<[string, number]>) => (
        <div className="flex items-center justify-center gap-2 flex-wrap">
          {picks.map(([em, price], i) => (
            <div
              key={i}
              className="flex flex-col items-center bg-[var(--h-f2f9ff)] rounded-2xl px-2.5 py-1.5 border-2 border-[var(--h-cfe8f8)]"
            >
              <span className="text-2xl leading-none">{em}</span>
              <span className="text-[11px] font-extrabold text-[var(--h-5b6a91)] mt-1">{price} {unit(price)}</span>
            </div>
          ))}
        </div>
      );
      const kind = lv === 0 ? 0 : lv === 1 ? rnd(0, 1) : rnd(0, 2);
      if (kind === 0) {
        const picks = shuf(SHOP).slice(0, lv === 0 ? 2 : lv === 1 ? rnd(2, 3) : rnd(3, 4));
        const total = picks.reduce((s, p) => s + p[1], 0);
        const [opts, ci] = nums(total);
        return {
          compactCard: true,
          prompt: (
            <div>
              <small className="block text-sm font-body font-bold text-[var(--h-5b6a91)] mb-2">{tr('Cât costă împreună?')}</small>
              {chips(picks)}
            </div>
          ),
          options: opts,
          correctIdx: ci,
        };
      }
      if (kind === 1) {
        const [em, price] = SHOP[rnd(0, SHOP.length - 1)];
        const n = lv >= 3 ? rnd(4, 6) : lv === 2 ? rnd(3, 4) : rnd(2, 3);
        const [opts, ci] = nums(price * n);
        return {
          compactCard: true,
          prompt: (
            <div>
              <small className="block text-sm font-body font-bold text-[var(--h-5b6a91)] mb-2">
                {tr('Cât costă {n} bucăți?').replace('{n}', String(n))}
              </small>
              {chips(Array.from({ length: n }, () => [em, price] as [string, number]))}
            </div>
          ),
          options: opts,
          correctIdx: ci,
        };
      }
      const picks = shuf(SHOP).slice(0, lv >= 3 ? rnd(2, 3) : rnd(1, 3));
      const total = picks.reduce((s, p) => s + p[1], 0);
      const note = [10, 20, 50, 100].find((x) => x > total) ?? total + 5;
      // La nivel greu: 50% rest „nerotunjit"; la avansat: mereu
      const paid = lv >= 2 && (lv === 3 || rnd(0, 1)) ? note + rnd(1, 9) : note;
      const [opts, ci] = nums(paid - total);
      return {
        compactCard: true,
        prompt: (
          <div>
            <small className="block text-sm font-body font-bold text-[var(--h-5b6a91)] mb-2">
              {tr('Ai plătit')} {paid} {unit(paid)}. {tr('Cât primești')} <u>{tr('rest')}</u>?
            </small>
            {chips(picks)}
          </div>
        ),
        options: opts,
        correctIdx: ci,
      };
    }

    case 'cal': {
      const DRO = ['luni', 'marți', 'miercuri', 'joi', 'vineri', 'sâmbătă', 'duminică'];
      const MRO = [
        'ianuarie', 'februarie', 'martie', 'aprilie', 'mai', 'iunie',
        'iulie', 'august', 'septembrie', 'octombrie', 'noiembrie', 'decembrie',
      ];
      // RU: zile/luni în forme gramaticale potrivite (numită, genitiv, instrumental)
      const Dnom = ru
        ? ['понедельник', 'вторник', 'среда', 'четверг', 'пятница', 'суббота', 'воскресенье']
        : DRO;
      const Dgen = ru
        ? ['понедельника', 'вторника', 'среды', 'четверга', 'пятницы', 'субботы', 'воскресенья']
        : DRO;
      const Dins = ru
        ? ['понедельником', 'вторником', 'средой', 'четвергом', 'пятницей', 'субботой', 'воскресеньем']
        : DRO;
      const Mnom = ru
        ? ['январь', 'февраль', 'март', 'апрель', 'май', 'июнь', 'июль', 'август', 'сентябрь', 'октябрь', 'ноябрь', 'декабрь']
        : MRO;
      const Mgen = ru
        ? ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря']
        : MRO;
      // Locativ RU pentru „în luna …" (в мае, в декабre)
      const Mloc = ru
        ? ['январе', 'феврале', 'марте', 'апреле', 'мае', 'июне', 'июле', 'августе', 'сентябре', 'октябре', 'ноябре', 'декабре']
        : MRO;
      const pickStr = (correct: string, pool: string[]): [string[], number] => {
        const s = new Set<string>([correct]);
        let guard = 0;
        while (s.size < 4 && guard++ < 60) s.add(pool[rnd(0, pool.length - 1)]);
        const opts = shuf([...s]);
        return [opts, opts.indexOf(correct)];
      };
      const qText = (emoji: string, text: string): QuizQuestion['prompt'] => (
        <div>
          <span className="text-3xl block mb-1">{emoji}</span>
          <span className="text-2xl sm:text-3xl font-extrabold">{text}</span>
        </div>
      );
      type Gen = { tag: number; make: () => QuizQuestion };
      const gens: Gen[] = [
        {
          tag: 0,
          make: () => {
            const i = rnd(0, 6);
            const [opts, ci] = pickStr(Dgen[(i + 1) % 7], Dgen);
            return { prompt: qText('📅', tr('După {d} vine…').replace('{d}', Dgen[i])), options: opts, correctIdx: ci };
          },
        },
        {
          tag: 0,
          make: () => {
            const i = rnd(0, 6);
            const [opts, ci] = pickStr(Dins[(i + 6) % 7], Dins);
            return { prompt: qText('📅', tr('Înainte de {d} e…').replace('{d}', Dins[i])), options: opts, correctIdx: ci };
          },
        },
        {
          tag: 0,
          make: () => {
            const i = rnd(0, 11);
            const [opts, ci] = pickStr(Mgen[(i + 1) % 12], Mgen);
            return { prompt: qText('🗓️', tr('După {m} vine luna…').replace('{m}', Mgen[i])), options: opts, correctIdx: ci };
          },
        },
        {
          tag: 0,
          make: () => {
            const [opts, ci] = nums(7);
            return { prompt: qText('📅', tr('Câte zile are o săptămână?')), options: opts, correctIdx: ci };
          },
        },
        {
          tag: 0,
          make: () => {
            const [opts, ci] = nums(12);
            return { prompt: qText('🗓️', tr('Câte luni are un an?')), options: opts, correctIdx: ci };
          },
        },
        {
          tag: 1,
          make: () => {
            const i = rnd(0, 6);
            const [opts, ci] = nums(i + 1);
            return {
              prompt: qText('📅', tr('A câta zi a săptămânii e {d}?').replace('{d}', Dnom[i])),
              options: opts,
              correctIdx: ci,
            };
          },
        },
        {
          tag: 1,
          make: () => {
            const i = rnd(0, 6);
            const [opts, ci] = pickStr(Dnom[(i + 5) % 7], Dnom);
            return { prompt: qText('📅', tr('Poimâine e {d}. Ce zi e azi?').replace('{d}', Dnom[i])), options: opts, correctIdx: ci };
          },
        },
        {
          tag: 1,
          make: () => {
            const i = rnd(0, 6);
            const [opts, ci] = pickStr(Dgen[(i + 2) % 7], Dgen);
            return {
              prompt: qText('📅', tr('A doua zi după {d} este…').replace('{d}', Dgen[i])),
              options: opts,
              correctIdx: ci,
            };
          },
        },
        {
          tag: 1,
          make: () => {
            const [opts, ci] = pickStr(Mnom[11], Mnom);
            return { prompt: qText('🎄', tr('Crăciunul este în luna…')), options: opts, correctIdx: ci };
          },
        },
        {
          tag: 2,
          make: () => {
            const n = rnd(3, 24);
            const [opts, ci] = nums(n + 2);
            return {
              prompt: qText('📅', tr('Azi e {n}. Ce dată e poimâine?').replace('{n}', String(n))),
              options: opts,
              correctIdx: ci,
            };
          },
        },
        {
          tag: 2,
          make: () => {
            const n = rnd(5, 27);
            const [opts, ci] = nums(n + 1);
            return { prompt: qText('📅', tr('Ieri a fost {n}. Ce dată e azi?').replace('{n}', String(n))), options: opts, correctIdx: ci };
          },
        },
        {
          tag: 2,
          make: () => {
            const i = rnd(0, 6);
            const mid = (i + 1) % 7;
            const [opts, ci] = pickStr(Dins[mid], Dins);
            return {
              prompt: qText('📅', tr('Ziua dintre {a} și {b} e…').replace('{a}', Dins[i]).replace('{b}', Dins[(i + 2) % 7])),
              options: opts,
              correctIdx: ci,
            };
          },
        },
        {
          tag: 3,
          make: () => {
            const i = rnd(0, 6);
            const [opts, ci] = pickStr(Dgen[(i + 3) % 7], Dgen);
            return {
              prompt: qText('📅', tr('A treia zi după {d} este…').replace('{d}', Dgen[i])),
              options: opts,
              correctIdx: ci,
            };
          },
        },
        {
          tag: 3,
          make: () => {
            const n = rnd(8, 25);
            const [opts, ci] = nums(n + 2);
            return {
              prompt: qText('📅', tr('Alaltăieri a fost {n}. Ce dată e azi?').replace('{n}', String(n))),
              options: opts,
              correctIdx: ci,
            };
          },
        },
        {
          tag: 0,
          make: () => {
            const [opts, ci] = nums(24);
            return { prompt: qText('🕐', tr('Câte ore are o zi?')), options: opts, correctIdx: ci };
          },
        },
        {
          tag: 0,
          make: () => {
            const [opts, ci] = nums(60);
            return { prompt: qText('⏱️', tr('Câte minute are o oră?')), options: opts, correctIdx: ci };
          },
        },
        {
          tag: 2,
          make: () => {
            const i = rnd(0, 11);
            const days = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][i];
            const [opts, ci] = nums(days);
            return {
              prompt: qText('🗓️', tr('Câte zile are luna {m}?').replace('{m}', ru ? Mloc[i] : Mnom[i])),
              options: opts,
              correctIdx: ci,
            };
          },
        },
      ];
      // Fereastră de dificultate: la nivel greu NU apar întrebările de bază
      const [lo, hi] = ([[0, 0], [0, 1], [1, 2], [2, 3]] as Array<[number, number]>)[lv] ?? [2, 3];
      let avail = gens.filter((g) => g.tag >= lo && g.tag <= hi);
      if (!avail.length) avail = gens.filter((g) => g.tag <= hi);
      return avail[rnd(0, avail.length - 1)].make();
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
        t: ['🧸', '🪁', '🎈', '🎲', '🪀', '🪆'],
        h: ['🪑', '🛏️', '🚪', '💡', '🧹', '🧺'],
        m: ['🎸', '🥁', '🎹', '🎺', '🎻', '🎤'],
      };
      // Perechi tot mai greu de deosebit pe nivele — la L1 variate, dar mereu
      // vizibil distincte; la L3 doar aproape identice.
      const pairPool = [
        [['a', 'v']],
        [['a', 'h'], ['f', 't'], ['m', 's'], ['v', 'w']],
        [['a', 's'], ['b', 'w'], ['t', 'h'], ['m', 'b']],
        [['f', 'g'], ['t', 'm'], ['a', 's'], ['h', 'b'], ['v', 'g']],
      ][lv];
      const pair = pairPool ? pairPool[rnd(0, pairPool.length - 1)] : null;
      const n = [4, 4, 5, 6][lv];
      const keys = pair ? shuf(pair) : shuf(Object.keys(cats)).slice(0, 2);
      const main = shuf(cats[keys[0]]).slice(0, n - 1);
      const odd = cats[keys[1]][rnd(0, cats[keys[1]].length - 1)];
      const opts = shuf([...main, odd]);
      return {
        prompt: (
          <div>
            <span className="block mb-1"><Glyph name="detective" size={30} /></span>
            <span className="text-2xl sm:text-3xl font-extrabold">{tr('Care nu se potrivește?')}</span>
            <small className="block text-sm font-body font-bold text-[var(--h-5b6a91)] mt-1">{tr('O imagine e din altă categorie')}</small>
          </div>
        ),
        options: opts.map((em, i) => (
          <span key={i} className="text-4xl leading-none">
            {em}
          </span>
        )),
        correctIdx: opts.indexOf(odd),
        cols: n >= 5 ? 3 : 2,
      };
    }
  }
}
