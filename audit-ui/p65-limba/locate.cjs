const pw = require('/home/user/mintea-rapida/node_modules/playwright-core');
const sp = require('/tmp/chr/node_modules/@sparticuz/chromium');
(async () => {
  const b = await pw.chromium.launch({ executablePath: await sp.executablePath(), headless: true, args: sp.args });
  const p = await (await b.newContext({ viewport: { width: 390, height: 844 } })).newPage();
  await p.goto('http://localhost:3400/', { waitUntil: 'networkidle', timeout: 60000 });
  await p.evaluate(() => localStorage.setItem('mr_lang', 'ru'));
  await p.goto('http://localhost:3400/progres', { waitUntil: 'networkidle', timeout: 60000 });
  await p.waitForTimeout(500);
  const r = await p.evaluate(() => {
    const out = [];
    const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    while (w.nextNode()) if (/Быстрое чтение|Citire rapidă/.test(w.currentNode.textContent)) {
      const el = w.currentNode.parentElement;
      out.push({ tag: el.tagName, cls: el.className.toString().slice(0, 80), html: el.outerHTML.slice(0, 300), parent: el.parentElement.outerHTML.slice(0, 200) });
    }
    return out;
  });
  console.log(JSON.stringify(r, null, 1));
  await b.close();
})().catch((e) => { console.log('ERR', e.message.slice(0, 300)); process.exit(1); });
