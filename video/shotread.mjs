// shotread.mjs <stage> — capturi QA pentru „Test de viteză de citire”.
// Un browser fresh per etapă + O singură captură (transportul CDP se degradează în timp în sandbox).
// Etape: 01-home 02-nivel 03-pregatire 04-citire 05-intrebare 06-feedback 07-rezultat
import puppeteer from 'puppeteer-core';
import fs from 'node:fs';
import chromium from '@sparticuz/chromium';

const stage = process.argv[2] || '01-home';
const CH = chromium.default ?? chromium;
const REF = 'hqqdijquzafodbvxxlbl';
const b64u = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
const jwt = [b64u({alg:'HS256',typ:'JWT'}), b64u({sub:'11111111-2222-3333-4444-555555555555',aud:'authenticated',role:'authenticated',email:'maria@mintea.example',exp:Math.floor(Date.now()/1000)+86400,iat:Math.floor(Date.now()/1000),session_id:'s1',iss:'supabase'}),'sig'].join('.');
const session = {access_token:jwt, token_type:'bearer', expires_in:3600, expires_at:Math.floor(Date.now()/1000)+86400, refresh_token:'r', user:{id:'11111111-2222-3333-4444-555555555555',aud:'authenticated',role:'authenticated',email:'maria@mintea.example',user_metadata:{},app_metadata:{provider:'email',providers:['email']},created_at:new Date().toISOString()}};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const browser = await puppeteer.launch({args:CH.args, executablePath: await CH.executablePath(), headless:'shell', protocolTimeout:150000});
const page = await browser.newPage();
await page.setViewport({width:540, height:960, deviceScaleFactor:2});
await page.evaluateOnNewDocument((s, ref) => { localStorage.setItem('sb-'+ref+'-auth-token', s); localStorage.setItem('mr_sound', 'false'); localStorage.setItem('mr_vib', 'false'); }, JSON.stringify(session), REF);
await page.setRequestInterception(true);
page.on('request', (req) => {
  const cors = {'access-control-allow-origin':'*','access-control-allow-credentials':'true','access-control-allow-headers':'*','access-control-allow-methods':'*'};
  if (req.url().includes('fonts.googleapis.com') || req.url().includes('fonts.gstatic.com')) {
    // gazdă blocată în sandbox → răspundem gol ca document.fonts.ready să se rezolve (altfel captura atârnă)
    return req.respond({status:200, contentType:'text/css', body:''});
  }
  if (req.url().includes('supabase.co')) {
    if (req.method() === 'OPTIONS') return req.respond({status:204, headers:cors, body:''});
    return req.respond({status:200, contentType:'application/json', headers:cors, body:'[]'});
  }
  return req.continue();
});

const clickText = async (text) => {
  const ok = await page.evaluate((t) => {
    const el = [...document.querySelectorAll('button')].find((b) => b.textContent.trim().includes(t) && !b.disabled);
    if (el) { el.click(); return true; }
    return false;
  }, text);
  if (!ok) throw new Error('buton negăsit: ' + text);
};
const clickFirstOption = async () => {
  const ok = await page.evaluate(() => {
    const el = [...document.querySelectorAll('button')].find((b) => b.className.includes('text-left') && !b.disabled);
    if (el) { el.click(); return true; }
    return false;
  });
  if (!ok) throw new Error('opțiune negăsită');
};

console.log('shotread', stage, ': pornit');
await page.goto('file:///home/user/mintea-rapida/dist/index.html', {waitUntil:'domcontentloaded', timeout:30000});
await sleep(1500);

