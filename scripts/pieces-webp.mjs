// P12 — convertor: gen/pieces/*.png → public/pieces/*.webp (256px, <25KB).
import sharp from 'sharp';
import { readdirSync, statSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';

const DIRS = [
  { src: 'gen/pieces', out: 'public/pieces' },
  { src: 'gen/games', out: 'public/games' },
  { src: 'gen/levels', out: 'public/levels' },
  { src: 'gen/ui', out: 'public/ui' },
];
for (const { src: SRC, out: OUT } of DIRS) {
  try { readdirSync(SRC); } catch { continue; }
  mkdirSync(OUT, { recursive: true });
  for (const f of readdirSync(SRC).filter((f) => f.endsWith('.png'))) {
    const out = join(OUT, f.replace(/\.png$/, '.webp'));
    let q = 82;
    await sharp(join(SRC, f)).resize(256, 256, { fit: 'contain', background: { r: 255, g: 255, b: 255, alpha: 0 } }).webp({ quality: q }).toFile(out);
    while (statSync(out).size > 25 * 1024 && q > 40) {
      q -= 12;
      await sharp(join(SRC, f)).resize(256, 256, { fit: 'contain', background: { r: 255, g: 255, b: 255, alpha: 0 } }).webp({ quality: q }).toFile(out);
    }
    console.log(SRC + '/' + f, '→', (statSync(out).size / 1024).toFixed(1) + 'KB', 'q' + q);
  }
}
