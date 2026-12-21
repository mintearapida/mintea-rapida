// Măsurători mobile de performanță (LAB) — etapa „Audit și strategie" (Web Analytics).
// Scenarii: prima vizită (landing) și prima rundă (Calcul rapid, oaspete).
// FĂRĂ trackere: doar PerformanceObserver + Resource Timing + evenimente CDP de rețea
// în sesiunea măsurată. Nimic nu e instalat în aplicație.
// Regim: emulare mobil Lighthouse (390x844 DPR3, CPU 4x, Slow4G 1,6 Mbps/150 ms).
// Salvează rapoarte brute JSON + medianele lor (mediana = criteriu de acceptare).
import chromium from '@sparticuz/chromium';
import { chromium as pw } from 'playwright-core';
import fs from 'node:fs';
import path from 'node:path';

const BASE = process.env.BASE_URL || 'http://127.0.0.1:3200';
const OUT = process.env.OUT_DIR || 'audit-ui/etapa-6-analitica';
const RUNS = Number(process.env.RUNS || 3);
const SETTLE_MS = 4000; // fereastră fixă după `load` (comparabilitate între rulări)

// Profil Lighthouse mobile (simulated throttling), documentat în fiecare raport.
const NET = { offline: false, latency: 150, downloadThroughput: Math.round((1.6 * 1024 * 1024) / 8), uploadThroughput: Math.round((750 * 1024) / 8) };
const CPU_RATE = 4;
const VIEWPORT = { width: 390, height: 844 };
const DPR = 3;

const SCENARIOS = [
  { id: 'vizita', path: '/', label: 'Prima vizită (landing, profil nou)' },
  { id: 'runda', path: '/calcul-rapid/1', label: 'Prima rundă (Calcul rapid nivel 1, oaspete, runda pornește automat)' },
];

const CDP_TYPE = { Document: 'doc', Stylesheet: 'css', Script: 'js', Font: 'font', Image: 'img' };

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function median(nums) {
  const s = [...nums].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
}

// CLS = fereastra de sesiune maximă (algoritm oficial web.dev)
function computeCLS(shifts) {
  let cls = 0, curr = 0, first = -1, prev = -1;
  for (const e of shifts) {
    if (first < 0 || e.startTime - first > 5000 || e.startTime - prev > 1000) {
      curr = 0; first = e.startTime;
    }
    curr += e.value; prev = e.startTime;
    if (curr > cls) cls = curr;
  }
  return cls;
}

const INIT_SCRIPT = `
  window.__vitals = { lcp: [], shifts: [] };
  try {
    new PerformanceObserver((l) => {
      for (const en of l.getEntries()) {
        window.__vitals.lcp.push({
          startTime: en.startTime,
          size: en.size,
          url: en.url || '',
          element: en.element ? (en.element.tagName + (en.element.className && typeof en.element.className === 'string' ? '.' + en.element.className.split(' ').slice(0, 2).join('.') : '')) : null,
        });
      }
    }).observe({ type: 'largest-contentful-paint', buffered: true });
    new PerformanceObserver((l) => {
      for (const en of l.getEntries()) {
        if (!en.hadRecentInput) {
          window.__vitals.shifts.push({ startTime: en.startTime, value: en.value });
        }
      }
    }).observe({ type: 'layout-shift', buffered: true });
  } catch (e) {}
`;

