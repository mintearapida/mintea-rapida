// Smoke check după P31–P50: rutele principale se încarcă, fără erori din consolă.
import { chromium } from '/home/user/mintea-rapida/node_modules/playwright-core/index.mjs';
const b = await chromium.launch({ executablePath: '/tmp/chr/chromium', headless: true,
  args: ['--no-sandbox', '--disable-dev-shm-usage', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const out = {};
for (const vp of [{ width: 360, height: 740 }, { width: 1366, height: 768 }]) {
  const ctx = await b.newContext({ viewport: vp, locale: 'ro-RO' });
  const p = await ctx.newPage();
  const errors = [];
  p.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
  p.on('console', (m) => { if (m.type() === 'error') errors.push('console: ' + m.text().slice(0, 160)); });
  const res = {};
  for (const path of ['/', '/jocuri', '/cursuri', '/progres']) {
    try {
      const r = await p.goto('http://localhost:3400' + path, { waitUntil: 'networkidle', timeout: 60000 });
      await p.waitForTimeout(400);
      res[path] = { status: r.status(), title: (await p.title()).slice(0, 60) };
    } catch (e) { res[path] = { error: String(e).slice(0, 120) }; }
  }
  await p.screenshot({ path: `audit-ui/p31-50-smoke/home-${vp.width}.png` });
  out[vp.width] = { res, errors: errors.slice(0, 8), errorCount: errors.length };
  await ctx.close();
}
console.log(JSON.stringify(out, null, 1));
await b.close();
