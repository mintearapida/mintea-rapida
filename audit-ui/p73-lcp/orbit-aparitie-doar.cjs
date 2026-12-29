// P73 — când apare secțiunea .orbit (LCP) în DOM și când se înregistrează LCP.
// THR=1 → Slow 4G + CPU 4x; altfel fără throttling.
const pw = require('/home/user/mintea-rapida/node_modules/playwright-core');
const sp = require('/tmp/chr/node_modules/@sparticuz/chromium');
(async () => {
  const b = await pw.chromium.launch({ executablePath: await sp.executablePath(), headless: true, args: sp.args });
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true, locale: 'ro-RO' });
  await ctx.addInitScript(`try{localStorage.setItem('mr_lang','ro')}catch(e){}
    window.__t = {}; window.__lcp = null;
    new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__lcp = Math.round(e.startTime) + ' ' + (e.element ? e.element.tagName + '.' + e.element.className : ''); }).observe({ type: 'largest-contentful-paint', buffered: true });
    const mo = new MutationObserver(() => { if (!window.__t.orbit && document.querySelector('.orbit')) window.__t.orbit = Math.round(performance.now()); if (!window.__t.brand && document.querySelector('.loading-brand')) window.__t.brand = Math.round(performance.now()); });
    mo.observe(document, { childList: true, subtree: true });`);
  const p = await ctx.newPage();
  if (process.env.THR === '1' || process.env.THR === 'net' || process.env.THR === 'cpu') {
    const cdp = await ctx.newCDPSession(p);
    await cdp.send('Network.enable');
    if (process.env.THR !== 'cpu') await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: 1.6 * 1024 * 1024 / 8, uploadThroughput: 750 * 1024 / 8 });
    if (process.env.THR !== 'net') await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  }
  await p.goto('http://localhost:3400/', { waitUntil: 'load', timeout: 120000 });
  await p.waitForTimeout(3500);
  console.log(JSON.stringify({ throttle: process.env.THR === '1', ...(await p.evaluate(() => ({ t: window.__t, lcp: window.__lcp, load: Math.round(performance.getEntriesByType('navigation')[0].loadEventEnd) }))) }));
  await b.close();
})().catch((e) => { console.log('ERR', e.message.slice(0, 200)); process.exit(1); });
