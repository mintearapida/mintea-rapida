import { inb, type BotDifficulty, type Color } from './chess';

export interface CheckersState {
  b: string[];
  t: Color;
  h: number;
}

export interface CheckersMove {
  path: number[];
  caps: number[];
  king: boolean;
}

export type CheckersStatus = 'ok' | 'cap' | 'lost' | 'draw';

export const DKS = '1p1p1p1p/p1p1p1p1/1p1p1p1p/8/8/P1P1P1P1/1P1P1P1P/P1P1P1P1 w 0';

const dkD = [
  [-1, -1],
  [-1, 1],
  [1, -1],
  [1, 1],
];

export const dkW = (p: string) => p === 'P' || p === 'K';
export const dkSQ = (i: number) => 'abcdefgh'[i & 7] + (8 - (i >> 3));

export function dkParse(fen: string): CheckersState {
  const [p, t, h] = fen.split(' ');
  const b: string[] = [];
  for (const ch of p) {
    if (ch === '/') continue;
    if (/\d/.test(ch)) {
      for (let i = 0; i < +ch; i++) b.push('');
    } else {
      b.push(ch);
    }
  }
  return { b, t: (t === 'b' ? 'b' : 'w') as Color, h: +h || 0 };
}

export function dkFenOf(s: CheckersState): string {
  let out = '';
  for (let r = 0; r < 8; r++) {
    let k = 0;
    for (let f = 0; f < 8; f++) {
      const p = s.b[r * 8 + f];
      if (!p) {
        k++;
      } else {
        if (k) {
          out += k;
          k = 0;
        }
        out += p;
      }
    }
    if (k) out += k;
    if (r < 7) out += '/';
  }
  return `${out} ${s.t} ${s.h}`;
}

export function dkSeq(
  b: string[],
  pos: number,
  W: boolean,
  king: boolean,
  caps: number[],
  path: number[]
): CheckersMove[] {
  const out: CheckersMove[] = [];
  for (const [dr, df] of dkD) {
    let r = (pos >> 3) + dr;
    let f = (pos & 7) + df;
    if (king) {
      while (inb(r, f) && !b[r * 8 + f]) {
        r += dr;
        f += df;
      }
    }
    if (!inb(r, f)) continue;
    const x = r * 8 + f;
    const p = b[x];
    if (!p || dkW(p) === W || caps.includes(x)) continue;

    const cont: CheckersMove[] = [];
    const term: CheckersMove[] = [];
    let r2 = r + dr;
    let f2 = f + df;
    while (inb(r2, f2) && !b[r2 * 8 + f2]) {
      const L = r2 * 8 + f2;
      const nk = king || r2 === (W ? 0 : 7);
      const sub = dkSeq(b, L, W, nk, [...caps, x], [...path, L]);
      if (sub.length) {
        cont.push(...sub);
      } else {
        term.push({ path: [...path, L], caps: [...caps, x], king: nk });
      }
      if (!king) break;
      r2 += dr;
      f2 += df;
    }
    out.push(...(cont.length ? cont : term));
  }
  return out;
}

export function dkMoves(s: CheckersState): CheckersMove[] {
  const W = s.t === 'w';
  const b = s.b;
  const caps: CheckersMove[] = [];

  for (let i = 0; i < 64; i++) {
    const p = b[i];
    if (!p || dkW(p) !== W) continue;
    const b2 = b.slice();
    b2[i] = '';
    caps.push(...dkSeq(b2, i, W, p === 'K' || p === 'k', [], [i]));
  }
  if (caps.length) return caps;

  const mv: CheckersMove[] = [];
  for (let i = 0; i < 64; i++) {
    const p = b[i];
    if (!p || dkW(p) !== W) continue;
    const r = i >> 3;
    const f = i & 7;
    const king = p === 'K' || p === 'k';
    for (const [dr, df] of dkD) {
      if (!king && dr !== (W ? -1 : 1)) continue;
      let y = r + dr;
      let x = f + df;
      while (inb(y, x) && !b[y * 8 + x]) {
        mv.push({ path: [i, y * 8 + x], caps: [], king: false });
        if (!king) break;
        y += dr;
        x += df;
      }
    }
  }
  return mv;
}

export function dkMake(s: CheckersState, m: CheckersMove): CheckersState {
  const b = s.b.slice();
  const from = m.path[0];
  const to = m.path[m.path.length - 1];
  const p = b[from];
  const W = s.t === 'w';
  b[from] = '';
  for (const x of m.caps) b[x] = '';
  const man = p === 'P' || p === 'p';
  const k = m.king || !man || to >> 3 === (W ? 0 : 7);
  b[to] = k ? (W ? 'K' : 'k') : W ? 'P' : 'p';
  return {
    b,
    t: W ? 'b' : 'w',
    h: m.caps.length || man ? 0 : s.h + 1,
  };
}

export function dkStatus(s: CheckersState, L?: CheckersMove[]): CheckersStatus {
  const moves = L || dkMoves(s);
  if (!moves.length) return 'lost';
  if (s.h >= 30) return 'draw';
  return moves[0].caps.length ? 'cap' : 'ok';
}

function dkEval(b: string[], side: Color): number {
  let sc = 0;
  for (let i = 0; i < 64; i++) {
    const p = b[i];
    if (!p) continue;
    const isW = dkW(p);
    const isK = p === 'K' || p === 'k';
    const r = i >> 3;
    const f = i & 7;
    let v = isK ? 320 : 100;
    if (!isK) {
      v += (isW ? 7 - r : r) * 8;
      if ((isW && r === 7) || (!isW && r === 0)) v += 14; // keep back row
    }
    if (f >= 2 && f <= 5 && r >= 2 && r <= 5) v += 10;
    sc += isW ? v : -v;
  }
  return side === 'w' ? sc : -sc;
}

