// Dovada pilulei „Record nou!": record de start injectat în localStorage (mr_guest),
// apoi o rulare perfectă a jocului „Calcul rapid" (Ușor) care îl bate → pilula afișată.
// Răspunsul corect e determinist: promptul e aritmetică pură (a + b, a − b, a × b).
// Rulează pe mobil + desktop (RO) și o dată în RU (pilula „Новый рекорд!").
import chromium from '@sparticuz/chromium';
import { chromium as pw } from 'playwright-core';

const BASE = 'http://localhost:3000';
const OUT = process.argv[2] || 'audit-ui/dovada-record';
const RUNS = [
  { w: 390, h: 844, tag: 'mobil', lang: 'ro' },
  { w: 1440, h: 900, tag: 'desktop', lang: 'ro' },
  { w: 390, h: 844, tag: 'mobil-ru', lang: 'ru' },
];

const exePath = await chromium.executablePath();
const env = { ...process.env, LD_LIBRARY_PATH: '/tmp/al2023/lib' };
const browser = await pw.launch({ executablePath: exePath, args: chromium.args, env });

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function evalExpr(raw) {
  const s = raw
    .replace(/[−–—]/g, '-')
    .replace(/[×xX·]/g, '*')
    .replace(/[^0-9+\-*]/g, '')
    .trim();
  if (!/^[\d+\-*\s]+$/.test(s) || !/\d/.test(s)) return null;
  try {
    const v = Function(`"use strict"; return (${s});`)();
    return Number.isFinite(v) ? v : null;
  } catch {
    return null;
  }
}

async function readQuestion(page) {
  return page.evaluate(() => {
    const texts = [];
    for (const el of document.querySelectorAll('div,span,p,h1,h2,h3')) {
      const t = el.innerText || '';
      if (t.length < 40 && /\d+\s*[+×−xX*/-]\s*\d+/.test(t)) texts.push(t.trim());
    }
    return texts.sort((a, b) => a.length - b.length)[0] || '';
  });
}

async function playPerfect(page) {
  await page.goto(`${BASE}/calcul-rapid/1`, { waitUntil: 'networkidle', timeout: 45000 });
  const levelCard = page.locator('button.level-btn').first();
  try {
    await levelCard.waitFor({ timeout: 4000 });
    await levelCard.click();
    await sleep(400);
  } catch {
    /* jocul a pornit direct */
  }
  const t0 = Date.now();
  while (Date.now() - t0 < 80_000) {
    if (await page.locator('h2.text-6xl').count()) break;
    const opts = page.locator('button.opt-btn');
    const n = await opts.count();
    if (n > 0) {
      const val = evalExpr(await readQuestion(page));
      if (val !== null) {
        for (let i = 0; i < n; i++) {
          const txt = (await opts.nth(i).innerText()).trim().split('\n').pop().trim();
          if (Number(txt) === val) {
            await opts
              .nth(i)
              .click({ timeout: 3000 })
              .then(() => sleep(220))
              .catch(() => {});
            break;
          }
        }
      }
    }
    await sleep(150);
  }
  await sleep(800);
  return (await page.locator('h2.text-6xl').count())
    ? (await page.locator('h2.text-6xl').first().innerText()).trim()
    : '—';
}

for (const { w, h, tag, lang } of RUNS) {
  const ctx = await browser.newContext({
    viewport: { width: w, height: h },
    locale: lang === 'ru' ? 'ru-RU' : 'ro-RO',
    deviceScaleFactor: 1,
  });
  const page = await ctx.newPage();
  // Record de start (20 pct) + limba cerută, înainte de prima randare a aplicației.
  await page.goto(`${BASE}/`, { waitUntil: 'domcontentloaded', timeout: 45000 });
  await page.evaluate((l) => {
    localStorage.setItem('mr_guest', JSON.stringify({ best: { calc_0: 20, calc_1: 20 } }));
    localStorage.setItem('mr_lang', l);
  }, lang);
  await page.reload({ waitUntil: 'networkidle' });

  const score = await playPerfect(page);
  await sleep(900);
  const pillTxt = lang === 'ru' ? 'Новый рекорд' : 'Record nou!';
  const pill = await page.locator(`text=${pillTxt}`).count();
  console.log(`[${tag}/${lang}] scor: ${score} (record vechi 20) | pilulă „${pillTxt}": ${pill > 0 ? 'DA' : 'NU'}`);
  await page.screenshot({ path: `${OUT}/record-${tag}-record-batut.png`, fullPage: false });
  await ctx.close();
}

await browser.close();
console.log('Gata:', OUT);
