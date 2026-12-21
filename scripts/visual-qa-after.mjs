// Validare Visual QA DUPĂ remedierea vizuală (etapa 2).
// Variante: 390 RO light (principal) + 390 RU light + 390 RO dark + 1440 RO light.
// Fiecare context joacă o rundă reală (Calcul rapid nivel 2) pentru ResultView
// și bannerul de sfat de după rundă.
import chromium from '@sparticuz/chromium';
import { chromium as pw } from 'playwright-core';

const BASE = 'http://localhost:3000';
const OUT = process.argv[2] || 'audit-ui/visual-qa/dupa';
const VARIANTS = [
  { tag: '390-ro-light', w: 390, h: 844, lang: 'ro', dark: false, full: true },
  { tag: '390-ru-light', w: 390, h: 844, lang: 'ru', dark: false },
  { tag: '390-ro-dark', w: 390, h: 844, lang: 'ro', dark: true },
  { tag: '1440-ro-light', w: 1440, h: 900, lang: 'ro', dark: false },
];

const exePath = await chromium.executablePath();
const env = { ...process.env, LD_LIBRARY_PATH: '/tmp/al2023/lib' };
const browser = await pw.launch({ executablePath: exePath, args: chromium.args, env });

for (const v of VARIANTS) {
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
  await page.waitForTimeout(900);
  await page.screenshot({ path: S('home'), fullPage: true });

  await page.goto(`${BASE}/progres`, { waitUntil: 'networkidle', timeout: 45000 });
  await page.waitForTimeout(900);
  await page.screenshot({ path: S('progres'), fullPage: true });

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
  await page.waitForTimeout(1000);
  const ok = await page.locator('h2.text-6xl').count();
  console.log(`result (${ok > 0 ? 'DA' : 'NU'})`);
  await page.screenshot({ path: S('result'), fullPage: true });

  await page.goto(`${BASE}/calcul-rapid`, { waitUntil: 'networkidle', timeout: 45000 });
  await page.waitForTimeout(900);
  await page.screenshot({ path: S('pick-dupa') });

  if (v.full) {
    // acoperire suplimentară pe varianta principală: huburi, cont, clasament + elemente
    for (const [route, name] of [
      ['/jocuri', 'hub-jocuri'],
      ['/teste', 'hub-teste'],
      ['/cursuri', 'hub-cursuri'],
      ['/cont', 'cont'],
      ['/clasament', 'clasament'],
    ]) {
      await page.goto(`${BASE}${route}`, { waitUntil: 'networkidle', timeout: 45000 });
      await page.waitForTimeout(700);
      await page.screenshot({ path: S(name) });
    }

    async function shot(loc, name) {
      try {
        await loc.first().scrollIntoViewIfNeeded();
        await page.waitForTimeout(150);
        await loc.first().screenshot({ path: `${OUT}/${name}.png` });
        console.log(name + '.png');
      } catch (e) {
        console.log(`!! ${name}: ${String(e).slice(0, 80)}`);
      }
    }
    await page.goto(`${BASE}/`, { waitUntil: 'networkidle', timeout: 45000 });
    await page.waitForTimeout(800);
    await shot(page.locator('button:has-text("Nou")'), 'dupa-sugestie-card');
    await shot(page.locator('.free-games').first().locator('button').first(), 'dupa-card-gratuit');

    await page.goto(`${BASE}/progres`, { waitUntil: 'networkidle', timeout: 45000 });
    await page.waitForTimeout(800);
    await shot(page.locator('text=Stele pe zile'), 'dupa-titlu-stea');
    await shot(page.locator('text=Pentru părinți'), 'dupa-titlu-user');

    await page.goto(`${BASE}/calcul-rapid`, { waitUntil: 'networkidle', timeout: 45000 });
    await page.waitForTimeout(800);
    await shot(page.locator('text=Ultima rundă a fost'), 'dupa-banner-sfat');
    await shot(page.locator('text=Recordul tău la acest nivel'), 'dupa-record-rezultat').catch(() => {});
  }

  await ctx.close();
}

await browser.close();
console.log('Gata.');