if (stage !== '01-home') await clickText('Test de viteză de citire'), await sleep(400);
if (['03-pregatire','04-citire','05-intrebare','06-feedback','07-rezultat'].includes(stage)) await clickText('Începător'), await sleep(400);
if (['04-citire','05-intrebare','06-feedback','07-rezultat'].includes(stage)) {
  await clickText('Pornește cronometrul');
  await sleep(1000);
  // îngheță Date.now → clock-ul afișat stă pe loc, fără repaint-uri continue la captură
  await page.evaluate(() => {
    const w = window;
    w.__f = Date.now() + 41000;
    Date.now = () => w.__f;
  });
}
if (['05-intrebare','06-feedback','07-rezultat'].includes(stage)) await clickText('Am terminat de citit'), await sleep(400);
if (stage === '06-feedback') await clickFirstOption(), await sleep(300);
if (stage === '07-rezultat') {
  // răspunde CORECT la toate 10 (K=1 → viteza afișată = viteza brută)
  const BANK = JSON.parse(fs.readFileSync('src/data/reading/level1.json', 'utf8'));
  const norm = (x) => x.replace(/\s+/g, ' ').trim();
  const solve = async () => {
    const opts = await page.evaluate(() => [...document.querySelectorAll('button')]
      .filter((b) => b.className.includes('text-left') && !b.disabled)
      .map((b) => b.textContent));
    const strip = (x) => norm(x).replace(/^[A-D](?=[A-ZĂÂÎȘȚ])/u, '');
    const o = opts.map(strip);
    let want = null;
    for (const t of BANK) for (const q of t.questions) {
      const set = new Set(q.options.map(norm));
      if (o.length === 4 && o.every((x) => set.has(x))) { want = norm(q.options[q.answer]); break; }
      if (want) break;
    }
    if (!want) throw new Error('răspuns negăsit pentru: ' + o.join(' | '));
    const ok = await page.evaluate((w) => {
      const strip = (x) => x.replace(/\s+/g, ' ').trim().replace(/^[A-D](?=[A-ZĂÂÎȘȚ])/u, '');
      const el = [...document.querySelectorAll('button')].find((b) => b.className.includes('text-left') && strip(b.textContent) === strip(w) && !b.disabled);
      if (el) { el.click(); return true; }
      return false;
    }, want);
    if (!ok) throw new Error('opțiune corectă negăsită în DOM: ' + want);
    await sleep(200);
  };
  for (let i = 0; i < 9; i++) { await solve(); await sleep(200); await clickText('Mai departe'); await sleep(200); }
  await solve(); await sleep(200);
  await clickText('Vezi rezultatul'); await sleep(400);
}

const view = await page.evaluate(() => document.body.innerText.slice(0, 80).replace(/\n/g, ' | '));
console.log('view:', view);

const diag = await Promise.race([
  page.evaluate(() => new Promise((r) => {
    const t0 = performance.now();
    requestAnimationFrame(() => r({
      vis: document.visibilityState,
      hidden: document.hidden,
      rafMs: Math.round(performance.now() - t0),
    }));
  })),
  new Promise((r) => setTimeout(() => r({rafMs: -1, note: 'rAF nu a sosit în 6s'}), 6000)),
]);
const fontDiag = await Promise.race([
  page.evaluate(() => ({
    fontsStatus: document.fonts.status,
    faces: [...document.fonts].map((f) => `${f.family}|${f.weight}|${f.status}`).slice(0, 12),
    pendingRes: performance.getEntriesByType('resource').filter((r) => r.responseEnd === 0).map((r) => r.name.slice(0, 80)),
  })),
  new Promise((r) => setTimeout(() => r({note: 'fonts eval hang'}), 5000)),
]);
console.log('diag fonte:', JSON.stringify(fontDiag));
console.log('diag:', JSON.stringify(diag));
await page.bringToFront().catch((e) => console.log('bringToFront:', String(e).slice(0, 40)));

for (let i = 0; i < 1; i++) {
  try {
    // 1) screencast — cale diferită de captureScreenshot (funcționează pe pagini cu repaint continuu)
    const client = await page.target().createCDPSession();
    const got = new Promise((resolve) => {
      client.on('Page.screencastFrame', (e) => {
        try { client.send('Page.screencastFrameAck', {sessionId: e.sessionId}); } catch {}
        resolve(e.data);
      });
    });
    await client.send('Page.startScreencast', {format:'jpeg', quality:82, everyNthFrame:1, maxWidth:1080, maxHeight:1920});
    const data = await Promise.race([got, new Promise((r) => setTimeout(() => r(null), 2000))]);
    await client.send('Page.stopScreencast').catch(() => {});
    if (data) {
      const fs = await import('fs');
      fs.writeFileSync(`video/read-${stage}.jpg`, Buffer.from(data, 'base64'));
      console.log('shotread', stage, ': captură OK (screencast)');
      await browser.close();
      process.exit(0);
    }
    console.log('screencast fără cadru, încerc puppeteer cu animations disabled');
    const buf = await page.screenshot({path:`video/read-${stage}.jpg`, type:'jpeg', quality:82, animations:'disabled'});
    console.log('shotread', stage, ': captură OK');
    await browser.close();
    process.exit(0);
  } catch (e) {
    console.log('captură eșuată', i, String(e).slice(0, 60));
    await sleep(1000);
  }
}
await browser.close();
process.exit(1);
