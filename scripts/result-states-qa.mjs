// Etapa 4 §11: fiecare stare vizuală de rezultat e verificată SEPARAT pe
// aplicația reală. Forțăm stările prin runde cu răspunsuri corecte/greșite
// (calculate din întrebare) + seed de recorduri în localStorage (date de test
// locale — fără modificarea comportamentului de producție).
// Verifică și transferul de rețea al ilustrației de moment (§10).
import chromium from '@sparticuz/chromium';
import { chromium as pw } from 'playwright-core';

const BASE = process.argv[3] || 'http://localhost:3000';
const OUT = process.argv[2] || 'audit-ui/visual-qa/stari-rezultat';
// folosire: node scripts/result-states-qa.mjs <outDir> <baseUrl>
const GAME_URL = `${BASE}/calcul-rapid/2`;

function env() {
  return { ...process.env, LD_LIBRARY_PATH: '/tmp/al2023/lib' };
}

async function openGame(page) {
  await page.goto(GAME_URL, { waitUntil: 'networkidle', timeout: 45000 });
  // intro „Cum se joacă” („Am înțeles”/„Понятно”) acoperă altfel opțiunile
  await page
    .getByRole('button', { name: /Am înțeles|Понятно/ })
    .first()
    .click({ timeout: 4000 })
    .catch(() => {});
}

async function answerRound(page, mode) {
  // mode: 'corect' | 'gresit' | 'alternant'
  let i = 0;
  for (let guard = 0; guard < 200; guard++) {
    if (await page.locator('h2.text-6xl').count()) break;
    const opts = page.locator('button.opt-btn:visible:enabled');
    const n = await opts.count();
    if (!n) {
      await page.waitForTimeout(400);
      continue;
    }
    const body = await page.evaluate(() => document.body.innerText);
    const m = body.match(/(\d+)\s*([+\u2212\-\u00d7x*])\s*(\d+)/);
    let clickIdx = 0;
    if (m) {
      const a = parseInt(m[1], 10);
      const op = m[2];
      const b = parseInt(m[3], 10);
      const val = op === '+' ? a + b : op === '\u2212' || op === '-' ? a - b : a * b;
      const texts = await opts.allInnerTexts();
      const good = texts.findIndex((t) => parseInt(t.replace(/\D/g, ''), 10) === val);
      const bad = texts.findIndex((t) => parseInt(t.replace(/\D/g, ''), 10) !== val);
      const wantGood = mode === 'corect' || (mode === 'alternant' && i % 2 === 0);
      clickIdx = wantGood ? (good >= 0 ? good : 0) : (bad >= 0 ? bad : 0);
    }
    await opts.nth(clickIdx).click({ timeout: 1500 }).catch(() => {});
    i++;
    if (i % 15 === 0) console.log(`  ...rundă în desfășurare (${i} clickuri)`);
    await page.waitForTimeout(650);
  }
  return i;
}

async function setBest(page, bestObj) {
  await page.evaluate((b) => {
    localStorage.setItem('mr_guest', JSON.stringify({ best: b }));
  }, bestObj);
  await page.reload({ waitUntil: 'networkidle' });
}

const ALL_BADGES = [
  'advanced_hero', 'combo_5', 'daily_game', 'daily_plays', 'daily_stars', 'effort_3',
  'explorer_4', 'first_step', 'marathon_30', 'practice_5', 'read_5', 'read_fast_200',
  'read_first', 'read_levels_3', 'record_hunter', 'sharpshooter', 'star_12', 'star_36',
  'strategist', 'streak_3', 'streak_7', 'warmup_10',
];

async function seedAllBadges(page) {
  // date de test locale: toate insignele aparent deblocate → nicio insignă
  // „nouă" în rundă (stare finalizat curată, fără evenimente simultane)
  await page.evaluate((ids) => {
    localStorage.setItem(
      'mr_prog_guest',
      JSON.stringify({
        unlockedBadges: ids,
        badgeDates: Object.fromEntries(ids.map((i) => [i, '2026-12-20'])),
        gamesPlayed: ['calc', 'flash', 'read', 'pairs'],
        plays: 5,
        recent: [],
      }),
    );
  }, ALL_BADGES);
  await page.reload({ waitUntil: 'networkidle' });
}

