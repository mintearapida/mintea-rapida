import { chromium } from '/home/user/mintea-rapida/node_modules/playwright-core/index.mjs';
const b = await chromium.launch({ executablePath: '/tmp/chr/chromium', headless: true,
  args: ['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
const routes = (process.env.ROUTES || '/,/jocuri,/cursuri,/teste,/progres,/cont').split(',');
const out = {};
for (const lang of ['ro', 'ru']) {
  const ctx = await b.newContext({ viewport: { width: 320, height: 640 }, locale: lang === 'ro' ? 'ro-RO' : 'ru-RU' });
  await ctx.addInitScript((l) => { try { localStorage.setItem('mr_lang', l); } catch {} }, lang);
  const p = await ctx.newPage();
  for (const r of routes) {
    await p.goto('http://localhost:3400' + r, { waitUntil: 'networkidle', timeout: 60000 });
    await p.waitForTimeout(300);
    const res = await p.evaluate(() => {
      const vis = el => { const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(el).visibility !== 'hidden'; };
      const cut = [];
      for (const el of document.querySelectorAll('body *')) {
        if (!vis(el) || el.closest('[aria-hidden=true]')) continue;
        const cs = getComputedStyle(el);
        const ell = cs.textOverflow === 'ellipsis' && el.scrollWidth > el.clientWidth + 1;
        const clipY = /(hidden|clip)/.test(cs.overflowY) && el.scrollHeight > el.clientHeight + 2 && el.clientHeight > 0 && el.innerText?.trim();
        const clipX = /(hidden|clip)/.test(cs.overflowX) && el.scrollWidth > el.clientWidth + 2 && el.clientWidth > 0 && el.innerText?.trim();
        if (ell || clipY || clipX) cut.push({ k: ell ? 'ellipsis' : clipY ? 'clipY' : 'clipX', t: (el.innerText || '').trim().replace(/\s+/g, ' ').slice(0, 40) });
      }
      return { docOverflowX: document.documentElement.scrollWidth > document.documentElement.clientWidth, cutCount: cut.length, cut: cut.slice(0, 6) };
    });
    out[`${lang} ${r}`] = res;
  }
  await ctx.close();
}
console.log(JSON.stringify(out, null, 1));
await b.close();
