// P77 — avertismente de hidratare și erori în consolă, pe rute și limbi (browser cu JavaScript)
const pw = require('/home/user/mintea-rapida/node_modules/playwright-core');
const sp = require('/tmp/chr/node_modules/@sparticuz/chromium');
const rute = ['/', '/calcul-rapid', '/progres'];
const limbi = ['ro', 'ru'];
(async () => {
  const out = [];
  for (const lang of limbi) for (const ruta of rute) {
    const b = await pw.chromium.launch({ executablePath: await sp.executablePath(), headless: true, args: sp.args });
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, locale: lang === 'ro' ? 'ro-RO' : 'ru-RU' });
    await ctx.addInitScript(`try{localStorage.setItem('mr_lang','${lang}')}catch(e){}`);
    const p = await ctx.newPage();
    const probleme = [];
    p.on('console', (m) => { if (['error', 'warning'].includes(m.type())) probleme.push(`${m.type()}: ${m.text().slice(0, 160)}`); });
    p.on('pageerror', (e) => probleme.push('pageerror: ' + e.message.slice(0, 160)));
    await p.goto('http://localhost:3400' + ruta, { waitUntil: 'load', timeout: 120000 });
    await p.waitForTimeout(3500);
    const hid = probleme.filter((x) => /hydrat|did not match|418|423|425|Minified React error #4(18|23|25)/i.test(x));
    out.push({ limba: lang, ruta, titlu: await p.title(), avertismenteHidratare: hid.length, toateProblemele: probleme.length, exemple: probleme.slice(0, 3) });
    await b.close();
  }
  console.log(JSON.stringify(out, null, 1));
})().catch((e) => { console.error('EROARE', e.message); process.exit(1); });
