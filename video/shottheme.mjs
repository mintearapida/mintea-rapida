// shottheme.mjs <dark|light> <home|grp|readtest> — capturi QA pentru tema întunecată.
// Un browser fresh per rulare + O singură captură (transportul CDP se degradează în timp în sandbox).
import puppeteer from 'puppeteer-core';
import chromium from '@sparticuz/chromium';

const theme = process.argv[2] || 'dark';
const stage = process.argv[3] || 'home';
const CH = chromium.default ?? chromium;
const REF = 'hqqdijquzafodbvxxlbl';
const b64u = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
const jwt = [b64u({alg:'HS256',typ:'JWT'}), b64u({sub:'11111111-2222-3333-4444-555555555555',aud:'authenticated',role:'authenticated',email:'maria@mintea.example',exp:Math.floor(Date.now()/1000)+86400,iat:Math.floor(Date.now()/1000),session_id:'s1',iss:'supabase'}),'sig'].join('.');
const session = {access_token:jwt, token_type:'bearer', expires_in:3600, expires_at:Math.floor(Date.now()/1000)+86400, refresh_token:'r', user:{id:'11111111-2222-3333-4444-555555555555',aud:'authenticated',role:'authenticated',email:'maria@mintea.example',user_metadata:{},app_metadata:{provider:'email',providers:['email']},created_at:new Date().toISOString()}};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const browser = await puppeteer.launch({args:CH.args, executablePath: await CH.executablePath(), headless:'shell', protocolTimeout:150000});
const page = await browser.newPage();
await page.setViewport({width:540, height:960, deviceScaleFactor:2});
await page.evaluateOnNewDocument((s, ref, th) => {
  localStorage.setItem('sb-'+ref+'-auth-token', s);
  localStorage.setItem('mr_sound', 'false');
  localStorage.setItem('mr_vib', 'false');
  localStorage.setItem('mr_theme', th);
}, JSON.stringify(session), REF, theme);
await page.setRequestInterception(true);
page.on('request', (req) => {
  const cors = {'access-control-allow-origin':'*','access-control-allow-credentials':'true','access-control-allow-headers':'*','access-control-allow-methods':'*'};
  if (req.url().includes('fonts.googleapis.com') || req.url().includes('fonts.gstatic.com')) {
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

console.log('shottheme', theme, stage, ': pornit');
await page.goto('file:///home/user/mintea-rapida/dist/index.html', {waitUntil:'domcontentloaded', timeout:30000});
await sleep(1800);

if (stage === 'games') { await clickText('Jocuri'); await sleep(700); }
if (stage === 'cursuri') { await clickText('Cursuri'); await sleep(700); }
if (stage === 'grp') { await clickText('Jocuri'); await sleep(700); await clickText('Jocuri cu cifre'); await sleep(700); }
if (stage === 'terms') { await clickText('Termeni și condiții'); await sleep(700); }
if (stage === 'privacy') { await clickText('Confidențialitate'); await sleep(700); }
if (stage === 'tests') { await clickText('Teste'); await sleep(700); }
if (['readtest', 'citire', 'intrebare', 'feedback'].includes(stage)) { await clickText('Teste'); await sleep(700); await clickText('Teste viteză de citire'); await sleep(700); }
if (['citire', 'intrebare', 'feedback'].includes(stage)) {
  await clickText('Începător'); await sleep(500);
  await clickText('Pornește cronometrul'); await sleep(1000);
  await page.evaluate(() => { const w = window; w.__f = Date.now() + 41000; Date.now = () => w.__f; });
}
if (['intrebare', 'feedback'].includes(stage)) { await clickText('Am terminat de citit'); await sleep(500); }
if (stage === 'feedback') {
  const ok = await page.evaluate(() => {
    const el = [...document.querySelectorAll('button')].find((b) => b.className.includes('text-left') && !b.disabled);
    if (el) { el.click(); return true; }
    return false;
  });
  if (!ok) throw new Error('opțiune negăsită');
  await sleep(400);
}

const out = `video/qa-theme-${theme}-${stage}.png`;
await page.screenshot({path: out});
console.log('salvat:', out);
await browser.close();
