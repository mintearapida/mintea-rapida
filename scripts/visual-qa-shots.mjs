// Capturi pentru auditul Visual QA — Art (toyN) vs. simboluri/emoji/pictograme
// în huburi, profil (progres) și rezultate. Același profil ca audit-ui:
// RO, temă deschisă, oaspete, deviceScaleFactor 1.
// Folosește doar starea REALĂ a aplicației (fără modificări de cod).
import chromium from '@sparticuz/chromium';
import { chromium as pw } from 'playwright-core';

const BASE = 'http://localhost:3000';
const OUT = process.argv[2] || 'audit-ui/visual-qa/capturi';
const WIDTHS = [
  { w: 390, h: 844 },
  { w: 1440, h: 900 },
];

const exePath = await chromium.executablePath();
const env = { ...process.env, LD_LIBRARY_PATH: '/tmp/al2023/lib' };
const browser = await pw.launch({ executablePath: exePath, args: chromium.args, env });

for (const { w, h } of WIDTHS) {
  console.log(`--- ${w}px ---`);
  const ctx = await browser.newContext({
    viewport: { width: w, height: h },
    locale: 'ro-RO',
    deviceScaleFactor: 1,
  });
  const page = await ctx.newPage();

  // 1. HomeView — Art (toy0-7) + cardurile de sugestii (toy8-10 lipsă)
  await page.goto(`${BASE}/`, { waitUntil: 'networkidle', timeout: 45000 });
  await page.waitForTimeout(900);
  await page.screenshot({ path: `${OUT}/home-${w}.png`, fullPage: true });
  console.log(`home-${w}.png`);

  // 2. GamesHubView (titlu „Jocuri" — emoji-ul din cheia tr e strip-uit)
  await page.goto(`${BASE}/jocuri`, { waitUntil: 'networkidle', timeout: 45000 });
  await page.waitForTimeout(700);
  await page.screenshot({ path: `${OUT}/hub-jocuri-${w}.png` });
  console.log(`hub-jocuri-${w}.png`);

  // 3. CoursesHubView (titlu „Cursuri")
  await page.goto(`${BASE}/cursuri`, { waitUntil: 'networkidle', timeout: 45000 });
  await page.waitForTimeout(700);
  await page.screenshot({ path: `${OUT}/hub-cursuri-${w}.png` });
  console.log(`hub-cursuri-${w}.png`);

  // 4. Progres (profil: avatar → Emoji→Glyph, etichete cu emoji în chei)
  await page.goto(`${BASE}/progres`, { waitUntil: 'networkidle', timeout: 45000 });
  await page.waitForTimeout(900);
  await page.screenshot({ path: `${OUT}/progres-${w}.png`, fullPage: true });
  console.log(`progres-${w}.png`);

  // 5. PickView (bannerul de sfat „💡" e text JSX brut)
  await page.goto(`${BASE}/calcul-rapid`, { waitUntil: 'networkidle', timeout: 45000 });
  await page.waitForTimeout(700);
  await page.screenshot({ path: `${OUT}/pick-${w}.png` });
  console.log(`pick-${w}.png`);

  // 6. ResultView — rundă completă (Calcul rapid, nivel 2), ca audit-result.mjs
  await page.goto(`${BASE}/calcul-rapid/2`, { waitUntil: 'networkidle', timeout: 45000 });
  // P0-3: la prima pornire, regulile jocului apar înaintea rundei.
  const rulesBtn = page.locator('button:has-text("Am înțeles")');
  if (await rulesBtn.count()) await rulesBtn.first().click({ timeout: 5000 }).catch(() => {});
  await page.waitForSelector('button.opt-btn', { timeout: 20000 });
  for (let i = 0; i < 55; i++) {
    if (await page.locator('h2.text-6xl').count()) break;
    const opts = page.locator('button.opt-btn');
    if (await opts.count()) {
      await opts.first().click({ timeout: 800 }).catch(() => {});
    }
    await page.waitForTimeout(900);
  }
  await page.waitForTimeout(1000);
  const ok = await page.locator('h2.text-6xl').count();
  console.log(`result-${w}.png (rezultat detectat: ${ok > 0 ? 'DA' : 'NU'})`);
  await page.screenshot({ path: `${OUT}/result-${w}.png`, fullPage: true });

  // 7. PickView DUPĂ rundă — nivelul jucat are istoric → bannerul de sfat
  await page.goto(`${BASE}/calcul-rapid`, { waitUntil: 'networkidle', timeout: 45000 });
  await page.waitForTimeout(900);
  await page.screenshot({ path: `${OUT}/pick-dupa-${w}.png` });
  console.log(`pick-dupa-${w}.png`);

  await ctx.close();
}

await browser.close();
console.log('Gata.');
