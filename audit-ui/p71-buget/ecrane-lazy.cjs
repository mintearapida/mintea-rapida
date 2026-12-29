// P75 — ecranele încărcate la cerere se randează, fără erori în consolă (RO și RU).
const fs = require('fs'); const path = require('path');
const pw = require('/home/user/mintea-rapida/node_modules/playwright-core');
const sp = require('/tmp/chr/node_modules/@sparticuz/chromium');
(async () => {
  const exe = await sp.executablePath();
  const out = [];
  for (const lang of ['ro', 'ru']) {
    for (const route of ['/progres', '/clasament', '/cont', '/parinte', '/teste', '/calcul-rapid', '/sah', '/duelul-mintii']) {
      const b = await pw.chromium.launch({ executablePath: exe, headless: true, args: sp.args });
      const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, locale: lang === 'ro' ? 'ro-RO' : 'ru-RU' });
      await ctx.addInitScript(`try{localStorage.setItem('mr_lang','${lang}')}catch(e){}`);
      const p = await ctx.newPage(); const errs = [];
      p.on('pageerror', (e) => errs.push(e.message.slice(0, 120)));
      p.on('console', (m) => { if (m.type() === 'error') errs.push(m.text().slice(0, 120)); });
      await p.goto('http://localhost:3400' + route, { waitUntil: 'networkidle', timeout: 90000 }).catch(() => {});
      await p.waitForTimeout(1500);
      const t = await p.evaluate(() => document.body.innerText.trim());
      out.push({ lang, route, caractere: t.length, incarcare: /Se încarcă|Загрузка/.test(t) && t.length < 60, eroriConsola: errs.filter((e) => !/favicon|Failed to load resource: the server responded with a status of (404|401|403)/.test(e)).slice(0, 3), inceput: t.slice(0, 70).replace(/\n/g, ' | ') });
      await b.close();
    }
  }
  fs.writeFileSync(path.join(__dirname, 'ecrane-lazy.json'), JSON.stringify(out, null, 2));
  for (const o of out) console.log(o.lang, o.route, o.caractere, o.incarcare ? 'INCARCARE-BLOCATA' : '', o.eroriConsola.length ? 'ERORI ' + o.eroriConsola[0] : '', '|', o.inceput.slice(0, 50));
})().catch((e) => { console.log('ERR', e.message.slice(0, 300)); process.exit(1); });