async function measureOne(browser, scenario, runIdx, meta) {
  const ctx = await browser.newContext({
    viewport: VIEWPORT,
    deviceScaleFactor: DPR,
    isMobile: true,
    hasTouch: true,
    userAgent:
      'Mozilla/5.0 (Linux; Android 11; moto g power (2022)) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36',
  });
  const page = await ctx.newPage();
  await page.addInitScript(INIT_SCRIPT);
  const cdp = await ctx.newCDPSession(page);
  await cdp.send('Network.enable');
  await cdp.send('Network.emulateNetworkConditions', NET);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: CPU_RATE });

  // Mărimi reale pe fir, din evenimentele CDP (ResourceTiming dă 0 în acest headless).
  const net = new Map();
  cdp.on('Network.requestWillBeSent', (ev) => {
    net.set(ev.requestId, {
      url: ev.request.url,
      type: ev.type,
      method: ev.request.method,
      wire: 0,
      body: null,
      status: null,
      protocol: null,
      cache: null,
    });
  });
  cdp.on('Network.responseReceived', (ev) => {
    const r = net.get(ev.requestId);
    if (!r) return;
    r.status = ev.response.status;
    r.protocol = ev.response.protocol;
    r.type = ev.type || r.type;
    r.cache = ev.response.fromDiskCache || ev.response.fromPrefetchCache ? 'cache' : 'retea';
    const cl = ev.response.headers && (ev.response.headers['content-length'] || ev.response.headers['Content-Length']);
    if (cl) r.body = Number(cl);
  });
  cdp.on('Network.loadingFinished', (ev) => {
    const r = net.get(ev.requestId);
    if (r) r.wire = ev.encodedDataLength;
  });

  const t0 = Date.now();
  const resp = await page.goto(BASE + scenario.path, { waitUntil: 'load', timeout: 90000 });
  const loadAt = Date.now();

  // Prima rundă = întrebare vizibilă + modalul de reguli închis (jocul e disponibil).
  // La CPU 4x, modalul se poate monta DUPĂ butoane — se închide cu reîncercări.
  let tRundaPornita = null;
  if (scenario.id === 'runda') {
    try {
      await page.waitForSelector('button.opt-btn', { timeout: 30000 });
      const deadline = Date.now() + 10000;
      while (Date.now() < deadline) {
        const has = await page.evaluate(() =>
          [...document.querySelectorAll('button')].some((b) => b.textContent.includes('Am înțeles'))
        );
        if (!has) break;
        await page.evaluate(() =>
          [...document.querySelectorAll('button')].find((b) => b.textContent.includes('Am înțeles'))?.click()
        );
        await sleep(300);
      }
      tRundaPornita = Date.now() - t0;
    } catch {
      tRundaPornita = null; // nu a pornit în fereastra de așteptare — se notează ca atare
    }
  }
  await sleep(SETTLE_MS); // fereastră fixă pentru finalizare LCP/CLS
  const endAt = Date.now();

  const data = await page.evaluate(() => {
    const nav = performance.getEntriesByType('navigation')[0] || {};
    const fcpE = performance.getEntriesByName('first-contentful-paint')[0];
    const res = performance.getEntriesByType('resource').map((r) => ({
      name: r.name.replace(location.origin, ''),
      initiatorType: r.initiatorType,
      duration: Math.round(r.duration),
    }));
    return {
      ttfb: Math.round(nav.responseStart || 0),
      fcp: fcpE ? Math.round(fcpE.startTime) : null,
      loadEvent: Math.round(nav.loadEventEnd || 0),
      domContentLoaded: Math.round(nav.domContentLoadedEventEnd || 0),
      resources: res,
      vitals: window.__vitals,
    };
  });

  // Dovada că runda chiar a pornit (prima rundă = măsurată ca oaspete, fără modal)
  let roundStarted = null;
  if (scenario.id === 'runda') {
    roundStarted = await page.evaluate(() => {
      const txt = document.body.innerText;
      return {
        hasQuestion: /\d+\s*[+−\-×x*]\s*\d+/.test(txt) || txt.includes('= ?') || txt.includes('=?'),
        hasTimer: /\d{1,2}\s*s\b/.test(txt),
        hasScore: /\b0\b/.test(txt),
        modalInchis: ![...document.querySelectorAll('button')].some((b) => b.textContent.includes('Am înțeles')),
      };
    });
  }

  // Rezumat pe tip din rețeaua CDP
  const netList = [...net.values()];
  const byType = {};
  for (const r of netList) {
    const k = CDP_TYPE[r.type] || 'alt';
    byType[k] = byType[k] || { count: 0, wire: 0, body: 0 };
    byType[k].count++;
    byType[k].wire += r.wire || 0;
    byType[k].body += r.body || 0;
  }
  const totalWire = netList.reduce((a, r) => a + (r.wire || 0), 0);

  const lcpEntries = data.vitals?.lcp || [];
  const lcp = lcpEntries.length ? lcpEntries[lcpEntries.length - 1] : null;
  const cls = computeCLS(data.vitals?.shifts || []);

  const report = {
    scenariu: scenario.id,
    eticheta: scenario.label,
    url: BASE + scenario.path,
    tinta_masurare: meta.target,
    run: runIdx,
    timestamp: new Date().toISOString(),
    mediu: {
      ...meta.env,
      viewport: VIEWPORT,
      dpr: DPR,
      isMobile: true,
      cpuThrottleRate: CPU_RATE,
      network: NET,
      profilNou: true, // fără cache/cookie-uri — prima vizită reală
      fereastraMasurareMs: endAt - t0,
      incarcareMs: loadAt - t0,
      tPrimaRundaMs: tRundaPornita,
    },
    raspuns_http: resp ? resp.status() : null,
    metrici: {
      ttfb_ms: data.ttfb,
      fcp_ms: data.fcp,
      lcp_ms: lcp ? Math.round(lcp.startTime) : null,
      lcp_element: lcp ? lcp.element : null,
      lcp_url: lcp ? lcp.url : null,
      lcp_marime_px: lcp ? lcp.size : null,
      cls: Math.round(cls * 10000) / 10000,
      load_ms: data.loadEvent,
      dcl_ms: data.domContentLoaded,
    },
    resurse: {
      total_wire_bytes: totalWire,
      total_wire_kb: Math.round(totalWire / 1024),
      cereri: netList.length,
      pe_tip: byType,
      nota: 'wire = bytes pe fir (CDP loadingFinished.encodedDataLength); body = content-length când disponibil',
    },
    dovada_runda: roundStarted,
    retea_cdp: netList.map((r) => ({
      url: r.url.replace(BASE, ''),
      type: r.type,
      status: r.status,
      protocol: r.protocol,
      cache: r.cache,
      wire: r.wire,
      body: r.body,
    })),
    resurse_timing: data.resources,
    vitals_brut: data.vitals,
  };
  return report;
}

