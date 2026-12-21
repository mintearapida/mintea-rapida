// Matrice de validare completă (etapa 3): 390/1440 × RO/RU × light/dark
// + verificări 320px și 768px pe zonele cu risc de suprapunere/decupare.
// Fiecare combinație joacă o rundă reală pentru ResultView.
import chromium from '@sparticuz/chromium';
import { chromium as pw } from 'playwright-core';

const BASE = 'http://localhost:3000';
const OUT = process.argv[2] || 'audit-ui/visual-qa/matrice';
const COMBOS = [];
for (const w of [390, 1440]) for (const lang of ['ro', 'ru']) for (const dark of [false, true])
  COMBOS.push({ tag: `${w}-${lang}-${dark ? 'dark' : 'light'}`, w, h: w === 390 ? 844 : 900, lang, dark });
const EXTRA = [
  { tag: '320-ro-light', w: 320, h: 700, lang: 'ro', dark: false },
  { tag: '768-ro-light', w: 768, h: 900, lang: 'ro', dark: false },
];

const exePath = await chromium.executablePath();
const env = { ...process.env, LD_LIBRARY_PATH: '/tmp/al2023/lib' };
const browser = await pw.launch({ executablePath: exePath, args: chromium.args, env });

for (const v of [...COMBOS, ...EXTRA]) {
  console.log(`--- ${v.tag} ---`);
  const ctx = await browser.newContext({
    viewport: { width: v.w, height: v.h },
    locale: v.lang === 'ru' ? 'ru-RU' : 'ro-RO',
    deviceScaleFactor: 1,
  });
  await ctx.addInitScript(
    ([lang, dark]) => {
      localStorage.setItem('mr_lang', lang);
      localStorage.setItem('mr_theme', dark ? 'dark' : 'light');
    },
    [v.lang, v.dark],
  );
  const page = await ctx.newPage();
  const S = (n) => `${OUT}/${n}-${v.tag}.png`;

  await page.goto(`${BASE}/`, { waitUntil: 'networkidle', timeout: 45000 });
  await page.waitForTimeout(800);
  await page.screenshot({ path: S('home') });

  await page.goto(`${BASE}/progres`, { waitUntil: 'networkidle', timeout: 45000 });
  await page.waitForTimeout(800);
  await page.screenshot({ path: S('progres') });

  await page.goto(`${BASE}/jocuri`, { waitUntil: 'networkidle', timeout: 45000 });
  await page.waitForTimeout(600);
  await page.screenshot({ path: S('hub-jocuri') });

  await page.goto(`${BASE}/teste`, { waitUntil: 'networkidle', timeout: 45000 });
  await page.waitForTimeout(600);
  await page.screenshot({ path: S('hub-teste') });

  await page.goto(`${BASE}/cursuri`, { waitUntil: 'networkidle', timeout: 45000 });
  await page.waitForTimeout(600);
  await page.screenshot({ path: S('hub-cursuri') });

  // rundă reală → ResultView
  await page.goto(`${BASE}/calcul-rapid/2`, { waitUntil: 'networkidle', timeout: 45000 });
  const rulesBtn = page.locator('button:has-text("Am înțeles"), button:has-text("Понятно")');
  if (await rulesBtn.count()) await rulesBtn.first().click({ timeout: 5000 }).catch(() => {});
  await page.waitForSelector('button.opt-btn', { timeout: 20000 });
  for (let i = 0; i < 55; i++) {
    if (await page.locator('h2.text-6xl').count()) break;
    const opts = page.locator('button.opt-btn');
    if (await opts.count()) await opts.first().click({ timeout: 800 }).catch(() => {});
    await page.waitForTimeout(900);
  }
  await page.waitForTimeout(800);
  const ok = (await page.locator('h2.text-6xl').count()) > 0;
  console.log(`result: ${ok ? 'DA' : 'NU'}`);
  await page.screenshot({ path: S('result') });

  await ctx.close();
}

await browser.close();
console.log('Matrice completă.');