export function dkBotLevel(s: CheckersState, level: BotDifficulty = 'normal'): CheckersMove | null {
  const L = dkMoves(s);
  if (!L.length) return null;

  if (level === 'easy') {
    return L[Math.floor(Math.random() * L.length)];
  }

  if (level === 'smart') {
    let best: CheckersMove | null = null;
    let bestVal = -1e9;
    const mySide = s.t;

    for (const m of L) {
      const n = dkMake(s, m);
      const replies = dkMoves(n);
      let val: number;
      if (!replies.length) {
        val = 100000;
      } else {
        let worst = 1e9;
        for (const r of replies) {
          const n2 = dkMake(n, r);
          const v2 = dkMoves(n2).length === 0 ? -99000 : dkEval(n2.b, mySide);
          if (v2 < worst) worst = v2;
          if (worst <= bestVal - 10) break;
        }
        val = worst;
      }
      val += Math.random() * 6;
      if (val > bestVal) {
        bestVal = val;
        best = m;
      }
    }
    return best;
  }

  if (Math.random() < 0.2) return L[Math.floor(Math.random() * L.length)];
  const W = s.t === 'w';
  let best: CheckersMove | null = null;
  let bs = -1e9;

  for (const m of L) {
    const n = dkMake(s, m);
    const to = m.path[m.path.length - 1];
    const man = s.b[m.path[0]] === 'P' || s.b[m.path[0]] === 'p';
    let sc =
      m.caps.length * 10 +
      (m.king && man ? 4 : 0) +
      (man ? (W ? 7 - (to >> 3) : to >> 3) * 0.3 : 0);
    if (dkMoves(n).some((r) => r.caps.includes(to))) sc -= 6;
    sc += Math.random() * 3;
    if (sc > bs) {
      bs = sc;
      best = m;
    }
  }
  return best;
}

export function dkBot(s: CheckersState): CheckersMove | null {
  return dkBotLevel(s, 'normal');
}

export function dkMoveLabel(m: CheckersMove): string {
  return m.path.map(dkSQ).join(m.caps.length ? '×' : '→');
}

export function dkCounts(b: string[]): { white: number; black: number } {
  let white = 0;
  let black = 0;
  for (const p of b) {
    if (!p) continue;
    if (dkW(p)) white++;
    else black++;
  }
  return { white, black };
}

export interface CheckersTutorialItem {
  h: string;
  t: string;
  f?: string;
  s?: string;
}

export const DKT: CheckersTutorialItem[] = [
  {
    h: '🎯 Scopul jocului',
    t: 'Dame se joacă pe o tablă de șah, <b>doar pe pătratele închise la culoare</b>. Fiecare jucător are 12 piese. Albul mută primul, apoi mută pe rând. Câștigi când adversarul <b>nu mai are piese</b> sau <b>nu mai poate muta</b>.',
    f: DKS,
  },
  {
    h: '👣 Mutarea simplă',
    t: 'O piesă obișnuită merge un pătrat în diagonală, <b>doar înainte</b>, pe un pătrat liber. Când atingi o piesă în joc, vezi unde poate merge: <b>punctele verzi</b>.',
    f: '8/8/8/8/8/2P5/8/8 w 0',
    s: 'c3',
  },
  {
    h: '⚔️ Capturarea',
    t: 'Dacă o piesă a adversarului este lângă a ta, iar pătratul din spatele ei este liber, o sari și o iei de pe tablă. Piesele obișnuite pot captura și <b>înapoi</b>. Piesa care va fi capturată are un <b>cerc roșu</b>.',
    f: '8/8/8/8/3p4/4P3/8/8 w 0',
    s: 'e3',
  },
  {
    h: '❗ Captura este obligatorie',
    t: 'Dacă ai o captură posibilă, <b>trebuie</b> să o faci. Dacă ai mai multe capturi, alegi tu pe care o faci.',
  },
  {
    h: '🔁 Capturi în lanț',
    t: 'Dacă după o captură poți captura din nou cu aceeași piesă, continui în aceeași mutare. În joc, atingi pe rând pătratele pe care ajungi.',
    f: '8/8/8/8/5p2/8/3p4/2P5 w 0',
    s: 'c1',
  },
  {
    h: '👑 Dama',
    t: 'Când o piesă ajunge pe ultimul rând (cel mai îndepărtat de tine), devine <b>dame</b>. Dama merge oricâte pătrate în diagonală, înainte sau înapoi, iar la capturi poate sări de la distanță.',
    f: '8/8/8/8/3K4/8/8/8 w 0',
    s: 'd4',
  },
  {
    h: '🤝 Remiza',
    t: 'Jocul este remiză dacă jucătorii cad de acord sau dacă mult timp nu se întâmplă nimic: 15 mutări ale fiecărui jucător fără nicio captură și fără mutarea unei piese obișnuite.',
  },
  {
    h: '💡 Sfaturi',
    t: 'Ține piesele grupate. Păstrează cât mai mult timp piesele din rândul de jos, ca să nu primească dame adversarul. Încearcă să ajungi primul la dame. Înainte de fiecare mutare, uită-te dacă adversarul te poate captura.',
  },
];
