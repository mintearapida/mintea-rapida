export type Color = 'w' | 'b';

export interface ChessState {
  b: string[];
  t: Color;
  c: string;
  e: number;
  h: number;
  n: number;
}

export interface ChessMove {
  f: number;
  t: number;
  pr?: string;
  dp?: number;
  ep?: number;
  x?: number;
  ca?: 'K' | 'Q' | 'k' | 'q';
}

export type ChessStatus = 'ok' | 'check' | 'mate' | 'stalemate' | 'draw';

export const chGL: Record<string, string> = {
  k: '♚',
  q: '♛',
  r: '♜',
  b: '♝',
  n: '♞',
  p: '♟',
};

export const CHS = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';

export const chSQ = (i: number) => 'abcdefgh'[i & 7] + (8 - (i >> 3));
export const chIX = (name: string) => 'abcdefgh'.indexOf(name[0]) + (8 - +name[1]) * 8;
export const inb = (r: number, f: number) => r >= 0 && r < 8 && f >= 0 && f < 8;

const chN = [
  [-2, -1], [-2, 1], [-1, -2], [-1, 2],
  [1, -2], [1, 2], [2, -1], [2, 1],
];
const chK = [
  [-1, -1], [-1, 0], [-1, 1],
  [0, -1], [0, 1],
  [1, -1], [1, 0], [1, 1],
];
const chD = [
  [-1, -1], [-1, 1], [1, -1], [1, 1],
];
const chR = [
  [-1, 0], [1, 0], [0, -1], [0, 1],
];

export function chParse(fen: string): ChessState {
  const [p, t, c, e, h, n] = fen.split(' ');
  const b: string[] = [];
  for (const ch of p) {
    if (ch === '/') continue;
    if (/\d/.test(ch)) {
      for (let i = 0; i < +ch; i++) b.push('');
    } else {
      b.push(ch);
    }
  }
  return {
    b,
    t: (t === 'b' ? 'b' : 'w') as Color,
    c: !c || c === '-' ? '' : c,
    e: !e || e === '-' ? -1 : chIX(e),
    h: +h || 0,
    n: +n || 1,
  };
}

export function chFenOf(s: ChessState): string {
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
  return `${out} ${s.t} ${s.c || '-'} ${s.e < 0 ? '-' : chSQ(s.e)} ${s.h} ${s.n}`;
}

export function chAtt(b: string[], sq: number, by: Color): boolean {
  if (sq < 0) return false;
  const r = sq >> 3;
  const f = sq & 7;
  const W = by === 'w';
  const own = (p: string) => Boolean(p && (p === p.toUpperCase()) === W);
  const pr = W ? r + 1 : r - 1;
  const pp = W ? 'P' : 'p';

  for (const df of [-1, 1]) {
    if (inb(pr, f + df) && b[pr * 8 + f + df] === pp) return true;
  }
  for (const [dr, df] of chN) {
    if (inb(r + dr, f + df) && b[(r + dr) * 8 + f + df] === (W ? 'N' : 'n')) return true;
  }
  for (const [dr, df] of chK) {
    if (inb(r + dr, f + df) && b[(r + dr) * 8 + f + df] === (W ? 'K' : 'k')) return true;
  }
  for (const [dr, df] of chD) {
    let y = r + dr;
    let x = f + df;
    while (inb(y, x)) {
      const p = b[y * 8 + x];
      if (p) {
        if (own(p) && /[bq]/i.test(p)) return true;
        break;
      }
      y += dr;
      x += df;
    }
  }
  for (const [dr, df] of chR) {
    let y = r + dr;
    let x = f + df;
    while (inb(y, x)) {
      const p = b[y * 8 + x];
      if (p) {
        if (own(p) && /[rq]/i.test(p)) return true;
        break;
      }
      y += dr;
      x += df;
    }
  }
  return false;
}

