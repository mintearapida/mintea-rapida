#!/usr/bin/env node
/**
 * P12 corecții vizuale — pas 1: fundal transparent + decupare strânsă.
 * Pentru fiecare imagine:
 *  1) fundal = culoarea mediană din colțuri; flood-fill din margini
 *     (prag distanță RGB ≤ 45 SAU aproape-alb) → alpha 0;
 *  2) elimină componentele conexe mărunte (< 2,5% din prim-plan) —
 *     scântei, pete, note flotante;
 *  3) bbox pe rest + decupare + obiect la 87,5% din cadru, centrat;
 *  4) rezultat 256×256 WebP (q82, < 25KB).
 * Moduri: public/{pieces,games,levels}/*.webp (în loc) și
 *         gen/{courses,badges,missions}/*.png → public/*.
 */
import { readdirSync, mkdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join, basename } from 'node:path';
import sharp from 'sharp';

const SIZE = 256;
const FILL = 0.875; // obiectul ocupă 87,5% din cadru
const BG_DIST = 45; // distanță RGB față de culoarea fundalului
const SMALL = 0.025; // componente mai mici de 2,5% din prim-plan → eliminate

const DIRS = [
  { src: 'public/pieces', out: 'public/pieces', ext: '.webp' },
  { src: 'public/games', out: 'public/games', ext: '.webp' },
  { src: 'public/levels', out: 'public/levels', ext: '.webp' },
  { src: 'gen/courses', out: 'public/courses', ext: '.png' },
  { src: 'gen/badges', out: 'public/badges', ext: '.png' },
  { src: 'gen/missions', out: 'public/missions', ext: '.png' },
];

function medianCorner(pixels, w, h) {
  // eșantion din cele 4 colțuri (patch 16×16), mediană pe canale
  const cols = [];
  const P = 16;
  const pick = (x0, y0) => {
    for (let y = y0; y < y0 + P; y++)
      for (let x = x0; x < x0 + P; x++) {
        const i = (y * w + x) * 3;
        cols.push([pixels[i], pixels[i + 1], pixels[i + 2]]);
      }
  };
  pick(0, 0);
  pick(w - P, 0);
  pick(0, h - P);
  pick(w - P, h - P);
  const med = (k) => {
    const v = cols.map((c) => c[k]).sort((a, b) => a - b);
    return v[Math.floor(v.length / 2)];
  };
  return [med(0), med(1), med(2)];
}

function dist(r, g, b, bg) {
  const dr = r - bg[0];
  const dg = g - bg[1];
  const db = b - bg[2];
  return Math.sqrt(dr * dr + dg * dg + db * db);
}

