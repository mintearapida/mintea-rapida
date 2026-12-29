// P70 — titlul paginii și erorile din consolă, RO și RU, pe mai multe rute (după build).
const fs = require('fs'); const path = require('path');
const pw = require('/home/user/mintea-rapida/node_modules/playwright-core');
const sp = require('/tmp/chr/node_modules/@sparticuz/chromium');
(async () => {
  const exe = await sp.executablePath();
  const out = [];
  for (const lang of ['ro', 'ru']) for (const route of ['/', '/progres', '/calcul-rapid', '/termeni', '/teste']) {
    const b = await pw.chromium.launch({ executablePath: exe, headless: true, args: sp.args });
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, locale: lang === 'ro' ? 'ro-RO' : 'ru-RU' });
    await ctx.addInitScript(`try{localStorage.setItem('mr_lang','${lang}')}catch(e){}`);
    const p = await ctx.newPage(); const errs = [];
    p.on('pageerror', (e) => errs.push(e.message.slice(0, 100)));
    p.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errs.push(m.text().slice(0, 100)); });
    await p.goto('http://localhost:3400' + route, { waitUntil: 'networkidle', timeout: 90000 });
    await p.waitForTimeout(1200);
    const r = await p.evaluate(() => ({ title: document.title, desc: (document.querySelector('meta[name="description"]') || {}).content || '', lang: document.documentElement.lang, h1: (document.querySelector('h1') || {}).textContent || '' }));
    out.push({ lang, route, ...r, erori: errs.slice(0, 3) });
    await b.close();
  }
  fs.writeFileSync(path.join(__dirname, 'meta-ru.json'), JSON.stringify(out, null, 2));
  for (const o of out) console.log(o.lang, o.route, '|', o.title.slice(0, 60), '| html', o.lang === undefined ? '' : o.lang, '| h1:', o.h1.slice(0, 30), o.erori.length ? '| ERORI ' + o.erori[0] : '');
})().catch((e) => { console.log('ERR', e.message.slice(0, 300)); process.exit(1); });