export function chPseudo(s: ChessState): ChessMove[] {
  const { b, t } = s;
  const W = t === 'w';
  const M: ChessMove[] = [];
  const mine = (p: string) => Boolean(p && (p === p.toUpperCase()) === W);
  const en = (p: string) => Boolean(p && (p === p.toUpperCase()) !== W);

  for (let i = 0; i < 64; i++) {
    const p = b[i];
    if (!mine(p)) continue;
    const r = i >> 3;
    const f = i & 7;
    const k = p.toLowerCase();

    if (k === 'p') {
      const d = W ? -1 : 1;
      const sr = W ? 6 : 1;
      const pr = W ? 0 : 7;
      const add = (to: number, extra: Partial<ChessMove>) => {
        if (to >> 3 === pr) {
          for (const q of ['q', 'r', 'b', 'n']) {
            M.push({ f: i, t: to, pr: q, ...extra });
          }
        } else {
          M.push({ f: i, t: to, ...extra });
        }
      };
      if (inb(r + d, f) && !b[(r + d) * 8 + f]) {
        add((r + d) * 8 + f, {});
        if (r === sr && !b[(r + 2 * d) * 8 + f]) {
          M.push({ f: i, t: (r + 2 * d) * 8 + f, dp: 1 });
        }
      }
      for (const df of [-1, 1]) {
        if (inb(r + d, f + df)) {
          const to = (r + d) * 8 + f + df;
          if (en(b[to])) add(to, { x: 1 });
          else if (to === s.e) M.push({ f: i, t: to, ep: 1, x: 1 });
        }
      }
    } else if (k === 'n' || k === 'k') {
      for (const [dr, df] of k === 'n' ? chN : chK) {
        if (inb(r + dr, f + df)) {
          const to = (r + dr) * 8 + f + df;
          if (!mine(b[to])) M.push({ f: i, t: to, x: b[to] ? 1 : 0 });
        }
      }
    } else {
      const dirs = k === 'b' ? chD : k === 'r' ? chR : [...chD, ...chR];
      for (const [dr, df] of dirs) {
        let y = r + dr;
        let x = f + df;
        while (inb(y, x)) {
          const to = y * 8 + x;
          if (mine(b[to])) break;
          M.push({ f: i, t: to, x: b[to] ? 1 : 0 });
          if (b[to]) break;
          y += dr;
          x += df;
        }
      }
    }
  }
  return M;
}

export function chMake(s: ChessState, m: ChessMove): ChessState {
  const b = s.b.slice();
  const p = b[m.f];
  const W = s.t === 'w';
  const cap = b[m.t];
  let c = s.c;
  let e = -1;

  b[m.t] = m.pr ? (W ? m.pr.toUpperCase() : m.pr) : p;
  b[m.f] = '';

  if (m.ep) b[m.t + (W ? 8 : -8)] = '';
  if (m.ca) {
    const [rf, rt] = { K: [63, 61], Q: [56, 59], k: [7, 5], q: [0, 3] }[m.ca];
    b[rt] = b[rf];
    b[rf] = '';
  }
  if (m.dp) e = (m.f + m.t) / 2;
  if (p === 'K') c = c.replace(/[KQ]/g, '');
  if (p === 'k') c = c.replace(/[kq]/g, '');
  for (const [q, ch] of [
    [63, 'K'],
    [56, 'Q'],
    [7, 'k'],
    [0, 'q'],
  ] as const) {
    if (m.f === q || m.t === q) c = c.replace(ch, '');
  }

  return {
    b,
    t: W ? 'b' : 'w',
    c,
    e,
    h: p.toLowerCase() === 'p' || cap || m.ep ? 0 : s.h + 1,
    n: s.n + (W ? 0 : 1),
  };
}

export function chLegal(s: ChessState): ChessMove[] {
  const W = s.t === 'w';
  const K = W ? 'K' : 'k';
  const opp: Color = W ? 'b' : 'w';
  const out: ChessMove[] = [];

  for (const m of chPseudo(s)) {
    const n = chMake(s, m);
    if (!chAtt(n.b, n.b.indexOf(K), opp)) out.push(m);
  }

  const r = W ? 60 : 4;
  const b = s.b;
  if (b[r] === K && !chAtt(b, r, opp)) {
    if (
      s.c.includes(W ? 'K' : 'k') &&
      !b[r + 1] &&
      !b[r + 2] &&
      b[r + 3] === (W ? 'R' : 'r') &&
      !chAtt(b, r + 1, opp) &&
      !chAtt(b, r + 2, opp)
    ) {
      out.push({ f: r, t: r + 2, ca: W ? 'K' : 'k' });
    }
    if (
      s.c.includes(W ? 'Q' : 'q') &&
      !b[r - 1] &&
      !b[r - 2] &&
      !b[r - 3] &&
      b[r - 4] === (W ? 'R' : 'r') &&
      !chAtt(b, r - 1, opp) &&
      !chAtt(b, r - 2, opp)
    ) {
      out.push({ f: r, t: r - 2, ca: W ? 'Q' : 'q' });
    }
  }
  return out;
}

