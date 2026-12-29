// P65 — comutarea limbii din meniul de pe pagina principală (buton RO → Русский).
// Necesită serverul pe :3400. Rulare: LD_LIBRARY_PATH=/tmp/al2023/lib node audit-ui/p65-limba/p65.cjs
const pw = require('/home/user/mintea-rapida/node_modules/playwright-core');
const sp = require('/tmp/chr/node_modules/@sparticuz/chromium');
const SNAP = () => ({ progress: localStorage.getItem('mr_progress'), best: localStorage.getItem('mr_best'), prefs: localStorage.getItem('mr_prefs') });
(async () => {
  const b = await pw.chromium.launch({ executablePath: await sp.executablePath(), headless: true, args: sp.args });
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, locale: 'ro-RO' });
  const p = await ctx.newPage();
  const out = {};
  await p.goto('http://localhost:3400/', { waitUntil: 'networkidle', timeout: 60000 });
  await p.evaluate(() => { localStorage.setItem('mr_progress', JSON.stringify({ test: 'keep-me', stars: 7 })); localStorage.setItem('mr_best', JSON.stringify({ calc_1: 12 })); });
  await p.reload({ waitUntil: 'networkidle' });
  const before = await p.evaluate(SNAP);
  out.langInitial = await p.evaluate(() => document.documentElement.lang);
  await p.locator('.utilities button').filter({ hasText: /^RO/ }).first().click();
  await p.getByRole('button', { name: 'Русский' }).click();
  await p.waitForTimeout(500);
  out.langAfterSwitch = await p.evaluate(() => document.documentElement.lang);
  out.mrLang = await p.evaluate(() => localStorage.getItem('mr_lang'));
  out.heroTitleRU = await p.evaluate(() => document.querySelector('h1')?.textContent?.trim());
  out.progressUnchanged = JSON.stringify(await p.evaluate(SNAP)) === JSON.stringify(before);
  await p.reload({ waitUntil: 'networkidle' });
  out.langAfterReload = await p.evaluate(() => document.documentElement.lang);
  out.heroTitleAfterReload = await p.evaluate(() => document.querySelector('h1')?.textContent?.trim());
  out.progressAfterReload = JSON.stringify(await p.evaluate(SNAP)) === JSON.stringify(before);
  // comutatorul din ecranul de autentificare (aria-label)
  await p.locator('.utilities button').filter({ hasText: /^RU/ }).first().click();
  await p.getByRole('button', { name: 'Română' }).click();
  await p.waitForTimeout(300);
  out.backToRO = await p.evaluate(() => document.documentElement.lang);
  console.log(JSON.stringify(out, null, 1));
  await b.close();
})().catch(e => { console.log('ERR', e.message.slice(0, 400)); process.exit(1); });
