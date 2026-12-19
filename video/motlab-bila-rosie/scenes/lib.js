// Shared by the Bila Roșie scenes: 1080x1920 canvas (times ?scale=), page contract.
// Culorile, silueta și ancorele sunt copiate din joc (redBall.ts / redBallMode.tsx).
const q = new URLSearchParams(location.search), S = parseFloat(q.get('scale') || '1'), W = 1080, H = 1920;
const cv = document.getElementById('c'); cv.width = W * S; cv.height = H * S;
const ctx = cv.getContext('2d');

const TARGET = '#e23b48', CAMO = '#5b4fc4', GOLD = '#ffd166';
const FONT = '"Open Sans", system-ui, sans-serif';
const WHITE = '#f4f6ff';

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ease = x => 1 - Math.pow(1 - clamp(x), 3);
const easeInOut = x => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const prog = (t, a, b) => clamp((t - a) / (b - a));
const lerp = (a, b, k) => a + (b - a) * k;

function parseCol(c) {
  if (c[0] === '#') return [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];
  return c.replace(/[^\d,.]/g, '').split(',').map(Number); // rgb(r,g,b)
}
function mix(hex, hex2, k) {
  const [r1, g1, b1] = parseCol(hex), [r2, g2, b2] = parseCol(hex2);
  return `rgb(${Math.round(lerp(r1, r2, k))},${Math.round(lerp(g1, g2, k))},${Math.round(lerp(b1, b2, k))})`;
}

// ——— scena de noapte ———
const STARS = [[0.12, 0.10], [0.82, 0.14], [0.70, 0.055], [0.24, 0.22], [0.90, 0.375], [0.08, 0.40]];
function bg(t) {
  const g = ctx.createRadialGradient(W * 0.5, -60, 60, W * 0.5, H * 0.18, H * 1.02);
  g.addColorStop(0, '#2a3568'); g.addColorStop(0.55, '#1b2447'); g.addColorStop(1, '#141c3a');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  STARS.forEach((s, i) => {
    ctx.globalAlpha = 0.35 + 0.4 * (0.5 + 0.5 * Math.sin(t * 1.5 + i * 1.9));
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(s[0] * W, s[1] * H, 3.4, 0, Math.PI * 2); ctx.fill();
  });
  ctx.globalAlpha = 1;
}

// ——— silueta neon (aceleași path-uri ca în joc, viewBox 0..100) ———
const FIG = { x: 540, y: 1010, u: 8.4 };
const ANCH = [[50, 13], [35, 37], [65, 37], [50, 53], [27, 57], [74, 57]]; // cap, umăr st, umăr dr, burtă, mână st, mână dr
const anch = i => [FIG.x + (ANCH[i][0] - 50) * FIG.u, FIG.y + (ANCH[i][1] - 50) * FIG.u];

function figure(t, alpha = 1) {
  const pulse = 0.5 + 0.5 * Math.sin(t * 1.1);
  ctx.save();
  ctx.translate(FIG.x, FIG.y); ctx.scale(FIG.u, FIG.u); ctx.translate(-50, -50);
  ctx.globalAlpha = alpha;
  ctx.lineWidth = 1.7; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const gr = ctx.createLinearGradient(0, 18, 0, 92);
  gr.addColorStop(0, '#8b5cf6'); gr.addColorStop(1, '#5b4fc4');
  ctx.strokeStyle = gr;
  ctx.shadowColor = '#8b5cf6'; ctx.shadowBlur = 0.9 + pulse * 0.5;
  const paths = [
    'M42 23 L58 23 Q64 23 64 30 L64 52 Q64 56 60 56 L40 56 Q36 56 36 52 L36 30 Q36 23 42 23 Z',
    'M36 30 L28 40 Q25 43 26 47 L28 55', 'M64 30 L72 40 Q75 43 74 47 L72 55',
    'M43 56 L41 88', 'M57 56 L59 88',
  ];
  ctx.fillStyle = 'rgba(139,92,246,0.07)';
  for (const d of paths) { const p = new Path2D(d); if (d[1] === '4') ctx.fill(p); ctx.stroke(p); }
  ctx.restore();
}

