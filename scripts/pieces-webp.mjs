// P12 — convertor: gen/pieces/*.png → public/pieces/*.webp (256px, <25KB).
import sharp from 'sharp';
import { readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const SRC = 'gen/pieces';
const OUT = 'public/pieces';
for (const f of readdirSync(SRC).filter((f) => f.endsWith('.png'))) {
  const out = join(OUT, f.replace(/\.png$/, '.webp'));
  let q = 82;
  await sharp(join(SRC, f)).resize(256, 256, { fit: 'contain', background: { r: 255, g: 255, b: 255, alpha: 0 } }).webp({ quality: q }).toFile(out);
  while (statSync(out).size > 25 * 1024 && q > 40) {
    q -= 12;
    await sharp(join(SRC, f)).resize(256, 256, { fit: 'contain', background: { r: 255, g: 255, b: 255, alpha: 0 } }).webp({ quality: q }).toFile(out);
  }
  console.log(f, '→', (statSync(out).size / 1024).toFixed(1) + 'KB', 'q' + q);
}