export function chInsuf(b: string[]): boolean {
  const x = b.filter((p) => p && !/k/i.test(p));
  return x.length === 0 || (x.length === 1 && /[nb]/i.test(x[0]));
}

export function chStatus(s: ChessState, L?: ChessMove[]): ChessStatus {
  const moves = L || chLegal(s);
  const K = s.t === 'w' ? 'K' : 'k';
  const chk = chAtt(s.b, s.b.indexOf(K), s.t === 'w' ? 'b' : 'w');
  if (!moves.length) return chk ? 'mate' : 'stalemate';
  if (s.h >= 100 || chInsuf(s.b)) return 'draw';
  return chk ? 'check' : 'ok';
}

export type BotDifficulty = 'easy' | 'normal' | 'smart';

const chCV: Record<string, number> = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };

const CENTER_SQ = new Set([27, 28, 35, 36]);
const WIDE_CENTER_SQ = new Set([18, 19, 20, 21, 26, 29, 34, 37, 42, 43, 44, 45]);

function chEval(b: string[], side: Color): number {
  let score = 0;
  for (let i = 0; i < 64; i++) {
    const p = b[i];
    if (!p) continue;
    const isW = p === p.toUpperCase();
    const k = p.toLowerCase();
    let v = (chCV[k] || 0) * 100;
    if (CENTER_SQ.has(i) && k !== 'k') v += 18;
    else if (WIDE_CENTER_SQ.has(i) && (k === 'n' || k === 'b' || k === 'p')) v += 8;
    if (k === 'p') {
      const r = i >> 3;
      v += (isW ? 6 - r : r - 1) * 6;
    }
    score += isW ? v : -v;
  }
  return side === 'w' ? score : -score;
}

export function chBotLevel(s: ChessState, level: BotDifficulty = 'normal'): ChessMove | null {
  const L = chLegal(s);
  if (!L.length) return null;

  if (level === 'easy') {
    if (Math.random() < 0.72) {
      return L[Math.floor(Math.random() * L.length)];
    }
    const caps = L.filter((m) => s.b[m.t] || m.ep);
    if (caps.length && Math.random() < 0.5) {
      return caps[Math.floor(Math.random() * caps.length)];
    }
    return L[Math.floor(Math.random() * L.length)];
  }

  if (level === 'smart') {
    let best: ChessMove | null = null;
    let bestVal = -1e9;
    const mySide = s.t;

    for (const m of L) {
      const n = chMake(s, m);
      const replies = chLegal(n);
      let val: number;

      if (!replies.length) {
        const oppK = n.b.indexOf(n.t === 'w' ? 'K' : 'k');
        val = chAtt(n.b, oppK, mySide) ? 100000 : 0;
      } else {
        // 2-ply search with simple alpha-beta pruning
        let worstReply = 1e9;
        for (const r of replies) {
          const n2 = chMake(n, r);
          let v2 = chEval(n2.b, mySide);
          const myK = n2.b.indexOf(mySide === 'w' ? 'K' : 'k');
          if (chAtt(n2.b, myK, n.t) && chLegal(n2).length === 0) {
            v2 = -99000;
          }
          if (v2 < worstReply) worstReply = v2;
          if (worstReply <= bestVal - 12) break;
        }
        val = worstReply + (m.ca ? 28 : 0) + (m.pr === 'q' ? 40 : 0);
      }

      val += Math.random() * 8;
      if (val > bestVal) {
        bestVal = val;
        best = m;
      }
    }
    return best;
  }

  if (Math.random() < 0.2) return L[Math.floor(Math.random() * L.length)];

  let best: ChessMove | null = null;
  let bs = -1e9;

  for (const m of L) {
    const n = chMake(s, m);
    const cap = s.b[m.t] || (m.ep ? 'p' : '');
    const pc = s.b[m.f].toLowerCase();
    let sc = (cap ? chCV[cap.toLowerCase()] * 10 : 0) + (m.pr === 'q' ? 80 : 0);

    if (!chLegal(n).length && chAtt(n.b, n.b.indexOf(n.t === 'w' ? 'K' : 'k'), s.t)) {
      sc += 1000;
    } else if (chAtt(n.b, m.t, n.t)) {
      sc -= chCV[pc] * 9;
    }

    sc += Math.random() * 4;
    if (sc > bs) {
      bs = sc;
      best = m;
    }
  }
  return best;
}

