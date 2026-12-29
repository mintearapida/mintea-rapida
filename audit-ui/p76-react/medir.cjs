// P76 — măsurare înainte/după: commit-uri React, timp de script/stil/layout și durata click-urilor pe răspuns
// Rulare: LD_LIBRARY_PATH=/tmp/al2023/lib node medir.cjs <eticheta>   (serverul :3400 servește build-ul de test)
const fs = require('fs');
const pw = require('/home/user/mintea-rapida/node_modules/playwright-core');
const sp = require('/tmp/chr/node_modules/@sparticuz/chromium');
const label = process.argv[2] || 'masurare';
const RUNS = 3;
const HOOK = `
  window.__commits = 0;
  window.__ev = [];
  window.__REACT_DEVTOOLS_GLOBAL_HOOK__ = {
    isDisabled: false, supportsFiber: true, renderers: new Map(),
    inject() { return 1; }, onScheduleFiberRoot() {}, checkDCE() {},
    onCommitFiberRoot() { window.__commits++; }, onCommitFiberUnmount() {},
  };
  try { new PerformanceObserver((l) => { for (const e of l.getEntries()) if (e.name === 'click' || e.name === 'pointerdown') window.__ev.push({ n: e.name, d: e.duration }); }).observe({ type: 'event', durationThreshold: 16, buffered: false }); } catch (e) {}
  try { localStorage.setItem('mr_lang', 'ro'); } catch (e) {}
`;
const pct = (arr, q) => { if (!arr.length) return null; const s = [...arr].sort((a, b) => a - b); return Math.round(s[Math.min(s.length - 1, Math.floor(q * s.length))] * 10) / 10; };
(async () => {
  const results = [];
  for (let run = 1; run <= RUNS; run++) {
    const b = await pw.chromium.launch({ executablePath: await sp.executablePath(), headless: true, args: sp.args });
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, locale: 'ro-RO' });
    await ctx.addInitScript(HOOK);
    const p = await ctx.newPage();
    const cdp = await ctx.newCDPSession(p);
    await p.goto('http://localhost:3400/calcul-rapid', { waitUntil: 'load', timeout: 120000 });
    await p.getByRole('button', { name: /Mediu/ }).first().click();
    await p.waitForTimeout(500);
    await p.getByRole('button', { name: 'Am înțeles' }).click();
    await p.waitForTimeout(4500); // numărătoare
    await cdp.send('Performance.enable');
    const m = async () => Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map((x) => [x.name, x.value]));
    const m0 = await m(); const c0 = await p.evaluate(() => window.__commits); const e0 = await p.evaluate(() => window.__ev.length);
    let answered = 0; const labels = new Set();
    for (let i = 0; i < 10; i++) {
      const btn = p.locator('button').filter({ hasText: /^-?\d+$/ }).first();
      if (await btn.count()) { await btn.click({ timeout: 2000 }).catch(() => {}); answered++; }
      else { labels.add('no-numeric-button'); }
      await p.waitForTimeout(350);
    }
    const win = 10 * 350; // fereastră de măsurare aproximativ (fără timpul clicurilor)
    const m1 = await m(); const c1 = await p.evaluate(() => window.__commits);
    const evs = await p.evaluate(() => window.__ev.slice());
    const clicks = evs.filter((e) => e.n === 'click').map((e) => e.d);
    results.push({
      run, respuseClick: answered,
      commitsReactInFereastra: c1 - c0,
      scriptMs: Math.round((m1.ScriptDuration - m0.ScriptDuration) * 1000),
      stilMs: Math.round((m1.RecalcStyleDuration - m0.RecalcStyleDuration) * 1000),
      layoutMs: Math.round((m1.LayoutDuration - m0.LayoutDuration) * 1000),
      stilNumar: m1.RecalcStyleCount - m0.RecalcStyleCount,
      layoutNumar: m1.LayoutCount - m0.LayoutCount,
      evenimenteClick: clicks.length,
      clickP75Ms: pct(clicks, 0.75), clickMaxMs: clicks.length ? Math.max(...clicks) : null,
      fereastraMs: win, note: [...labels],
    });
    await ctx.close().catch(() => {});
    await b.close().catch(() => {});
  }
  const out = { eticheta: label, data: new Date().toISOString(), profil: 'Calcul rapid, Mediu, 390×844, CPU 1× (fără throttle), 3 rulări', rulari: results };
  fs.writeFileSync(`/home/user/mintea-rapida/audit-ui/p76-react/${label}.json`, JSON.stringify(out, null, 2));
  console.log(JSON.stringify(out, null, 2));
})().catch((e) => { console.error('EROARE', e.message); process.exit(1); });
