// P74 — niciun buton nu sare sub deget: poziția butoanelor vizibile la 1,5 s, 3,0 s și la final (Slow 4G + CPU 4x).
const fs = require('fs');
const path = require('path');
const pw = require('/home/user/mintea-rapida/node_modules/playwright-core');
const sp = require('/tmp/chr/node_modules/@sparticuz/chromium');
(async () => {
  const b = await pw.chromium.launch({ executablePath: await sp.executablePath(), headless: true, args: sp.args });
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true, locale: 'ro-RO' });
  await ctx.addInitScript(`try{localStorage.setItem('mr_lang','ro')}catch(e){}`);
  const p = await ctx.newPage();
  const cdp = await ctx.newCDPSession(p);
  await cdp.send('Network.enable');
  await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: 1.6 * 1024 * 1024 / 8, uploadThroughput: 750 * 1024 / 8 });
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  const snap = () => p.evaluate(() => [...document.querySelectorAll('button, a[href]')].filter((e) => { const r = e.getBoundingClientRect(); const cs = getComputedStyle(e); return r.width > 0 && r.height > 0 && cs.visibility !== 'hidden'; }).map((e) => { const r = e.getBoundingClientRect(); return { t: (e.textContent || e.getAttribute('aria-label') || '').trim().slice(0, 30), x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) }; }));
  const frames = {};
  await p.goto('http://localhost:3400/', { waitUntil: 'domcontentloaded', timeout: 120000 });
  for (const t of [1500, 3000]) { await p.waitForTimeout(t === 1500 ? 1500 : 1500); frames[t] = await snap(); }
  await p.waitForTimeout(6000);
  frames.final = await snap();
  // Butoanele care apar după 1,5 s (nu erau încă pe ecran) și cele care se mută
  const key = (x) => `${x.t}|${x.w}x${x.h}`;
  const fin = new Map(frames.final.map((x) => [key(x), x]));
  const moves = [];
  for (const [label, arr] of Object.entries(frames)) {
    if (label === 'final') continue;
    for (const x of arr) {
      const f = fin.get(key(x));
      if (f && (Math.abs(f.x - x.x) > 2 || Math.abs(f.y - x.y) > 2)) moves.push({ momentMs: label, buton: x.t, de: { x: x.x, y: x.y }, la: { x: f.x, y: f.y } });
    }
  }
  const rez = { conditii: 'Slow 4G + CPU 4x, / cu context nou; butoane vizibile la 1,5 s, 3,0 s, final', numarButoane: { '1500': frames[1500].length, '3000': frames[3000].length, final: frames.final.length }, butoaneCareSeMutaDupaVizibilitate: moves };
  fs.writeFileSync(path.join(__dirname, 'butoane.json'), JSON.stringify(rez, null, 2));
  console.log(JSON.stringify(rez).slice(0, 1200));
  await b.close();
})().catch((e) => { console.log('ERR', e.message.slice(0, 300)); process.exit(1); });