export function chBot(s: ChessState): ChessMove | null {
  return chBotLevel(s, 'normal');
}

export function chMoveLabel(s: ChessState, m: ChessMove): string {
  if (m.ca === 'K' || m.ca === 'k') return 'O-O';
  if (m.ca === 'Q' || m.ca === 'q') return 'O-O-O';
  const p = s.b[m.f];
  const sym = p && p.toLowerCase() !== 'p' ? chGL[p.toLowerCase()] : '';
  const sep = s.b[m.t] || m.ep ? '×' : '→';
  const promo = m.pr ? `=${chGL[m.pr]}` : '';
  return `${sym}${chSQ(m.f)}${sep}${chSQ(m.t)}${promo}`;
}

export interface ChessCaptured {
  whiteLost: string[];
  blackLost: string[];
  diff: number;
}

export function chMaterial(b: string[]): ChessCaptured {
  const startW: Record<string, number> = { q: 1, r: 2, b: 2, n: 2, p: 8 };
  const startB: Record<string, number> = { q: 1, r: 2, b: 2, n: 2, p: 8 };
  let wVal = 0;
  let bVal = 0;
  for (const p of b) {
    if (!p) continue;
    const k = p.toLowerCase();
    if (p === p.toUpperCase()) {
      wVal += chCV[k] || 0;
      if (startW[k] !== undefined && startW[k] > 0) startW[k]--;
    } else {
      bVal += chCV[k] || 0;
      if (startB[k] !== undefined && startB[k] > 0) startB[k]--;
    }
  }
  const order = ['q', 'r', 'b', 'n', 'p'];
  const whiteLost: string[] = [];
  const blackLost: string[] = [];
  for (const k of order) {
    for (let i = 0; i < startW[k]; i++) whiteLost.push(k.toUpperCase());
    for (let i = 0; i < startB[k]; i++) blackLost.push(k);
  }
  return { whiteLost, blackLost, diff: wVal - bVal };
}

export interface ChessTutorialItem {
  h: string;
  t: string;
  f?: string;
  s?: string;
  hl?: string[];
  k?: string;
}

