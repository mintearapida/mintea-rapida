import { chromium } from '/home/user/mintea-rapida/node_modules/playwright-core/index.mjs';
const b = await chromium.launch({ executablePath: '/tmp/chr/chromium', headless: true,
  args: ['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
const routes = (process.env.ROUTES || '/,/jocuri,/progres,/cont,/teste').split(',');
const out = {};
const ctx = await b.newContext({ viewport: { width: 1366, height: 768 }, locale: 'ro-RO' });
const p = await ctx.newPage();
const scan = () => p.evaluate(() => {
  const parse = s => { const m = s.match(/rgba?\(([^)]+)\)/); if (!m) return null; const v = m[1].split(/[ ,\/]+/).filter(Boolean).map(Number); return [v[0], v[1], v[2], v.length > 3 ? v[3] : 1]; };
  const over = (top, bot) => { const a = top[3]; return [top[0] * a + bot[0] * (1 - a), top[1] * a + bot[1] * (1 - a), top[2] * a + bot[2] * (1 - a), 1]; };
  const lum = c => { const f = x => { x /= 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); }; return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]); };
  let imgFlag = false; const bgOf = el => { const chain = []; let e = el; while (e) { const cs = getComputedStyle(e); if (cs.backgroundImage && cs.backgroundImage !== 'none') imgFlag = true; const c = parse(cs.backgroundColor); if (c && c[3] > 0) chain.push(c); e = e.parentElement; } let base = [255, 255, 255, 1]; for (let i = chain.length - 1; i >= 0; i--) base = over(chain[i], base); return base; };
  const res = [];
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  let n; const seen = new Set();
  while ((n = walker.nextNode())) {
    if (!n.textContent.trim()) continue;
    const el = n.parentElement; if (!el || seen.has(el)) continue; seen.add(el);
    const cs = getComputedStyle(el); const r = el.getBoundingClientRect();
    if (cs.visibility === 'hidden' || cs.display === 'none' || r.width === 0 || r.height === 0) continue;
    if (el.closest('[aria-hidden=true]')) continue;
    let fg = parse(cs.color); if (!fg) continue;
    imgFlag = false; const bg = bgOf(el); const gradient = imgFlag;
    fg = over(fg, bg);
    const op = (() => { let e = el, o = 1; while (e) { o *= parseFloat(getComputedStyle(e).opacity); e = e.parentElement; } return o; })();
    const fgEff = over([fg[0], fg[1], fg[2], op], bg);
    const L1 = lum(fgEff), L2 = lum(bg);
    const ratio = (Math.max(L1, L2) + 0.05) / (Math.min(L1, L2) + 0.05);
    const size = parseFloat(cs.fontSize), weight = parseInt(cs.fontWeight);
    const large = size >= 24 || (size >= 18.66 && weight >= 700);
    res.push({ gradient, t: n.textContent.trim().slice(0, 30), ratio: Math.round(ratio * 100) / 100, large, fg: cs.color, bg: `rgb(${bg.slice(0,3).map(Math.round).join(',')})`, size });
  }
  return res;
});
for (const theme of ['light', 'dark']) {
  for (const r of routes) {
    await p.goto('http://localhost:3400' + r, { waitUntil: 'networkidle', timeout: 60000 });
    await p.evaluate((t) => { document.documentElement.classList.toggle('dark', t === 'dark'); }, theme);
    await p.waitForTimeout(350);
    const items = await scan();
    const flat = items.filter(i => !i.gradient);
    const fails = flat.filter(i => i.ratio < (i.large ? 3 : 4.5));
    const groups = {};
    for (const f of fails) { const k = f.fg + ' on ' + f.bg + (f.large ? ' [large]' : ''); groups[k] = groups[k] || { ratio: f.ratio, n: 0, ex: f.t }; groups[k].n++; }
    out[`${theme} ${r}`] = { texts: items.length, gradientOrImage: items.length - flat.length, flatChecked: flat.length, failingFlat: fails.length, pairs: Object.entries(groups).sort((a, b) => a[1].ratio - b[1].ratio).slice(0, 8).map(([k, v]) => `${v.ratio} x${v.n} ${k} ex:"${v.ex}"`) };
  }
}
console.log(JSON.stringify(out, null, 1));
await b.close();
