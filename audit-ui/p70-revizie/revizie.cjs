// P70 — revizia editorială RO/RU: texte provizorii, chei brute, marcaje rătăcite, linkuri defecte.
// Rulare (server pe :3400): LD_LIBRARY_PATH=/tmp/al2023/lib node audit-ui/p70-revizie/revizie.cjs
const fs = require('fs');
const path = require('path');
const pw = require('/home/user/mintea-rapida/node_modules/playwright-core');
const sp = require('/tmp/chr/node_modules/@sparticuz/chromium');
const OUT = path.resolve(__dirname);
const BASE = 'http://localhost:3400';
const ROUTES = ['/', '/jocuri', '/cursuri', '/teste', '/progres', '/cont', '/termeni', '/confidentialitate'];
const SUSPECT = [/\{[a-zA-Z0-9_]+\}/, /\bundefined\b/, /\bNaN\b/, /\[EMAIL/, /TODO|TBD|FIXME|lorem/i, /\bnull\b/, /\b[a-z]+\.[a-z]+\.[a-z]+\b/, /\?\?\s/, /\bplaceholder\b/i];
(async () => {
  const exe = await sp.executablePath();
  const report = { data: 'run', rute: {}, linkuriDefecte: [] };
  for (const lang of ['ro', 'ru']) {
    const b = await pw.chromium.launch({ executablePath: exe, headless: true, args: sp.args });
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, locale: lang === 'ro' ? 'ro-RO' : 'ru-RU' });
    const p = await ctx.newPage();
    await p.goto(BASE + '/', { waitUntil: 'networkidle', timeout: 60000 });
    await p.evaluate((l) => localStorage.setItem('mr_lang', l), lang);
    for (const route of ROUTES) {
      await p.goto(BASE + route, { waitUntil: 'networkidle', timeout: 60000 }).catch(() => {});
      await p.waitForTimeout(300);
      const data = await p.evaluate(() => {
        const txt = document.body.innerText;
        const links = [...document.querySelectorAll('a[href]')].map((a) => ({ href: a.getAttribute('href'), text: a.textContent.trim().slice(0, 60) }));
        return { txt, links, title: document.title };
      });
      const flagged = [];
      for (const re of SUSPECT) {
        const m = data.txt.match(new RegExp(re.source, re.flags.includes('g') ? re.flags : re.flags + 'g'));
        if (m) flagged.push({ regex: re.source, exemple: [...new Set(m)].slice(0, 5) });
      }
      const ruLatin = lang === 'ru' ? [...new Set((data.txt.match(/[ăâîșțĂÂÎȘȚ][^\n]{0,40}/g) || []))].slice(0, 15) : [];
      report.rute[`${lang}${route}`] = { title: data.title, marcaje: flagged, diacriticeInRU: ruLatin, linkuri: data.links.length };
      if (route === '/') {
        for (const l of data.links) {
          const h = l.href || '';
          if (h === '#' || h === '' || /^javascript:/.test(h)) report.linkuriDefecte.push({ lang, pagina: route, ...l, motiv: 'link gol sau fără destinație' });
        }
      }
      const legalish = data.links.filter((l) => /termeni|confidential/.test(l.href || ''));
      if (route === '/') report.rute[`${lang}${route}`].linkuriLegale = legalish.map((l) => l.href);
      await p.screenshot({ path: path.join(OUT, `${lang}-${route.replace(/\//g, '') || 'home'}.png`), fullPage: false });
    }
    await b.close();
  }
  // verificare a linkurilor interne din pagina principală (răspuns 200)
  const checks = [];
  for (const route of ['/termeni', '/confidentialitate', '/jocuri', '/cursuri', '/teste', '/progres', '/cont']) {
    const r = await fetch(BASE + route).then((x) => x.status).catch((e) => 'eroare ' + e.message);
    checks.push({ route, status: r });
  }
  report.raspunsuriHTTP = checks;
  fs.writeFileSync(path.join(OUT, 'raport-automat.json'), JSON.stringify(report, null, 2));
  console.log(JSON.stringify({ rute: Object.keys(report.rute).length, linkuriDefecte: report.linkuriDefecte.length, http: checks }, null, 0));
})().catch((e) => { console.log('ERR', e.message.slice(0, 400)); process.exit(1); });