export const CHT: ChessTutorialItem[] = [
  {
    h: '🎯 Scopul jocului',
    t: 'Șahul se joacă în doi: <b>albul</b> și <b>negrul</b>. Albul mută primul, apoi mută pe rând, câte o piesă. Scopul este să dai <b>șah mat</b>: regele adversarului este atacat și nu mai are nicio cale de scăpare.',
    f: CHS,
  },
  {
    h: '♟️ Tabla și piesele',
    t: 'Tabla are 64 de pătrate: 8 linii (numerotate 1–8) și 8 coloane (litere a–h). Fiecare jucător începe cu 16 piese: 8 pioni, 2 turnuri, 2 cai, 2 nebuni, o regină și un rege. Când atingi o piesă în joc, vezi mutările ei: <b>punct verde</b> = pătrat liber, <b>cerc roșu</b> = poți captura.',
  },
  {
    h: '♙ Pionul',
    t: 'Merge înainte un pătrat. Din poziția de start poate merge două pătrate. Nu merge înapoi. <b>Capturează doar în diagonală</b>, un pătrat înainte, și nu poate captura înainte.',
    f: '8/8/8/8/8/3p1p2/4P3/8 w - - 0 1',
    s: 'e2',
  },
  {
    h: '♖ Turnul',
    t: 'Merge oricâte pătrate în linie dreaptă, pe orizontală sau pe verticală. Nu poate sări peste alte piese.',
    f: '8/8/8/8/3R4/8/8/8 w - - 0 1',
    s: 'd4',
  },
  {
    h: '♗ Nebunul',
    t: 'Merge oricâte pătrate în diagonală. Rămâne toată partida pe pătrate de aceeași culoare. Nu poate sări peste alte piese.',
    f: '8/8/8/8/3B4/8/8/8 w - - 0 1',
    s: 'd4',
  },
  {
    h: '♘ Calul',
    t: 'Merge în formă de <b>L</b>: două pătrate într-o direcție și unul într-o parte. Este singura piesă care <b>poate sări</b> peste alte piese.',
    f: '8/8/8/8/3N4/8/8/8 w - - 0 1',
    s: 'd4',
  },
  {
    h: '♕ Regina',
    t: 'Combină turnul și nebunul: oricâte pătrate în linie dreaptă sau în diagonală. Este cea mai puternică piesă.',
    f: '8/8/8/8/3Q4/8/8/8 w - - 0 1',
    s: 'd4',
  },
  {
    h: '♔ Regele',
    t: 'Merge un singur pătrat, în orice direcție. Nu are voie să meargă pe un pătrat atacat de adversar. Este cea mai importantă piesă: dacă nu mai poate scăpa de atac, pierzi jocul.',
    f: '8/8/8/8/3K4/8/8/8 w - - 0 1',
    s: 'd4',
  },
  {
    h: '🏰 Rocada',
    t: 'O mutare specială: regele merge două pătrate spre un turn, iar turnul sare peste el. Se poate face doar dacă regele și turnul nu s-au mișcat încă, între ele nu sunt piese, regele nu este în șah și nu trece prin pătrate atacate.',
    f: '8/8/8/8/8/8/8/R3K2R w KQ - 0 1',
    s: 'e1',
    hl: ['c1', 'g1'],
  },
  {
    h: '↗️ Capturarea „în trecere"',
    t: 'Dacă un pion adversar face un pas dublu și ajunge lângă pionul tău, îl poți captura ca și cum ar fi făcut un singur pas. Se poate face doar în mutarea imediat următoare.',
    f: '8/8/8/3pP3/8/8/8/8 w - d6 0 1',
    s: 'e5',
  },
  {
    h: '👑 Promovarea',
    t: 'Când un pion ajunge pe ultima linie, se transformă într-o piesă la alegere: de obicei regină, dar poți alege și turn, nebun sau cal.',
    f: '8/4P3/8/8/8/8/8/8 w - - 0 1',
    s: 'e7',
  },
  {
    h: '⚠️ Șah, șah mat și pat',
    t: '<b>Șah:</b> regele este atacat. Trebuie să scapi: muți regele, blochezi atacul sau capturezi piesa care atacă. <b>Șah mat:</b> nu mai poți scăpa; jocul se termină și pierzi (în exemplu, regele alb este în șah mat). <b>Pat:</b> nu ești în șah, dar nu ai nicio mutare permisă; jocul este remiză.',
    f: 'rnb1kbnr/pppp1ppp/8/4p3/6Pq/5P2/PPPPP2P/RNBQKBNR w KQkq - 1 3',
    hl: [],
    k: 'e1',
  },
  {
    h: '🤝 Remiza',
    t: 'Jocul se termină la egalitate când: este pat; jucătorii cad de acord; nu mai există suficiente piese pentru mat (de exemplu rege contra rege); au trecut 50 de mutări fără captură și fără mutare de pion.',
  },
  {
    h: '💡 Sfaturi pentru început',
    t: 'Controlează centrul tablei. Scoate cai și nebuni în joc. Fă rocada devreme. Nu lăsa piesele nepăzite. Înainte de fiecare mutare, uită-te ce vrea să facă adversarul.',
  },
];

/**
 * P48 — decizia unui tap pe tablă (fără efecte secundare), folosită și de tap și de
 * tastatură (butoanele pătratelor). Reguli:
 *  - tap pe o destinație legală a piesei selectate → mutare (sau promovare);
 *  - tap pe o piesă proprie → selectează (sau re-selectează) acea piesă;
 *  - orice alt tap (destinație ilegală, pătrat gol, piesă adversă) → anulează
 *    selecția; tabla NU se schimbă.
 */
export type ChessTapDecision<M> =
  | { kind: 'move'; move: M }
  | { kind: 'promo'; move: M }
  | { kind: 'select' }
  | { kind: 'cancel' };

export function chessTapDecision<M extends { f: number; t: number; pr?: unknown }>(
  legal: M[],
  sel: number,
  tapped: number,
  ownPieceAtTapped: boolean,
): ChessTapDecision<M> {
  if (sel >= 0) {
    const ms = legal.filter((m) => m.f === sel && m.t === tapped);
    if (ms.length) {
      return ms[0].pr ? { kind: 'promo', move: ms[0] } : { kind: 'move', move: ms[0] };
    }
  }
  if (ownPieceAtTapped) return { kind: 'select' };
  return { kind: 'cancel' };
}
