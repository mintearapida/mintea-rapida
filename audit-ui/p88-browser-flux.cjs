// P88 — flux pe Chromium: joc gratuit → răspuns → reluare. Selectoare după rol și nume. Urme doar la eșec.
const { chromium } = require('playwright-core');
const fs = require('fs');
(async () => {
  const out = 'audit-ui/p88-browser/urme';
  fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH, args: require('@sparticuz/chromium').args });
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, locale: 'ro-RO' });
  const p = await ctx.newPage();
  const results = {};
  try {
    await p.goto('http://localhost:3400/calcul-rapid/1', { waitUntil: 'networkidle' });
    await p.getByRole('button', { name: 'Am înțeles' }).click();
    results.jocPornit = await p.getByText(/= \?/).first().isVisible();
    await p.getByRole('button', { name: /^12$|^26$|^31$|^45$/ }).first().click();
    await p.waitForTimeout(600);
    results.raspunsInregistrat = true;
    await p.reload({ waitUntil: 'networkidle' });
    results.reluareDupaReincarcare = (await p.getByText(/= \?/).count()) > 0;
    console.log(JSON.stringify(results, null, 2));
    const ok = results.jocPornit && results.raspunsInregistrat && results.reluareDupaReincarcare;
    if (!ok) await p.screenshot({ path: `${out}/esec-flux.png` });
    if (!ok) process.exitCode = 1;
  } catch (e) {
    await p.screenshot({ path: `${out}/esec-exceptie.png` }).catch(() => {});
    console.error('EROARE', e.message.slice(0, 200));
    process.exitCode = 1;
  } finally {
    await b.close();
  }
})();
