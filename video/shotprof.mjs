import puppeteer from 'puppeteer-core';
import chromium from '@sparticuz/chromium';
const CH = chromium.default ?? chromium;
const REF = 'hqqdijquzafodbvxxlbl';
const b64u = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
const jwt = [b64u({alg:'HS256',typ:'JWT'}), b64u({sub:'11111111-2222-3333-4444-555555555555',aud:'authenticated',role:'authenticated',email:'maria@mintea.example',exp:Math.floor(Date.now()/1000)+86400,iat:Math.floor(Date.now()/1000),session_id:'s1',iss:'supabase'}),'sig'].join('.');
const session = {access_token:jwt, token_type:'bearer', expires_in:3600, expires_at:Math.floor(Date.now()/1000)+86400, refresh_token:'r', user:{id:'11111111-2222-3333-4444-555555555555',aud:'authenticated',role:'authenticated',email:'maria@mintea.example',user_metadata:{},app_metadata:{provider:'email',providers:['email']},created_at:new Date().toISOString()}};

const browser = await puppeteer.launch({args:CH.args, executablePath: await CH.executablePath(), headless:'shell', protocolTimeout:150000});
const page = await browser.newPage();
await page.setViewport({width:540, height:960, deviceScaleFactor:2});
await page.evaluateOnNewDocument((s, ref, uid) => {
  localStorage.setItem('sb-'+ref+'-auth-token', s);
  const prog = { coins: 210, xp: 950, level: 3, totalScore: 480, gamesPlayed: Array(22).fill('math_sums'), streak: 2, bestStreak: 4, unlockedBadges: ['first_step','warmup_10','effort_3','marathon_30','record_hunter','streak_3','practice_5','combo_5','sharpshooter','star_12','star_36','explorer_4','advanced_hero','strategist','read_first','read_5','read_levels_3','read_fast_200'], readTests: 8, readSpeedSum: 1080, readBest: 178, readLevels: [1,2,3,4] };
  localStorage.setItem('mr_prog_' + uid, JSON.stringify(prog));
  localStorage.setItem('mr_read_best_' + uid, JSON.stringify({1:152,2:165,3:178}));
}, JSON.stringify(session), REF, '11111111-2222-3333-4444-555555555555');
await page.setRequestInterception(true);
page.on('request', (req) => {
  const url = req.url();
  const cors = {'access-control-allow-origin':'*','access-control-allow-credentials':'true','access-control-allow-headers':'*','access-control-allow-methods':'*'};
  const json = (body) => req.respond({status:200, contentType:'application/json', headers:cors, body:JSON.stringify(body)});
  if (url.includes('supabase.co')) {
    if (req.method() === 'OPTIONS') return req.respond({status:204, headers:cors, body:''});
    if (url.includes('/rest/v1/profiles')) return json({name:'Maria',avatar:'🐼'});
    return json([]);
  }
  return req.continue();
});
await page.goto('file:///home/user/mintea-rapida/dist/index.html', { waitUntil: 'domcontentloaded', timeout: 30000 });
await new Promise(r => setTimeout(r, 2000));
const idx = await page.evaluate(() => {
  const bs = Array.from(document.querySelectorAll('button'));
  console.log('BUTTONS: ' + JSON.stringify(bs.map(b => b.textContent.trim())));
  const b = bs.find(x => x.textContent.trim().includes('🐼') || x.textContent.includes('Maria'));
  return b ? bs.indexOf(b) : -1;
});
console.log('idx=' + idx);
if (idx < 0) {
  const all = await page.evaluate(() => Array.from(document.querySelectorAll('button')).map(b => b.textContent.trim()));
  console.log('ALL BUTTONS: ' + JSON.stringify(all));
  throw new Error('buton profil nu a fost găsit');
}
await page.evaluate((i) => { document.querySelectorAll('button')[i].click(); }, idx);
await new Promise(r => setTimeout(r, 2500));
await new Promise(r => setTimeout(r, 1500));
await page.screenshot({ path: 'video/qa14_profil.png', animations: 'disabled' });
console.log('shot saved, profil button idx=' + idx);
await browser.close();
