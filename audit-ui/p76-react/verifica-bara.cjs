// P76 — verificare funcțională: bara de timp scade, secunda afișată scade, butoanele răspund
const pw = require('/home/user/mintea-rapida/node_modules/playwright-core');
const sp = require('/tmp/chr/node_modules/@sparticuz/chromium');
(async () => {
  const b = await pw.chromium.launch({ executablePath: await sp.executablePath(), headless: true, args: sp.args });
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, locale: 'ro-RO' });
  await ctx.addInitScript(`try{localStorage.setItem('mr_lang','ro')}catch(e){}`);
  const p = await ctx.newPage();
  await p.goto('http://localhost:3400/calcul-rapid', { waitUntil: 'load', timeout: 120000 });
  await p.getByRole('button', { name: /Mediu/ }).first().click();
  await p.getByRole('button', { name: 'Am înțeles' }).click();
  await p.waitForTimeout(4500);
  const lectura = () => p.evaluate(() => ({ bara: document.querySelector('.timebar-fill')?.style.clipPath, text: [...document.querySelectorAll('span')].map(s => s.textContent).find(t => /^\d+s$/.test(t || '')) }));
  const r = [];
  r.push(['t0', await lectura()]);
  await p.waitForTimeout(4000);
  r.push(['t+4s', await lectura()]);
  const nums = p.locator('button').filter({ hasText: /^-?\d+$/ });
  await nums.first().click();
  await p.waitForTimeout(900);
  r.push(['dupa-raspuns', await lectura()]);
  console.log(JSON.stringify(r));
  await b.close();
})().catch(e => { console.error('EROARE', e.message); process.exit(1); });