async function process(buf) {
    return sharp(buf)
    .flatten({ background: '#ffffff' })
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true })
    .then(async ({ data, info }) => {
      const w = info.width;
      const h = info.height;
      const px = data; // RGB
      const bg = medianCorner(px, w, h);
      const isBg = (i) => {
        const r = px[i];
        const g = px[i + 1];
        const b = px[i + 2];
        // fundal = culoarea din colțuri SAU orice zonă neutră deschisă
        // (alb, off-white, gri de contur al cardului) — subiectul e protejat de conturul navy
        const mx = Math.max(r, g, b);
        const mn = Math.min(r, g, b);
        return dist(r, g, b, bg) <= BG_DIST || (mx - mn <= 30 && mn >= 190);
      };
      // flood-fill din margini (stivă, conectivitate 4)
      const bgMask = new Uint8Array(w * h);
      const stack = [];
      for (let x = 0; x < w; x++) {
        stack.push(x, (h - 1) * w + x);
      }
      for (let y = 0; y < h; y++) {
        stack.push(y * w, y * w + w - 1);
      }
      while (stack.length) {
        const p = stack.pop();
        if (bgMask[p] || !isBg(p * 3)) continue;
        bgMask[p] = 1;
        const x = p % w;
        const y = (p / w) | 0;
        if (x > 0) stack.push(p - 1);
        if (x < w - 1) stack.push(p + 1);
        if (y > 0) stack.push(p - w);
        if (y < h - 1) stack.push(p + w);
      }
      // prim-plan = ne-fundal
      const fg = new Uint8Array(w * h);
      let fgTotal = 0;
      for (let p = 0; p < w * h; p++)
        if (!bgMask[p]) {
          fg[p] = 1;
          fgTotal++;
        }
      // componente conexe; elimină măruntele
      const label = new Int32Array(w * h).fill(-1);
      const compArea = [];
      for (let s = 0; s < w * h; s++) {
        if (!fg[s] || label[s] >= 0) continue;
        const id = compArea.length;
        let area = 0;
        const q = [s];
        label[s] = id;
        while (q.length) {
          const p = q.pop();
          area++;
          const x = p % w;
          const y = (p / w) | 0;
          const nei = [];
          if (x > 0) nei.push(p - 1);
          if (x < w - 1) nei.push(p + 1);
          if (y > 0) nei.push(p - w);
          if (y < h - 1) nei.push(p + w);
          for (const n of nei)
            if (fg[n] && label[n] < 0) {
              label[n] = id;
              q.push(n);
            }
        }
        compArea.push(area);
      }
      let removed = 0;
      const keep = new Uint8Array(w * h);
      let minX = w;
      let minY = h;
      let maxX = -1;
      let maxY = -1;
      for (let p = 0; p < w * h; p++) {
        if (!fg[p]) continue;
        if (compArea[label[p]] < SMALL * fgTotal) {
          removed++;
          continue;
        }
        keep[p] = 1;
        const x = p % w;
        const y = (p / w) | 0;
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
      if (maxX < 0) return { out: null, removed, bbox: 'gol' };
      const bw = maxX - minX + 1;
      const bh = maxY - minY + 1;
      const target = Math.round(SIZE * FILL);
      const scale = Math.min(target / bw, target / bh);
      const nw = Math.max(1, Math.round(bw * scale));
      const nh = Math.max(1, Math.round(bh * scale));
      const rgba = Buffer.alloc(bw * bh * 4);
      for (let y = 0; y < bh; y++)
        for (let x = 0; x < bw; x++) {
          const p = (minY + y) * w + (minX + x);
          const o = (y * bw + x) * 4;
          const i = p * 3;
          rgba[o] = px[i];
          rgba[o + 1] = px[i + 1];
          rgba[o + 2] = px[i + 2];
          rgba[o + 3] = keep[p] ? 255 : 0;
        }
      const out = await sharp(rgba, { raw: { width: bw, height: bh, channels: 4 } })
        .resize(nw, nh, { kernel: 'lanczos3' })
        .extend({
          top: Math.round((SIZE - nh) / 2),
          bottom: SIZE - nh - Math.round((SIZE - nh) / 2),
          left: Math.round((SIZE - nw) / 2),
          right: SIZE - nw - Math.round((SIZE - nw) / 2),
          background: { r: 0, g: 0, b: 0, alpha: 0 },
        })
        .webp({ quality: 82 })
        .toBuffer();
      return { out, removed, bbox: `${bw}x${bh}` };
    });
}

for (const { src: SRC, out: OUT, ext } of DIRS) {
  mkdirSync(OUT, { recursive: true });
  let files = [];
  try {
    files = readdirSync(SRC).filter((f) => f.endsWith(ext));
  } catch {
    continue;
  }
  for (const f of files) {
    const name = basename(f, ext) + '.webp';
    // în loc: sari peste ieșirile existente (evită resamplări inutile la rerulări)
    if (SRC === OUT && existsSync(join(OUT, name))) continue;
    const input = readFileSync(join(SRC, f));
    const { out, removed, bbox } = await process(input);
    if (!out) continue;
    writeFileSync(join(OUT, name), out);
    const kb = (out.length / 1024).toFixed(1);
    console.log(`${join(OUT, name)} bbox=${bbox} mărunte-eliminate=${removed} ${kb}KB q82`);
  }
}
console.log('GATA');
