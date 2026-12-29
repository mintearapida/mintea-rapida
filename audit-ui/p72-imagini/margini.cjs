// P72 — verificarea marginilor: varianta vs. original redus la aceeași dimensiune (densitate 3x).
// Raportează diferența medie (0–255) pe fâșia de 6 px de margine și în interior.
const sharp = require('/home/user/mintea-rapida/node_modules/sharp');
const fs = require('fs');
const R = '/home/user/mintea-rapida';
const pairs = [
  { orig: 'public/orbit.jpg', var: 'public/orbit-m.webp', W: 567, H: 303 },
  { orig: 'public/orbit.jpg', var: 'public/orbit-t.webp', W: 1083, H: 771 },
  { orig: 'public/tests/citire.webp', var: 'public/tests/citire-448.webp', W: 384, H: 384 },
];
const raw = async (f, W, H) => sharp(f).resize(W, H, { fit: 'fill' }).removeAlpha().raw().toBuffer();
(async () => {
  const out = [];
  for (const p of pairs) {
    const A = await raw(R + '/' + p.orig, p.W, p.H);
    const B = await raw(R + '/' + p.var, p.W, p.H);
    let eS = 0, eN = 0, nS = 0, nN = 0, mx = 0;
    for (let y = 0; y < p.H; y++) for (let x = 0; x < p.W; x++) for (let c = 0; c < 3; c++) {
      const i = (y * p.W + x) * 3 + c; const d = Math.abs(A[i] - B[i]);
      const edge = x < 6 || y < 6 || x >= p.W - 6 || y >= p.H - 6;
      if (edge) { eS += d; nS++; } else { eN += d; nN++; }
      if (d > mx) mx = d;
    }
    const meta = await sharp(R + '/' + p.var).metadata();
    out.push({ varianta: p.var, dimensiuneVerificata: `${p.W}x${p.H}`, alpha: meta.hasAlpha, diferentaMargine: +(eS / nS).toFixed(2), diferentaInterior: +(eN / nN).toFixed(2), diferentaMaxima: mx });
  }
  fs.writeFileSync(R + '/audit-ui/p72-imagini/margini.json', JSON.stringify(out, null, 2));
  console.log(JSON.stringify(out));
})().catch((e) => { console.log('ERR', e.message); process.exit(1); });