// ——— bile ———
function ball(x, y, r, color, glow = 1) {
  ctx.save();
  ctx.shadowColor = color; ctx.shadowBlur = r * (0.9 + glow * 0.7);
  const g = ctx.createRadialGradient(x - r * 0.38, y - r * 0.42, r * 0.12, x, y, r);
  g.addColorStop(0, mix(color, '#ffffff', 0.45));
  g.addColorStop(0.72, color);
  g.addColorStop(1, mix(color, '#0b0e22', 0.42));
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function goldRing(x, y, r, alpha, spin = 0) {
  ctx.save(); ctx.globalAlpha = alpha;
  ctx.strokeStyle = GOLD; ctx.lineWidth = 7;
  ctx.shadowColor = GOLD; ctx.shadowBlur = 26;
  ctx.setLineDash([r * 0.5, r * 0.26]); ctx.lineDashOffset = spin;
  ctx.beginPath(); ctx.arc(x, y, r + 18, 0, Math.PI * 2); ctx.stroke();
  ctx.restore();
}

// ——— simulare schimburi: slots0[ancoră] = minge; swaps [{t,a,b,dur?}] ———
function simSlots(t, slots0, swaps, defDur = 0.55) {
  const slots = slots0.slice(); const anim = [];
  for (const s of swaps) {
    const d = s.dur || defDur;
    if (t >= s.t + d) { const tmp = slots[s.a]; slots[s.a] = slots[s.b]; slots[s.b] = tmp; }
    else if (t > s.t) anim.push({ a: s.a, b: s.b, k: easeInOut(prog(t, s.t, s.t + d)) });
  }
  return { slots, anim };
}

// Poziția pe arc între două ancore.
function arcPos(a, b, k) {
  const [x0, y0] = anch(a), [x1, y1] = anch(b);
  const mx = (x0 + x1) / 2, my = (y0 + y1) / 2 - 120, u = 1 - k;
  return [u * u * x0 + 2 * u * k * mx + k * k * x1, u * u * y0 + 2 * u * k * my + k * k * y1];
}

// Poziția curentă a unei bile (urmează schimburile).
function ballPos(t, slots0, swaps, ballIdx, defDur = 0.55) {
  const { slots, anim } = simSlots(t, slots0, swaps, defDur);
  for (const an of anim) {
    if (slots[an.a] === ballIdx) return arcPos(an.a, an.b, an.k);
    if (slots[an.b] === ballIdx) return arcPos(an.a, an.b, 1 - an.k);
  }
  for (const [a, b] of slots.entries()) if (b === ballIdx) return anch(a);
  return anch(0);
}

// Desenează bilele cu schimburi active (arc + dâre de mișcare).
function drawBalls(t, slots0, swaps, colorOf, radius = 46, opts = {}) {
  const { slots, anim } = simSlots(t, slots0, swaps, opts.dur);
  const moving = new Set();
  for (const an of anim) { moving.add(an.a); moving.add(an.b); }
  for (const [a, ballIdx] of slots.entries()) {
    if (moving.has(a) || ballIdx == null) continue;
    const [x, y] = anch(a);
    ball(x, y + Math.sin(t * 1.7 + a * 1.3) * 4, radius, colorOf(ballIdx), opts.glow ?? 1);
  }
  for (const an of anim) {
    for (const [ballIdx, col, k] of [[slots[an.a], colorOf(slots[an.a]), an.k], [slots[an.b], colorOf(slots[an.b]), 1 - an.k]]) {
      for (let g = 1; g <= 3; g++) { // dâră de mișcare
        const [gx, gy] = arcPos(an.a, an.b, clamp(k - g * 0.07));
        ctx.globalAlpha = 0.16 / g;
        ball(gx, gy, radius, col, 0);
      }
      ctx.globalAlpha = 1;
      const [px, py] = arcPos(an.a, an.b, k);
      ball(px, py, radius, col, 1);
    }
  }
}

// ——— text ———
function caption(text, y, t, t0, size = 52, color = WHITE) {
  const p = ease(prog(t, t0, t0 + 0.55));
  if (p <= 0) return;
  ctx.save(); ctx.globalAlpha = p;
  ctx.font = `700 ${size}px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.shadowColor = 'rgba(10,12,30,0.85)'; ctx.shadowBlur = 18;
  ctx.fillStyle = color;
  ctx.fillText(text, W / 2, y + (1 - p) * 26);
  ctx.restore();
}

function riseText(word, t, t0, x, y, size, color = WHITE, gap = 0.06) {
  ctx.save();
  ctx.font = `800 ${size}px ${FONT}`; ctx.textBaseline = 'alphabetic';
  const width = ctx.measureText(word).width; let cx = x - width / 2;
  for (const [i, ch] of [...word].entries()) {
    const p = ease(prog(t, t0 + i * gap, t0 + 0.6 + i * gap));
    ctx.globalAlpha = p; ctx.fillStyle = color;
    ctx.shadowColor = 'rgba(10,12,30,0.8)'; ctx.shadowBlur = 16;
    ctx.fillText(ch, cx, y + (1 - p) * 42);
    cx += ctx.measureText(ch).width;
  }
  ctx.restore();
}

function vignette(alpha = 0.5) {
  const g = ctx.createRadialGradient(W / 2, H / 2, H * 0.28, W / 2, H / 2, H * 0.72);
  g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(6,8,20,${alpha})`);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
}

function scene(total, draw) {
  window.TOTAL = total;
  window.renderAt = t => { ctx.setTransform(S, 0, 0, S, 0, 0); ctx.globalAlpha = 1; draw(t); };
  window.ready = document.fonts.ready.then(() => window.renderAt(parseFloat(q.get('t') || '0')));
}
