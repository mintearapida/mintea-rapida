// P76 — sondă: butoanele din /calcul-rapid (etichete reale, fără măsurători)
const pw = require('/home/user/mintea-rapida/node_modules/playwright-core');
const sp = require('/tmp/chr/node_modules/@sparticuz/chromium');
(async () => {
  const b = await pw.chromium.launch({ executablePath: await sp.executablePath(), headless: true, args: sp.args });
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, locale: 'ro-RO' });
  await ctx.addInitScript(`try{localStorage.setItem('mr_lang','ro')}catch(e){}`);
  const p = await ctx.newPage();
  await p.goto('http://localhost:3400/calcul-rapid', { waitUntil: 'load', timeout: 120000 });
  await p.waitForTimeout(3000);
  console.log(JSON.stringify(await p.evaluate(() => [...document.querySelectorAll('button')].map(e => (e.textContent||'').trim().slice(0,40)).filter(Boolean)), null, 0));
  await b.close();
})().catch(e => { console.error(e.message); process.exit(1); });
