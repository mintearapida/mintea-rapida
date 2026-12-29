// P75 — prima intrare și revenirea în joc: octeți JS noi la fiecare pas (Slow 4G, CPU 4x), navigare din aplicație.
// Pași: / → /jocuri → „Calcul rapid” (1) → înapoi → „Calcul rapid” (2) → /progres (3)
const fs = require('fs');
const path = require('path');
const pw = require('/home/user/mintea-rapida/node_modules/playwright-core');
const sp = require('/tmp/chr/node_modules/@sparticuz/chromium');
(async () => {
  const b = await pw.chromium.launch({ executablePath: await sp.executablePath(), headless: true, args: sp.args });
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true, locale: 'ro-RO' });
  await ctx.addInitScript(`try{localStorage.setItem('mr_lang','ro')}catch(e){}`);
  const p = await ctx.newPage();
  const cdp = await ctx.newCDPSession(p);
  let jsBytes = 0; let jsCount = 0; const seen = new Set();
  const reqs = {};
  cdp.on('Network.requestWillBeSent', (e) => { reqs[e.requestId] = e.request.url; });
  cdp.on('Network.loadingFinished', (e) => { const u = reqs[e.requestId] || ''; if (/\.js(\?|$)/.test(u) && !seen.has(e.requestId)) { seen.add(e.requestId); jsBytes += e.encodedDataLength; jsCount++; } });
  await cdp.send('Network.enable');
  await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: 1.6 * 1024 * 1024 / 8, uploadThroughput: 750 * 1024 / 8 });
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  const step = async (name, fn) => {
    const before = { b: jsBytes, n: jsCount }; const t = Date.now();
    await fn();
    await p.waitForLoadState('networkidle').catch(() => {});
    await p.waitForTimeout(600);
    return { pas: name, jsKBNou: +((jsBytes - before.b) / 1024).toFixed(1), scriptNoi: jsCount - before.n, timpMs: Date.now() - t };
  };
  const rez = [];
  rez.push(await step('acasa (vizita rece)', async () => { await p.goto('http://localhost:3400/', { waitUntil: 'load', timeout: 120000 }); }));
  rez.push(await step('deschide /jocuri', async () => { await p.evaluate(() => { const a = [...document.querySelectorAll('a,button')].find((e) => /Jocuri|jocuri/.test(e.textContent || '')); if (a) a.click(); }); await p.waitForTimeout(800); }));
  rez.push(await step('intrare joc 1: Calcul rapid', async () => { await p.getByText('Calcul rapid', { exact: false }).first().click({ timeout: 15000 }); }));
  rez.push(await step('înapoi din joc', async () => { await p.goBack(); }));
  rez.push(await step('revenire joc 2: Calcul rapid', async () => { await p.getByText('Calcul rapid', { exact: false }).first().click({ timeout: 15000 }); }));
  rez.push(await step('înapoi + deschide /progres (prima intrare)', async () => { await p.goto('http://localhost:3400/progres', { waitUntil: 'load' }); }));
  const finalRez = { conditii: 'Slow 4G + CPU 4x, mobil 390×844; octeți JS noi pe pas (encodedDataLength)', pasi: rez, urlFinal: p.url() };
  fs.writeFileSync(path.join(__dirname, 'intrari-joc-' + (process.argv[2] || 'run') + '.json'), JSON.stringify(finalRez, null, 2));
  console.log(JSON.stringify(finalRez));
  await b.close();
})().catch((e) => { console.log('ERR', e.message.slice(0, 400)); process.exit(1); });