async function resultArt(page) {
  return page.evaluate(() => {
    const el = document.querySelector('.anim-big-pop .art');
    if (!el) return 'LIPSEȘTE';
    const m = getComputedStyle(el).backgroundImage.match(/toy(\d+)\.webp/);
    return m ? `toy${m[1]}` : getComputedStyle(el).backgroundImage.slice(0, 60);
  });
}

const EXPECT = {
  deblocare: 'toy17',
  modest: 'toy18',
  excelent: 'toy13',
  record: 'toy14',
  finalizat: 'toy15',
};

const exePath = await chromium.executablePath();
const browser = await pw.launch({ executablePath: exePath, args: chromium.args, env: env() });
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
let page = await ctx.newPage();

// §10: măsurăm transferul de imagini pe ecranul de rezultat
const imgBytes = {};
page.on('response', async (r) => {
  const u = r.url();
  if (/\/toy\d+\.webp$/.test(u)) {
    try {
      const buf = await r.body();
      imgBytes[u.split('/').pop()] = (imgBytes[u.split('/').pop()] || 0) + buf.length;
    } catch {}
  }
});

async function playCase(name, mode, seed) {
  if (seed) await setBest(page, seed);
  else {
    await openGame(page);
  }
  const rulesBtn = page.locator('button:has-text("Am înțeles")');
  if (await rulesBtn.count()) await rulesBtn.first().click({ timeout: 5000 }).catch(() => {});
  await page.waitForSelector('button.opt-btn', { timeout: 20000 });
  await answerRound(page, mode);
  await page.waitForTimeout(1000);
  const art = await resultArt(page);
  const stars = await page.evaluate(
    () => document.querySelectorAll('[class*="anim-star-"].fill-amber-400').length,
  );
  const ok = art === EXPECT[name];
  console.log(`${ok ? '✓' : '✗'} ${name}: art=${art} (așteptat ${EXPECT[name]}), stele=${stars}`);
  await page.screenshot({ path: `${OUT}/${name}.png` });
  return ok;
}

// 1) profil proaspăt, 0 puncte + insignă nouă → deblocare
await openGame(page);
const r1 = await playCase('deblocare', 'gresit', null);

// 2) fără insignă nouă, 0 puncte → modest
const r2 = await playCase('modest', 'gresit', null);

// Context nou: o rundă perfectă „absoarbe" toate evenimentele simultane
// (Primul pas, combo, 3 stele fără greșeli, misiunea zilnică), apoi runda
// mixtă rămâne curată pentru starea „finalizat".
await ctx.close();
const ctx2 = await browser.newContext({ viewport: { width: 390, height: 844 } });
const page2 = await ctx2.newPage();
page2.on('response', async (r) => {
  const u = r.url();
  if (/\/toy\d+\.webp$/.test(u)) {
    try {
      const buf = await r.body();
      imgBytes[u.split('/').pop()] = (imgBytes[u.split('/').pop()] || 0) + buf.length;
    } catch {}
  }
});
globalThis.__page2 = page2;

// refolosim playCase/resultArt/setBest cu page2 prin swap
page = page2;

// 3) record mare + rundă perfectă → excelent (3 stele, fără record)
await openGame(page);
const r3 = await playCase('excelent', 'corect', { calc_1: 999, calc_2: 999 });

// 4) runda mixtă (fără evenimente posibile) → finalizat (1–2 stele)
await openGame(page);
const rb2 = page.locator('button:has-text("Am înțeles")');
if (await rb2.count()) await rb2.first().click({ timeout: 5000 }).catch(() => {});
await page.waitForSelector('button.opt-btn', { timeout: 20000 });
await answerRound(page, 'alternant');
await page.waitForTimeout(1000);
const art4 = await resultArt(page);
const ok4 = art4 === EXPECT.finalizat;
console.log(`${ok4 ? '✓' : '✗'} finalizat: art=${art4} (așteptat ${EXPECT.finalizat})`);
await page.screenshot({ path: `${OUT}/finalizat.png` });

// 5) record mic + rundă perfectă → record (coroană DOAR la record real)
const r5 = await playCase('record', 'corect', { calc_1: 5, calc_2: 5 });

console.log('transfer imagini pe ecranele de rezultat (bytes):', JSON.stringify(imgBytes));
const allOk = r1 && r2 && r3 && ok4 && r5;
console.log(allOk ? 'TOATE STĂRILE CORECTE' : 'STĂRI INCORECTE — vezi mai sus');
await browser.close();
process.exit(allOk ? 0 : 1);
