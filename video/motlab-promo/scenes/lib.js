// Promo Mintea Rapidă — kit animat, colorat, energic (app-promo). 1080x1920 (times ?scale=).
const q = new URLSearchParams(location.search), S = parseFloat(q.get('scale') || '1'), W = 1080, H = 1920;
const cv = document.getElementById('c'); cv.width = W * S; cv.height = H * S;
const ctx = cv.getContext('2d');

const VIOLET = '#7c3aed', BLUE = '#2563eb', TEAL = '#06b6d4', PINK = '#ec4899',
  YELLOW = '#fbbf24', GREEN = '#22c55e', ORANGE = '#f97316', INK = '#1b2447', WHITE = '#ffffff';
const FONT = '"Open Sans", system-ui, sans-serif';

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ease = x => 1 - Math.pow(1 - clamp(x), 3);
const easeInOut = x => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const easeOutBack = x => { x = clamp(x); const c = 1.70158; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
const prog = (t, a, b) => clamp((t - a) / (b - a));
const lerp = (a, b, k) => a + (b - a) * k;

function parseCol(c) {
  if (c[0] === '#') return [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];
  return c.replace(/[^\d,.]/g, '').split(',').map(Number);
}
function mix(hex, hex2, k) {
  const [r1, g1, b1] = parseCol(hex), [r2, g2, b2] = parseCol(hex2);
  return `rgb(${Math.round(lerp(r1, r2, k))},${Math.round(lerp(g1, g2, k))},${Math.round(lerp(b1, b2, k))})`;
}

// ——— fundal animat (nu stă niciodată pe loc) ———
function bgGrad(t, c1, c2, c3) {
  const sh = 0.5 + 0.08 * Math.sin(t * 0.9);
  const g = ctx.createLinearGradient(0, 0, W * (1 - sh), H);
  g.addColorStop(0, c1); g.addColorStop(0.55, c2); g.addColorStop(1, c3);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // puncte decorative plutitoare
  for (let i = 0; i < 14; i++) {
    const x = ((i * 263) % W + Math.sin(t * 0.7 + i) * 26 + W) % W;
    const y = ((i * 517) % H + t * 14 * (0.5 + (i % 3) * 0.35)) % H;
    ctx.globalAlpha = 0.10 + 0.06 * Math.sin(t * 1.3 + i * 1.7);
    ctx.fillStyle = i % 2 ? WHITE : YELLOW;
    ctx.beginPath(); ctx.arc(x, y, 7 + (i % 3) * 5, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
}

// ——— confetti ———
const CONF = Array.from({ length: 26 }, (_, i) => ({
  x: (i * 397) % W, sp: 130 + (i % 5) * 55, ph: (i * 1.9) % (Math.PI * 2),
  w: 14 + (i % 4) * 7, h: 9 + (i % 3) * 5, c: [PINK, YELLOW, TEAL, GREEN, ORANGE, WHITE][i % 6],
}));
function confetti(t, alpha = 1) {
  for (const c of CONF) {
    const y = ((t * c.sp + c.ph * 130) % (H + 160)) - 80;
    const x = c.x + Math.sin(t * 1.6 + c.ph) * 34;
    ctx.save(); ctx.globalAlpha = alpha * 0.85;
    ctx.translate(x, y); ctx.rotate(t * 1.8 + c.ph);
    ctx.fillStyle = c.c; ctx.fillRect(-c.w / 2, -c.h / 2, c.w, c.h);
    ctx.restore();
  }
}

// ——— text cu pop (spring) ———
function popText(text, t, t0, x, y, size, color = WHITE, opt = {}) {
  const p = easeOutBack(prog(t, t0, t0 + (opt.dur || 0.45)));
  if (p <= 0) return;
  ctx.save();
  ctx.globalAlpha = Math.min(1, prog(t, t0, t0 + 0.18));
  ctx.translate(x, y); ctx.scale(p, p);
  ctx.font = `${opt.weight || 800} ${size}px ${FONT}`;
  ctx.textAlign = opt.align || 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = color;
  ctx.shadowColor = opt.shadow || 'rgba(20,15,60,0.55)'; ctx.shadowBlur = opt.blur ?? 18;
  if (opt.stroke) { ctx.lineWidth = opt.stroke; ctx.strokeStyle = opt.strokeColor || INK; ctx.strokeText(text, 0, 0); }
  ctx.fillText(text, 0, 0);
  ctx.restore();
}

// ——— pastilă (chip) cu pop ———
function chip(text, t, t0, x, y, bg = WHITE, fg = INK, size = 44) {
  const p = easeOutBack(prog(t, t0, t0 + 0.45));
  if (p <= 0) return;
  ctx.save();
  ctx.globalAlpha = Math.min(1, prog(t, t0, t0 + 0.18));
  ctx.translate(x, y); ctx.scale(p, p);
  ctx.font = `800 ${size}px ${FONT}`; ctx.textBaseline = 'middle'; ctx.textAlign = 'center';
  const w = ctx.measureText(text).width + 84, h = size + 46;
  ctx.shadowColor = 'rgba(20,15,60,0.45)'; ctx.shadowBlur = 22;
  ctx.fillStyle = bg;
  ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, h / 2); ctx.fill();
  ctx.shadowBlur = 0;
  ctx.fillStyle = fg; ctx.fillText(text, 0, 2);
  ctx.restore();
}

// ——— card cu iconiță, intrare zburată ———
function flyCard(t, t0, x, y, w, h, rot, icon, label, accent) {
  const p = easeOutBack(prog(t, t0, t0 + 0.55));
  if (p <= 0) return;
  const float = Math.sin(t * 1.5 + x * 0.01) * 7;
  ctx.save();
  ctx.globalAlpha = Math.min(1, prog(t, t0, t0 + 0.2));
  ctx.translate(x, y + (1 - p) * 180 + float); ctx.rotate(rot * (1 - p) * 2.2);
  ctx.shadowColor = 'rgba(20,15,60,0.5)'; ctx.shadowBlur = 30;
  ctx.fillStyle = WHITE;
  ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, 36); ctx.fill();
  ctx.shadowBlur = 0;
  icon(0, -h * 0.12, w * 0.30, accent);
  ctx.font = `800 ${w * 0.135}px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = INK; ctx.fillText(label, 0, h * 0.30);
  ctx.restore();
}

// ——— iconițe geometrice ———
function icoPuzzle(x, y, s, c) {
  ctx.fillStyle = c;
  ctx.beginPath(); ctx.roundRect(x - s, y - s, s * 2, s * 2, s * 0.35); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.92)';
  ctx.beginPath(); ctx.arc(x + s * 0.72, y - s * 0.2, s * 0.34, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(x - s * 0.25, y + s * 0.72, s * 0.34, 0, Math.PI * 2); ctx.fill();
}
function icoMemory(x, y, s, c) {
  for (const [dx, dy, on] of [[-1, -1, 1], [1, -1, 0], [-1, 1, 0], [1, 1, 1]]) {
    ctx.fillStyle = on ? c : mix(c, '#ffffff', 0.55);
    ctx.beginPath(); ctx.roundRect(x + dx * s * 0.78 - s * 0.62, y + dy * s * 0.78 - s * 0.62, s * 1.24, s * 1.24, s * 0.28); ctx.fill();
  }
}
function icoTimer(x, y, s, c) {
  ctx.strokeStyle = c; ctx.lineWidth = s * 0.22;
  ctx.beginPath(); ctx.arc(x, y + s * 0.15, s * 0.85, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = c;
  ctx.beginPath(); ctx.roundRect(x - s * 0.28, y - s * 1.25, s * 0.56, s * 0.3, s * 0.14); ctx.fill();
  const a = -Math.PI / 2 + (performance.now() / 600) % (Math.PI * 2);
  ctx.lineWidth = s * 0.16; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x, y + s * 0.15); ctx.lineTo(x + Math.cos(a) * s * 0.55, y + s * 0.15 + Math.sin(a) * s * 0.55); ctx.stroke();
}
function icoTrophy(x, y, s, c) {
  ctx.fillStyle = c;
  ctx.beginPath(); ctx.roundRect(x - s * 0.62, y - s, s * 1.24, s * 1.1, s * 0.3); ctx.fill();
  ctx.beginPath(); ctx.arc(x - s * 0.75, y - s * 0.55, s * 0.42, Math.PI * 0.5, Math.PI * 1.5); ctx.fill();
  ctx.beginPath(); ctx.arc(x + s * 0.75, y - s * 0.55, s * 0.42, Math.PI * 1.5, Math.PI * 0.5); ctx.fill();
  ctx.beginPath(); ctx.roundRect(x - s * 0.18, y + s * 0.1, s * 0.36, s * 0.55, s * 0.12); ctx.fill();
  ctx.beginPath(); ctx.roundRect(x - s * 0.55, y + s * 0.6, s * 1.1, s * 0.32, s * 0.14); ctx.fill();
}
function icoBook(x, y, s, c) {
  ctx.fillStyle = c;
  ctx.beginPath(); ctx.roundRect(x - s, y - s * 0.75, s * 2, s * 1.5, s * 0.2); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.92)';
  ctx.beginPath(); ctx.roundRect(x - s * 0.78, y - s * 0.5, s * 0.7, s * 1.0, s * 0.12); ctx.fill();
  ctx.beginPath(); ctx.roundRect(x + s * 0.08, y - s * 0.5, s * 0.7, s * 1.0, s * 0.12); ctx.fill();
}
function icoBlocks(x, y, s, c) {
  for (const [dx, dy, ch] of [[-1, 0.35, 'A'], [0, -0.45, 'B'], [1, 0.35, 'C']]) {
    ctx.fillStyle = dy < 0 ? c : mix(c, '#ffffff', 0.28);
    ctx.beginPath(); ctx.roundRect(x + dx * s * 1.02 - s * 0.5, y + dy * s - s * 0.5, s, s, s * 0.22); ctx.fill();
    ctx.fillStyle = WHITE; ctx.font = `800 ${s * 0.62}px ${FONT}`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(ch, x + dx * s * 1.02, y + dy * s + s * 0.03);
  }
}
function lightning(x, y, s, alpha = 1) {
  ctx.save(); ctx.globalAlpha = alpha;
  ctx.fillStyle = YELLOW;
  ctx.shadowColor = '#fff7d6'; ctx.shadowBlur = 40;
  ctx.beginPath();
  ctx.moveTo(x + s * 0.28, y - s); ctx.lineTo(x - s * 0.42, y + s * 0.12); ctx.lineTo(x - s * 0.02, y + s * 0.12);
  ctx.lineTo(x - s * 0.3, y + s); ctx.lineTo(x + s * 0.45, y - s * 0.16); ctx.lineTo(x + s * 0.02, y - s * 0.16);
  ctx.closePath(); ctx.fill();
  ctx.restore();
}

// ——— buton CTA cu apăsare + ripple ———
function ctaButton(text, t, t0, x, y, w, h) {
  const p = easeOutBack(prog(t, t0, t0 + 0.5));
  if (p <= 0) return;
  const press = Math.sin(Math.min(Math.PI, prog(t, t0 + 0.75, t0 + 1.05) * Math.PI));
  const sc = p * (1 - press * 0.05);
  ctx.save();
  ctx.translate(x, y); ctx.scale(sc, sc);
  // ripple
  const rp = prog(t, t0 + 0.75, t0 + 1.35);
  if (rp > 0 && rp < 1) {
    ctx.globalAlpha = 0.5 * (1 - rp);
    ctx.strokeStyle = WHITE; ctx.lineWidth = 10;
    ctx.beginPath(); ctx.arc(0, 0, (w / 2) * (1 + rp * 0.55), 0, Math.PI * 2); ctx.stroke();
    ctx.globalAlpha = 1;
  }
  ctx.shadowColor = 'rgba(20,15,60,0.5)'; ctx.shadowBlur = 30;
  const g = ctx.createLinearGradient(0, -h / 2, 0, h / 2);
  g.addColorStop(0, '#ff7a45'); g.addColorStop(1, '#f43f5e');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, h / 2); ctx.fill();
  ctx.shadowBlur = 0;
  ctx.font = `800 ${h * 0.42}px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = WHITE; ctx.fillText(text, 0, 2);
  ctx.restore();
}

function scene(total, draw) {
  window.TOTAL = total;
  window.renderAt = t => { ctx.setTransform(S, 0, 0, S, 0, 0); ctx.globalAlpha = 1; draw(t); };
  window.ready = document.fonts.ready.then(() => window.renderAt(parseFloat(q.get('t') || '0')));
}
