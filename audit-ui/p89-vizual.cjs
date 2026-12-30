// P89 — capturi de referință / comparație. Timp fixat, animații oprite. NU aprobă automat diferențele.
const { chromium } = require('playwright-core');
const fs = require('fs'), crypto = require('crypto'), path = require('path');
const mode = process.argv[2] || 'referinta'; // referinta | comparatie
const dir = 'audit-ui/p89-vizual/' + mode;
fs.mkdirSync(dir, { recursive: true });
const pages = [['acasa', '/'], ['calcul-rapid', '/calcul-rapid'], ['progres', '/progres'], ['teste', '/teste']];
const vps = [['mobil', 390, 844], ['desktop', 1280, 800]];
const langs = ['ro', 'ru'], themes = ['light', 'dark'];
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH, args: require('@sparticuz/chromium').args });
  const report = [];
  for (const [pn, route] of pages) for (const [vn, w, h] of vps) for (const lang of langs) for (const theme of themes) {
    const ctx = await b.newContext({ viewport: { width: w, height: h }, reducedMotion: 'reduce' });
    await ctx.addInitScript(({ lang, theme }) => {
      localStorage.setItem('mr_lang', lang); localStorage.setItem('mr_theme', theme);
    }, { lang, theme });
    const p = await ctx.newPage();
    await p.clock.setFixedTime(new Date('2026-12-19T12:00:00Z'));
    await p.goto('http://localhost:3400' + route, { waitUntil: 'networkidle' });
    await p.addStyleTag({ content: '*,*::before,*::after{animation:none!important;transition:none!important;caret-color:transparent!important}' });
    await p.waitForTimeout(300);
    const file = `${dir}/${pn}-${vn}-${lang}-${theme}.png`;
    const buf = await p.screenshot({ path: file, fullPage: true });
    report.push({ file: path.basename(file), sha256: crypto.createHash('sha256').update(buf).digest('hex') });
    await ctx.close();
  }
  fs.writeFileSync(`${dir}/hashuri.json`, JSON.stringify(report, null, 1));
  console.log('capturi:', report.length);
  await b.close();
})().catch((e) => { console.error('EROARE', e.message.slice(0, 300)); process.exit(1); });
