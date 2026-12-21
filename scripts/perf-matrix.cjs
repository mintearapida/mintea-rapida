const chromium = require('@sparticuz/chromium').default ?? require('@sparticuz/chromium');
const { chromium: pw } = require('playwright-core');
const BASEURL = process.argv[2] || 'http://localhost:3000';
const SCREENS = [
  ['home', BASEURL + '/'],
  ['progres', BASEURL + '/progres'],
  ['hub-jocuri', BASEURL + '/jocuri'],
  ['hub-teste', BASEURL + '/teste'],
  ['joc', BASEURL + '/calcul-rapid/2'],
];
(async () => {
  const env = { ...process.env, LD_LIBRARY_PATH: '/tmp/al2023/lib' };
  const browser = await pw.launch({ executablePath: await chromium.executablePath(), args: chromium.args, env });
  for (const [name, url] of SCREENS) {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
    const stats = { img: 0, js: 0, css: 0, font: 0, other: 0, n: 0 };
    page.on('response', async (r) => {
      try {
        const buf = await r.body();
        const t = r.request().resourceType();
        if (t === 'image') stats.img += buf.length;
        else if (t === 'script') stats.js += buf.length;
        else if (t === 'stylesheet') stats.css += buf.length;
        else if (t === 'font') stats.font += buf.length;
        else stats.other += buf.length;
        stats.n++;
      } catch {}
    });
    await page.goto(url, { waitUntil: 'networkidle', timeout: 45000 });
    await page.waitForTimeout(800);
    const kb = (n) => (n / 1024).toFixed(0);
    console.log(`${name}: total≈${kb(stats.img + stats.js + stats.css + stats.font + stats.other)}KB = imagini ${kb(stats.img)}KB + js ${kb(stats.js)}KB + css ${kb(stats.css)}KB + fonte ${kb(stats.font)}KB + alte ${kb(stats.other)}KB (${stats.n} cereri)`);
    await page.close();
  }
  await browser.close();
})();
