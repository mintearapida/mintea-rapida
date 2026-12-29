// P65 — caută în modul RU texte vizibile cu diacritice românești (șiruri netraduse).
// Rulare: LD_LIBRARY_PATH=/tmp/al2023/lib node audit-ui/p65-limba/amestec.cjs
const pw = require('/home/user/mintea-rapida/node_modules/playwright-core');
const sp = require('/tmp/chr/node_modules/@sparticuz/chromium');
(async () => {
  const b = await pw.chromium.launch({ executablePath: await sp.executablePath(), headless: true, args: sp.args });
  const p = await (await b.newContext({ viewport: { width: 390, height: 844 }, locale: 'ru-RU' })).newPage();
  await p.goto('http://localhost:3400/', { waitUntil: 'networkidle', timeout: 60000 });
  await p.evaluate(() => localStorage.setItem('mr_lang', 'ru'));
  const found = {};
  for (const route of ['/', '/jocuri', '/cursuri', '/teste', '/progres', '/cont']) {
    await p.goto('http://localhost:3400' + route, { waitUntil: 'networkidle', timeout: 60000 }).catch(() => {});
    await p.waitForTimeout(400);
    const texts = await p.evaluate(() => {
      const out = new Set();
      const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      let n; while ((n = w.nextNode())) { const t = n.textContent.trim(); if (t.length > 2 && /[ăâîșțĂÂÎȘȚ]/.test(t) && n.parentElement && n.parentElement.offsetParent !== null) out.add(t.slice(0, 120)); }
      return [...out];
    });
    if (texts.length) found[route] = texts;
  }
  console.log(JSON.stringify(found, null, 1));
  await b.close();
})().catch(e => { console.log('ERR', e.message.slice(0, 300)); process.exit(1); });
