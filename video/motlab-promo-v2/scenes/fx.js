// fx.js — efecte vizuale bogate (script clasic, folosește globalele din lib.js)
function rr(ctx, x, y, w, h, r) {
  r = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
function bgDeep(t, hueA = 20, hueB = 285, hueC = 205) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, `hsl(${hueA},45%,7%)`);
  g.addColorStop(0.55, `hsl(${hueB},50%,11%)`);
  g.addColorStop(1, `hsl(${hueC},45%,6%)`);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  const blobs = [
    [0.25 + 0.10 * Math.sin(t * 0.7), 0.22 + 0.08 * Math.cos(t * 0.5), 0.55, `hsla(${hueA + 10},90%,60%,0.20)`],
    [0.80 + 0.12 * Math.cos(t * 0.6), 0.35 + 0.10 * Math.sin(t * 0.8), 0.50, `hsla(${hueB},85%,62%,0.16)`],
    [0.50 + 0.15 * Math.sin(t * 0.45), 0.85 + 0.08 * Math.cos(t * 0.65), 0.60, `hsla(${hueC + 15},85%,55%,0.14)`],
  ];
  for (const [bx, by, br, col] of blobs) {
    const rg = ctx.createRadialGradient(bx * W, by * H, 0, bx * W, by * H, br * W);
    rg.addColorStop(0, col); rg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = rg; ctx.fillRect(0, 0, W, H);
  }
}
function rays(t, alpha = 0.10) {
  ctx.save();
  ctx.translate(W / 2, -H * 0.15);
  ctx.rotate(Math.sin(t * 0.22) * 0.16);
  for (let i = -3; i <= 3; i++) {
    const a = i * 0.30 + t * 0.05;
    const g = ctx.createLinearGradient(0, 0, 0, H * 1.3);
    g.addColorStop(0, `rgba(255,255,255,${alpha + Math.abs(i) * 0.012})`);
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.save(); ctx.rotate(a);
    ctx.fillStyle = g;
    ctx.fillRect(-60 - i * 8, 0, 120 + i * 14, H * 1.3);
    ctx.restore();
  }
  ctx.restore();
}
function vignette() {
  const v = ctx.createRadialGradient(W / 2, H / 2, H * 0.25, W / 2, H / 2, H * 0.85);
  v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,0.55)');
  ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
}
function sparkles(t, n = 26) {
  for (let i = 0; i < n; i++) {
    const seed = i * 137.5;
    const x = ((seed * 7.3) % 100) / 100 * W;
    const y = (((seed * 3.7) % 100) / 100 * H + t * (18 + (i % 5) * 12)) % H;
    const s = 1.5 + (i % 3);
    const a = 0.18 + 0.32 * Math.abs(Math.sin(t * (0.8 + (i % 4) * 0.3) + i));
    ctx.fillStyle = `rgba(255,255,255,${a})`;
    ctx.beginPath(); ctx.arc(x, y, s, 0, 7); ctx.fill();
  }
}
function sweep(t, period = 4, alpha = 0.10) {
  const p = (t % period) / period;
  const x = -W * 0.4 + p * W * 1.8;
  const g = ctx.createLinearGradient(x, 0, x + W * 0.45, H);
  g.addColorStop(0, 'rgba(255,255,255,0)');
  g.addColorStop(0.5, `rgba(255,255,255,${alpha})`);
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
}
function ringPulse(x, y, r, t, color = '255,196,0', n = 3) {
  for (let i = 0; i < n; i++) {
    const p = ((t * 0.6 + i / n) % 1);
    ctx.strokeStyle = `rgba(${color},${(0.5 * (1 - p)).toFixed(2)})`;
    ctx.lineWidth = 4 + 8 * (1 - p);
    ctx.beginPath(); ctx.arc(x, y, r * (0.75 + p * 0.7), 0, 7); ctx.stroke();
  }
}
// ramă de telefon cu media (frame footage sau imagine)
function phoneFrame(media, x, y, w, h, r = 54, glow = '255,180,60') {
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.55)'; ctx.shadowBlur = 60; ctx.shadowOffsetY = 26;
  ctx.fillStyle = '#0b0b14';
  rr(ctx, x, y, w, h, r); ctx.fill();
  ctx.restore();
  ctx.save();
  rr(ctx, x + 12, y + 12, w - 24, h - 24, r - 16); ctx.clip();
  if (media && media.draw) {
    media.draw(ctx, x + 12, y + 12, w - 24, h - 24);
  } else if (media && media.tagName === 'IMG') {
    ctx.drawImage(media, x + 12, y + 12, w - 24, h - 24);
  } else {
    ctx.fillStyle = '#101020'; ctx.fillRect(x + 12, y + 12, w - 24, h - 24);
  }
  const sg = ctx.createLinearGradient(x, y, x + w, y + h);
  sg.addColorStop(0, 'rgba(255,255,255,0.14)');
  sg.addColorStop(0.28, 'rgba(255,255,255,0.02)');
  sg.addColorStop(0.55, 'rgba(255,255,255,0)');
  ctx.fillStyle = sg; ctx.fillRect(x + 12, y + 12, w - 24, h - 24);
  ctx.restore();
  ctx.lineWidth = 5;
  const fg = ctx.createLinearGradient(x, y, x + w, y + h);
  fg.addColorStop(0, `rgba(${glow},0.9)`);
  fg.addColorStop(0.5, 'rgba(255,255,255,0.85)');
  fg.addColorStop(1, `rgba(${glow},0.9)`);
  ctx.strokeStyle = fg;
  rr(ctx, x + 2.5, y + 2.5, w - 5, h - 5, r); ctx.stroke();
  ctx.lineWidth = 10; ctx.strokeStyle = `rgba(${glow},0.22)`;
  rr(ctx, x - 5, y - 5, w + 10, h + 10, r + 8); ctx.stroke();
}
// card static (imagine), ușor întors
function imgCard(media, x, y, w, h, rot = 0, border = '255,196,0') {
  ctx.save();
  ctx.translate(x + w / 2, y + h / 2); ctx.rotate(rot); ctx.translate(-w / 2, -h / 2);
  ctx.shadowColor = 'rgba(0,0,0,0.5)'; ctx.shadowBlur = 44; ctx.shadowOffsetY = 18;
  ctx.fillStyle = '#0c0c18'; rr(ctx, 0, 0, w, h, 34); ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.save(); rr(ctx, 10, 10, w - 20, h - 20, 26); ctx.clip();
  if (media && media.draw) media.draw(ctx, 10, 10, w - 20, h - 20);
  else if (media && media.tagName === 'IMG') ctx.drawImage(media, 10, 10, w - 20, h - 20);
  const sg = ctx.createLinearGradient(0, 0, w, h);
  sg.addColorStop(0, 'rgba(255,255,255,0.12)'); sg.addColorStop(0.4, 'rgba(255,255,255,0)');
  ctx.fillStyle = sg; ctx.fillRect(10, 10, w - 20, h - 20);
  ctx.restore();
  ctx.lineWidth = 4; ctx.strokeStyle = `rgba(${border},0.75)`;
  rr(ctx, 2, 2, w - 4, h - 4, 32); ctx.stroke();
  ctx.restore();
}
function flashWhite(t, at = 0.55, dur = 0.16) {
  const d = t - at;
  if (d < 0 || d > dur) return;
  const a = Math.sin((d / dur) * Math.PI) * 0.85;
  ctx.fillStyle = `rgba(255,255,255,${a})`; ctx.fillRect(0, 0, W, H);
}
function boltGlow(x, y, s, t, alpha = 1) {
  const jitter = Math.sin(t * 40) * s * 0.06;
  ctx.save();
  ctx.translate(x + jitter, y);
  const g = ctx.createLinearGradient(0, -s, 0, s);
  g.addColorStop(0, `rgba(255,240,180,${alpha})`);
  g.addColorStop(1, `rgba(255,190,60,${alpha * 0.7})`);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(0.12 * s, -s);
  ctx.lineTo(-0.30 * s, 0.06 * s);
  ctx.lineTo(-0.02 * s, 0.06 * s);
  ctx.lineTo(-0.16 * s, s);
  ctx.lineTo(0.32 * s, -0.10 * s);
  ctx.lineTo(0.02 * s, -0.10 * s);
  ctx.closePath(); ctx.fill();
  ctx.restore();
}
