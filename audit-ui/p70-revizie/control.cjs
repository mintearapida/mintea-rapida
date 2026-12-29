// Capturi de control pentru observațiile P70: subsol și pagini legale, RO și RU, 390 px.
const path = require('path');
const pw = require('/home/user/mintea-rapida/node_modules/playwright-core');
const sp = require('/tmp/chr/node_modules/@sparticuz/chromium');
const OUT = path.resolve(__dirname);
(async () => {
  const exe = await sp.executablePath();
  const jobs = [['ro', '/termeni'], ['ru', '/termeni'], ['ru', '/confidentialitate']];
  for (const [lang, route] of jobs) {
    const b = await pw.chromium.launch({ executablePath: exe, headless: true, args: sp.args });
    const p = await (await b.newContext({ viewport: { width: 390, height: 844 } })).newPage();
    await p.goto('http://localhost:3400/', { waitUntil: 'networkidle', timeout: 60000 });
    await p.evaluate((l) => localStorage.setItem('mr_lang', l), lang);
    await p.goto('http://localhost:3400' + route, { waitUntil: 'networkidle', timeout: 60000 });
    await p.waitForTimeout(400);
    const hits = await p.evaluate(() => {
      const t = document.body.innerText;
      return { emailPlaceholder: (t.match(/\[EMAIL DE CONTACT\]/g) || []).length, idno: (t.match(/\[IDNO\]/g) || []).length, adresa: (t.match(/\[ADRESA COMPLETĂ\]/g) || []).length, denumire: (t.match(/\[DENUMIRE[^\]]*\]/g) || []).length };
    });
    const name = `control-${lang}-${route.slice(1)}`;
    await p.screenshot({ path: path.join(OUT, name + '.png'), fullPage: true });
    console.log(name, JSON.stringify(hits));
    await b.close();
  }
  // subsolul paginii principale, RU
  const b = await pw.chromium.launch({ executablePath: exe, headless: true, args: sp.args });
  const p = await (await b.newContext({ viewport: { width: 390, height: 844 } })).newPage();
  await p.goto('http://localhost:3400/', { waitUntil: 'networkidle', timeout: 60000 });
  await p.evaluate(() => localStorage.setItem('mr_lang', 'ru'));
  await p.goto('http://localhost:3400/', { waitUntil: 'networkidle', timeout: 60000 });
  await p.waitForTimeout(400);
  const foot = await p.evaluate(() => { const f = document.querySelector('footer'); return f ? f.innerText.slice(0, 300) : 'NO FOOTER'; });
  console.log('footer ru:', JSON.stringify(foot));
  await p.locator('footer').first().screenshot({ path: path.join(OUT, 'control-ru-footer.png') }).catch((e) => console.log('footer shot err', e.message.slice(0, 120)));
  await b.close();
})().catch((e) => { console.log('ERR', e.message.slice(0, 300)); process.exit(1); });
