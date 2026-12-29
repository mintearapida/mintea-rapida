// P72 — variante WebP după spațiul real. Originalele nu se modifică.
const sharp = require('/home/user/mintea-rapida/node_modules/sharp');
const fs = require('fs');
const path = require('path');
const R = '/home/user/mintea-rapida';
const jobs = [
  { src: 'public/orbit.jpg', out: 'public/orbit-m.webp', w: 720, q: 80 },
  { src: 'public/orbit.jpg', out: 'public/orbit-t.webp', w: 1100, q: 80 },
  { src: 'public/orbit.jpg', out: 'public/orbit-d.webp', w: 1600, q: 80 },
  { src: 'public/tests/citire.webp', out: 'public/tests/citire-448.webp', w: 448, q: 82 },
];
(async () => {
  const rows = [];
  for (const j of jobs) {
    const srcPath = path.join(R, j.src), outPath = path.join(R, j.out);
    const info = await sharp(srcPath).resize({ width: j.w, withoutEnlargement: true }).webp({ quality: j.q, effort: 5 }).toFile(outPath);
    const srcKB = fs.statSync(srcPath).size / 1024, outKB = fs.statSync(outPath).size / 1024;
    rows.push({ fisier: j.out, sursa: j.src, latime: info.width, inaltime: info.height, sursaKB: +srcKB.toFixed(1), varianteKB: +outKB.toFixed(1), reducere: +(100 * (1 - outKB / srcKB)).toFixed(1) });
  }
  fs.writeFileSync(path.join(R, 'audit-ui/p72-imagini/variante.json'), JSON.stringify(rows, null, 2));
  console.log(JSON.stringify(rows));
})().catch((e) => { console.log('ERR', e.message); process.exit(1); });
