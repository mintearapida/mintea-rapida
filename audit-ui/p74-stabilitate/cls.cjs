// P74 — stabilitatea layoutului: CLS și sursele schimbărilor, cu stare locală salvată (vizită cu progres) și fără.
// Uz: node cls.cjs <eticheta>. Scrie <eticheta>.json.
const fs = require('fs');
const path = require('path');
const pw = require('/home/user/mintea-rapida/node_modules/playwright-core');
const sp = require('/tmp/chr/node_modules/@sparticuz/chromium');
const label = process.argv[2] || 'run';
const BASE = 'http://localhost:3400';
const ROUTES = ['/', '/progres', '/jocuri', '/cont', '/cursuri', '/teste'];
const INIT = `
  window.__shifts = [];
  new PerformanceObserver((l) => { for (const e of l.getEntries()) { if (e.hadRecentInput) continue; window.__shifts.push({ v: e.value, t: Math.round(e.startTime), src: (e.sources || []).map((s) => { const n = s.node; if (!n || !n.tagName) return '?'; const c = typeof n.className === 'string' ? n.className.split(' ').filter(Boolean).slice(0, 2).join('.') : ''; return n.tagName.toLowerCase() + (n.id ? '#' + n.id : '') + (c ? '.' + c : ''); }) }); } }).observe({ type: 'layout-shift', buffered: true });
`;
const SEED = `try { if (!sessionStorage.getItem('__seeded')) { sessionStorage.setItem('__seeded','1'); localStorage.setItem('mr_lang','ro'); localStorage.setItem('mr_guest','1'); } } catch(e) {}`;
(async () => {
  const exe = await sp.executablePath();
  const out = { etiheta: label, conditii: (process.env.THROTTLE === '1' ? 'Slow 4G + CPU 4x' : 'fara throttling') + ', 390x844 @3x mobil, context nou per ruta; varianta cu progres seed-at in mr_prog_guest', rute: {} };
  for (const seeded of [false, true]) {
    for (const route of ROUTES) {
      const b = await pw.chromium.launch({ executablePath: exe, headless: true, args: sp.args });
      const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true, locale: 'ro-RO' });
      await ctx.addInitScript(INIT);
      if (seeded) await ctx.addInitScript(`try{ if(!localStorage.getItem('__s')){ localStorage.setItem('__s','1'); localStorage.setItem('mr_lang','ro'); var d=new Date(); var k=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'); localStorage.setItem('mr_prog_guest', JSON.stringify({ plays: 12, totalPoints: 4300, recordsBroken: 3, starsEarned: 17, bestByGame: { 'calcul-rapid': 812, 'suma-fulger': 990 }, gamesPlayed: ['calcul-rapid','suma-fulger'], activeDays: [k, '2026-12-17', '2026-12-18'], readTests: 2, readSpeedSum: 300, readBest: 160, readLevels: [1], badgeDates: {}, unlockedBadges: [], recent: [], favorites: [], daily: {} })); localStorage.setItem('mr_best', JSON.stringify({ 'calcul-rapid': 812, 'suma-fulger': 990 })); } }catch(e){}`);
      const p = await ctx.newPage();
      if (process.env.THROTTLE === '1') {
        const cdp = await ctx.newCDPSession(p);
        await cdp.send('Network.enable');
        await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: 1.6 * 1024 * 1024 / 8, uploadThroughput: 750 * 1024 / 8 });
        await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
      }
      await p.goto(BASE + route, { waitUntil: 'load', timeout: 90000 });
      await p.waitForTimeout(process.env.THROTTLE === '1' ? 8000 : 3500);
      const r = await p.evaluate(() => ({ cls: +window.__shifts.reduce((a, s) => a + s.v, 0).toFixed(4), shifts: window.__shifts.filter((s) => s.v > 0.001).map((s) => ({ v: +s.v.toFixed(4), t: s.t, src: s.src })) }));
      out.rute[`${seeded ? 'cu-progres' : 'fara-progres'}${route}`] = r;
      await b.close();
    }
  }
  fs.writeFileSync(path.join(__dirname, label + '.json'), JSON.stringify(out, null, 2));
  for (const [k, v] of Object.entries(out.rute)) console.log(k, 'CLS', v.cls, JSON.stringify(v.shifts.slice(0, 4)));
})().catch((e) => { console.log('ERR', e.message.slice(0, 300)); process.exit(1); });
