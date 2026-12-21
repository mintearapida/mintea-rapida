// Audit Learning Design — dovezi reale din aplicație pentru câte o activitate
// de calcul / atenție / citire: (1) descrierea de pe card, (2) momentul
// feedbackului imediat după o greșeală REALĂ (alegere greșită intenționat),
// (3) ecranul de rezultat după rundă. RO + verificare card RU.
const chromium = require('@sparticuz/chromium').default ?? require('@sparticuz/chromium');
const { chromium: pw } = require('playwright-core');

const BASE = 'http://localhost:3000';
const OUT = 'audit-ui/etapa-5-learning-design';
const VW = { width: 390, height: 844 };

const env = { ...process.env, LD_LIBRARY_PATH: '/tmp/al2023/lib' };

(async () => {
const exePath = await chromium.executablePath();

async function cardShot(page, name, tag, path = 'jocuri') {
  await page.goto(`${BASE}/${path}`, { waitUntil: 'networkidle', timeout: 45000 });
  await page.waitForTimeout(600);
  const t = page.locator(`text=${name}`).first();
  const bb = await t.boundingBox();
  if (bb) {
    await page.screenshot({
      path: `${OUT}/CARD-${tag}.png`,
      clip: { x: 12, y: Math.max(0, bb.y - 36), width: 366, height: 150 },
    });
    console.log(`✓ card ${tag}`);
  } else {
    console.log(`✗ card ${tag} negăsit`);
  }
}

async function startGame(page, slug) {
  await page.goto(`${BASE}/${slug}/1`, { waitUntil: 'networkidle', timeout: 45000 });
  const rb = page.locator('button:has-text("Am înțeles")');
  if (await rb.count()) await rb.first().click({ timeout: 5000 }).catch(() => {});
  await page.waitForSelector('button.opt-btn', { timeout: 20000 });
}

async function promptText(page) {
  return page.evaluate(() => {
    const el = document.querySelector('.anim-fade-up .w-full');
    return el ? el.innerText : '';
  });
}

// ---- logici de răspuns GREȘIT intenționat (o singură dată) ----
async function wrongCalc(page) {
  const txt = await promptText(page);
  const m = txt.match(/(\d+)\s*([+−\-×x*])\s*(\d+)/);
  const opts = page.locator('button.opt-btn');
  const texts = await opts.allInnerTexts();
  let bad = 0;
  if (m) {
    const a = parseInt(m[1], 10);
    const op = m[2];
    const b = parseInt(m[3], 10);
    const val = op === '+' ? a + b : op === '×' || op === 'x' || op === '*' ? a * b : a - b;
    bad = texts.findIndex((t) => parseInt(t.replace(/\D/g, ''), 10) !== val);
    if (bad < 0) bad = 0;
  }
  await opts.nth(bad).click();
  return txt;
}

async function wrongColor(page) {
  const inkIdx = await page.evaluate(() => {
    const el = document.querySelector('.anim-fade-up .w-full span[style]');
    if (!el) return -1;
    const c = getComputedStyle(el).color;
    const palette = ['rgb(229, 72, 77)', 'rgb(43, 123, 246)', 'rgb(24, 163, 105)', 'rgb(214, 157, 0)', 'rgb(255, 122, 0)', 'rgb(139, 92, 246)'];
    return palette.indexOf(c);
  });
  const opts = page.locator('button.opt-btn');
  const n = await opts.count();
  const bad = (inkIdx + 1) % Math.max(n, 1);
  await opts.nth(bad).click();
  return `inkIdx=${inkIdx}, click greșit pe #${bad}`;
}

async function captureShownWord(page) {
  // faza de afișare: span.text-4xl conține cuvântul
  for (let i = 0; i < 200; i++) {
    const w = await page.evaluate(() => {
      const el = document.querySelector('span.text-4xl');
      return el ? el.textContent.trim() : '';
    });
    if (w && w !== '…' && w.length > 1) return w;
    await page.waitForTimeout(80);
  }
  return '';
}

async function pickRead(page, shownWord, wantWrong) {
  await page.waitForSelector('button.opt-btn', { timeout: 15000 });
  const opts = page.locator('button.opt-btn');
  const texts = await opts.allInnerTexts();
  const good = texts.findIndex((t) => t.trim() === shownWord.trim());
  let idx;
  if (wantWrong) {
    idx = texts.findIndex((t) => t.trim() !== shownWord.trim());
    if (idx < 0) idx = 0;
  } else {
    idx = good >= 0 ? good : 0;
  }
  await opts.nth(idx).click();
  return idx;
}

const browser = await pw.launch({ executablePath: exePath, args: chromium.args, env });

// ---------- CALC ----------
{
  const page = await browser.newPage({ viewport: VW });
  await cardShot(page, 'Calcul rapid', 'calc-ro');
  await startGame(page, 'calcul-rapid');
  const q = await wrongCalc(page);
  await page.waitForTimeout(250);
  await page.screenshot({ path: `${OUT}/GRESEALA-calc-ro.png` });
  console.log(`✓ calc greșeală: "${q.replace(/\n/g, ' ')}"`);
  // runda se termină prin cronometru (30s)
  await page.waitForSelector('h2.text-6xl', { timeout: 45000 });
  await page.waitForTimeout(700);
  await page.screenshot({ path: `${OUT}/REZULTAT-calc-ro.png` });
  console.log('✓ calc rezultat');
  await page.close();
}

// ---------- COLOR ----------
{
  const page = await browser.newPage({ viewport: VW });
  await cardShot(page, 'Culorile', 'color-ro', 'jocuri/att');
  // cont de test documentat (audit-ld) — jocurile de atenție cer cont;
  // se autentifică o singură dată, apoi se șterge contul la finalul auditului
  await page.goto(`${BASE}/culorile/1`, { waitUntil: 'domcontentloaded', timeout: 30000 });
  await page.waitForTimeout(1200);
  const userInput = page.locator('input').first();
  if (await userInput.count()) {
    await userInput.fill('audit-ld');
    await page.locator('input[type="password"]').fill('AuditLd!2026');
    await page.locator('button:has-text("Intră")').click();
    await page.waitForTimeout(2500);
  }
  console.log('login stare:', (await page.evaluate(() => document.body.innerText)).slice(0, 80).replace(/\n/g, ' '));
  await startGame(page, 'culorile');
  const info = await wrongColor(page);
  await page.waitForTimeout(250);
  await page.screenshot({ path: `${OUT}/GRESEALA-color-ro.png` });
  console.log(`✓ color greșeală: ${info}`);
  await page.waitForSelector('h2.text-6xl', { timeout: 45000 });
  await page.waitForTimeout(700);
  await page.screenshot({ path: `${OUT}/REZULTAT-color-ro.png` });
  console.log('✓ color rezultat');
  await page.close();
}

// ---------- READ ----------
{
  const page = await browser.newPage({ viewport: VW });
  await cardShot(page, 'Citire rapidă', 'read-ro');
  await startGame(page, 'citire-rapida');
  let firstWrong = true;
  for (let r = 0; r < 10; r++) {
    const w = await captureShownWord(page);
    await page.waitForSelector('button.opt-btn', { timeout: 15000 });
    if (firstWrong) {
      await pickRead(page, w, true);
      await page.waitForTimeout(250);
      await page.screenshot({ path: `${OUT}/GRESEALA-read-ro.png` });
      console.log(`✓ read greșeală: cuvânt afișat "${w}"`);
      firstWrong = false;
      await page.waitForTimeout(500);
    } else {
      await pickRead(page, w, false);
      await page.waitForTimeout(500);
    }
  }
  await page.waitForSelector('h2.text-6xl', { timeout: 30000 });
  await page.waitForTimeout(700);
  await page.screenshot({ path: `${OUT}/REZULTAT-read-ro.png` });
  console.log('✓ read rezultat');
  await page.close();
}

// ---------- RU: cardurile în rusă ----------
{
  const page = await browser.newPage({ viewport: VW, locale: 'ru-RU' });
  await page.addInitScript(() => localStorage.setItem('mr_lang', 'ru'));
  await page.goto(`${BASE}/jocuri`, { waitUntil: 'networkidle', timeout: 45000 });
  await page.waitForTimeout(700);
  await page.screenshot({ path: `${OUT}/CARD-jocuri-ru.png`, fullPage: true });
  console.log('✓ carduri RU');
  await page.close();
}

await browser.close();
console.log('DONE');
})().catch((e) => { console.error('ESEC:', e.message); process.exit(1); });