async function main() {
  fs.mkdirSync(path.join(OUT, 'raw'), { recursive: true });
  const exe = await chromium.executablePath();
  const browser = await pw.launch({ executablePath: exe, args: [...chromium.args, '--no-sandbox'] });
  const version = browser.version();
  const meta = {
    target: process.env.TARGET_LABEL || 'lab-local (build identic cu producția)',
    env: {
      node: process.version,
      chromium: version,
      platform: process.platform,
      executabil: exe,
    },
  };
  const all = {};
  for (const sc of SCENARIOS) {
    all[sc.id] = [];
    for (let i = 1; i <= RUNS; i++) {
      const rep = await measureOne(browser, sc, i, meta);
      all[sc.id].push(rep);
      const f = path.join(OUT, 'raw', `${sc.id}-run${i}.json`);
      fs.writeFileSync(f, JSON.stringify(rep, null, 2));
      console.log(
        `${sc.id} run${i}: LCP=${rep.metrici.lcp_ms}ms CLS=${rep.metrici.cls} ` +
          `resurse=${rep.resurse.total_wire_kb}KB (${rep.resurse.cereri} cereri)`
      );
    }
  }
  await browser.close();

  const mediana = {
    generat: new Date().toISOString(),
    tinta: meta.target,
    mediu: meta.env,
    regim: { viewport: VIEWPORT, dpr: DPR, cpuThrottleRate: CPU_RATE, network: NET, settle_ms: SETTLE_MS },
    runuri: RUNS,
    scenarii: {},
  };
  for (const sc of SCENARIOS) {
    const rs = all[sc.id];
    mediana.scenarii[sc.id] = {
      eticheta: sc.label,
      lcp_ms: { valori: rs.map((r) => r.metrici.lcp_ms), mediana: median(rs.map((r) => r.metrici.lcp_ms)) },
      cls: { valori: rs.map((r) => r.metrici.cls), mediana: median(rs.map((r) => r.metrici.cls)) },
      fcp_ms: { valori: rs.map((r) => r.metrici.fcp_ms), mediana: median(rs.map((r) => r.metrici.fcp_ms)) },
      ttfb_ms: { valori: rs.map((r) => r.metrici.ttfb_ms), mediana: median(rs.map((r) => r.metrici.ttfb_ms)) },
      total_wire_kb: {
        valori: rs.map((r) => r.resurse.total_wire_kb),
        mediana: median(rs.map((r) => r.resurse.total_wire_kb)),
      },
      cereri: { valori: rs.map((r) => r.resurse.cereri), mediana: median(rs.map((r) => r.resurse.cereri)) },
      tPrimaRundaMs: sc.id === 'runda' ? { valori: rs.map((r) => r.mediu.tPrimaRundaMs), mediana: median(rs.map((r) => r.mediu.tPrimaRundaMs || 0)) } : undefined,
      pe_tip: rs[rs.length - 1].resurse.pe_tip,
    };
  }
  fs.writeFileSync(path.join(OUT, 'mediana.json'), JSON.stringify(mediana, null, 2));
  console.log('MEDIANA SCRISĂ: ' + path.join(OUT, 'mediana.json'));
}

main().catch((e) => {
  console.error('EȘEC:', e);
  process.exit(1);
});
