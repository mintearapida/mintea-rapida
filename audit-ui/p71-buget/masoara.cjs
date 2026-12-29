// P71 — vizită rece pe mobil: Slow 4G (1.6 Mbps, 150 ms RTT), CPU 4x, 390×844 @3x, context nou (fără cache).
// Transferul comprimat = encodedDataLength din CDP; sursa = lungimea corpului decodat (Network.getResponseBody).
// Uz: node masoara.cjs <eticheta> [ruta ...]   → scrie <eticheta>.json lângă script
const fs = require('fs');
const path = require('path');
const pw = require('/home/user/mintea-rapida/node_modules/playwright-core');
const sp = require('/tmp/chr/node_modules/@sparticuz/chromium');
const label = process.argv[2] || 'run';
const routes = process.argv.slice(3).length ? process.argv.slice(3) : ['/'];
const BASE = 'http://localhost:3400';
const INIT = `
  window.__lcp = null; window.__cls = 0;
  new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__lcp = { t: Math.round(e.startTime), el: (e.element ? e.element.tagName + (e.element.id ? '#' + e.element.id : '') + (typeof e.element.className === 'string' && e.element.className ? '.' + e.element.className.split(' ')[0] : '') : ''), url: e.url ? e.url.slice(-60) : '', size: e.size }; }).observe({ type: 'largest-contentful-paint', buffered: true });
  new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__cls += e.value; }).observe({ type: 'layout-shift', buffered: true });
`;
const kind = (u, t) => (/\.js(\?|$)/.test(u) || t === 'script' ? 'script' : /\.css(\?|$)/.test(u) || t === 'style' ? 'css' : /\.(woff2?|ttf|otf)(\?|$)/.test(u) || t === 'font' ? 'font' : /\.(webp|avif|png|jpe?g|gif|svg)(\?|$)/.test(u) || t === 'img' ? 'imagine' : t === 'doc' ? 'document' : 'alt');
(async () => {
  const exe = await sp.executablePath();
  const out = { etiheta: label, conditii: 'Slow 4G 1.6Mbps/150ms, CPU 4x, 390x844 @3x, cold, context nou', rute: {} };
  for (const route of routes) {
    const b = await pw.chromium.launch({ executablePath: exe, headless: true, args: sp.args });
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true, locale: 'ro-RO' });
    await ctx.addInitScript(INIT);
    const p = await ctx.newPage();
    const cdp = await ctx.newCDPSession(p);
    const reqs = {};
    const finished = [];
    cdp.on('Network.requestWillBeSent', (e) => { reqs[e.requestId] = Object.assign(reqs[e.requestId] || {}, { start: e.timestamp, url0: e.request.url }); });
    cdp.on('Network.responseReceived', (e) => { reqs[e.requestId] = Object.assign(reqs[e.requestId] || {}, { url: e.response.url, tip: e.type || '', status: e.response.status, enc: e.response.headers['content-encoding'] || '', ttfb: e.timestamp }); });
    cdp.on('Network.loadingFinished', (e) => { if (reqs[e.requestId]) { reqs[e.requestId].transfer = e.encodedDataLength; reqs[e.requestId].end = e.timestamp; finished.push(e.requestId); } });
    await cdp.send('Network.enable');
    await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: 1.6 * 1024 * 1024 / 8, uploadThroughput: 750 * 1024 / 8 });
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
    await p.goto(BASE + route, { waitUntil: 'load', timeout: 120000 });
    await p.waitForTimeout(4000);
    const pageData = await p.evaluate(() => {
      const nav = performance.getEntriesByType('navigation')[0];
      const fcp = performance.getEntriesByName('first-contentful-paint')[0];
      return { navDone: Math.round(nav.responseEnd), load: Math.round(nav.loadEventEnd), fcp: fcp ? Math.round(fcp.startTime) : null, lcp: window.__lcp, cls: +window.__cls.toFixed(4) };
    });
    const res = [];
    for (const id of finished) {
      const r = reqs[id];
      if (!r || !r.url.startsWith(BASE)) continue;
      let sursa = null;
      try { const body = await cdp.send('Network.getResponseBody', { requestId: id }); sursa = body.base64Encoded ? Buffer.from(body.body, 'base64').length : Buffer.byteLength(body.body); } catch (e) { sursa = null; }
      const u = r.url.replace(BASE, '');
      res.push({ url: u, tip: kind(u, (r.tip || '').toLowerCase()), transfer: r.transfer, sursa, enc: r.enc, start: r.start, end: r.end, ttfb: r.ttfb });
    }
    // cascadă: timpii în ms față de prima cerere de document
    const t0 = Math.min(...res.map((r) => r.start || Infinity));
    const cascada = res.map((r) => ({ url: r.url.slice(0, 70), tip: r.tip, startMs: Math.round(((r.start || t0) - t0) * 1000), sfarsitMs: Math.round(((r.end || t0) - t0) * 1000), transferKB: +((r.transfer || 0) / 1024).toFixed(1) })).sort((a, b) => a.startMs - b.startMs);
    const grupe = {};
    for (const r of res) {
      grupe[r.tip] = grupe[r.tip] || { n: 0, transferKB: 0, sursaKB: 0 };
      grupe[r.tip].n++; grupe[r.tip].transferKB += (r.transfer || 0) / 1024; grupe[r.tip].sursaKB += (r.sursa || 0) / 1024;
    }
    for (const k of Object.keys(grupe)) { grupe[k].transferKB = +grupe[k].transferKB.toFixed(1); grupe[k].sursaKB = +grupe[k].sursaKB.toFixed(1); }
    const totalT = res.reduce((a, r) => a + (r.transfer || 0), 0) / 1024;
    const totalS = res.reduce((a, r) => a + (r.sursa || 0), 0) / 1024;
    const top = [...res].sort((a, b) => (b.transfer || 0) - (a.transfer || 0)).slice(0, 10).map((r) => ({ url: r.url.slice(0, 80), tip: r.tip, transferKB: +((r.transfer || 0) / 1024).toFixed(1), sursaKB: r.sursa == null ? null : +(r.sursa / 1024).toFixed(1) }));
    out.rute[route] = { nrCereri: res.length, transferTotalKB: +totalT.toFixed(1), sursaTotalKB: +totalS.toFixed(1), grupe, top10: top, cascada, ...pageData };
    await b.close();
  }
  fs.writeFileSync(path.join(__dirname, label + '.json'), JSON.stringify(out, null, 2));
  for (const [r, v] of Object.entries(out.rute)) console.log(r, JSON.stringify({ cereri: v.nrCereri, transferKB: v.transferTotalKB, sursaKB: v.sursaTotalKB, fcp: v.fcp, lcp: v.lcp && v.lcp.t, lcpEl: v.lcp && v.lcp.el, cls: v.cls, load: v.load, grupe: v.grupe }));
})().catch((e) => { console.log('ERR', e.message.slice(0, 400)); process.exit(1); });
