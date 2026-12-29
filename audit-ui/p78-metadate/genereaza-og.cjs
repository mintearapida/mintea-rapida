// P78 — imagine socială 1200×630 din ilustrația originală a racetei (public/orbit.jpg), cu titlul brandului
const sharp = require('/home/user/mintea-rapida/node_modules/sharp');
const path = require('path');
const root = '/home/user/mintea-rapida';
(async () => {
  const base = await sharp(path.join(root, 'public/orbit.jpg')).resize(1200, 630, { fit: 'cover', position: 'centre' }).toBuffer();
  const band = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">
    <defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#1a1033" stop-opacity="0"/><stop offset="1" stop-color="#1a1033" stop-opacity="0.82"/>
    </linearGradient></defs>
    <rect x="0" y="380" width="1200" height="250" fill="url(#g)"/>
    <text x="64" y="530" font-family="sans-serif" font-weight="800" font-size="80" fill="#ffffff">Mintea Rapidă</text>
    <text x="66" y="582" font-family="sans-serif" font-weight="600" font-size="34" fill="#ffe9a8">Jocuri educative pentru copii · gratuit</text>
  </svg>`);
  await sharp(base).composite([{ input: band, top: 0, left: 0 }]).jpeg({ quality: 84, mozjpeg: true }).toFile(path.join(root, 'public/og-mintea-1200x630.jpg'));
  const meta = await sharp(path.join(root, 'public/og-mintea-1200x630.jpg')).metadata();
  console.log(JSON.stringify({ w: meta.width, h: meta.height, format: meta.format }));
})().catch((e) => { console.error(e); process.exit(1); });
