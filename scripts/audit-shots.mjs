// Galerie de capturi pentru auditul UI — HomeView → ResultView.
// Un singur browser, un singur profil (context) pentru ambele lățimi:
// RO, temă deschisă, oaspete (fără cont), deviceScaleFactor 1.
// PlayView = GameView + ChoiceView (gameModes/shared.tsx): butoane .opt-btn.
import chromium from '@sparticuz/chromium';
import { chromium as pw } from 'playwright-core';

const BASE = 'http://localhost:3000';
const OUT = process.argv[2] || 'audit-ui/capturi';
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

  // 1. HomeView (pagina de start = reper de stil)
  await page.goto(`${BASE}/`, { waitUntil: 'networkidle', timeout: 45000 });
  await page.waitForTimeout(700);
  await page.screenshot({ path: `${OUT}/home-${w}.png` });
  console.log(`home-${w}.png`);

  // 2. PickView (/calcul-rapid = alegerea nivelului)
  await page.goto(`${BASE}/calcul-rapid`, { waitUntil: 'networkidle', timeout: 45000 });
  await page.waitForTimeout(700);
  await page.screenshot({ path: `${OUT}/pick-${w}.png` });
  console.log(`pick-${w}.png`);

  // 4. PlayView (jocul liber pornește direct în joc la /calcul-rapid/2)
  await page.goto(`${BASE}/calcul-rapid/2`, { waitUntil: 'networkidle', timeout: 45000 });
  await page.waitForSelector('button.opt-btn', { timeout: 20000 });
  await page.waitForTimeout(500);
  await page.screenshot({ path: `${OUT}/play-${w}.png` });
  console.log(`play-${w}.png`);

  // 4b. Moment de feedback (✓/✗) — captură suplimentară
  await page.locator('button.opt-btn').first().click();
  await page.waitForTimeout(300);
  await page.screenshot({ path: `${OUT}/feedback-${w}.png` });
  console.log(`feedback-${w}.png`);

  // 5. ResultView — răspunde până apare scorul final
  for (let i = 0; i < 14; i++) {
    if (await page.locator('h2.text-6xl').count()) break;
    const opts = page.locator('button.opt-btn');
    if (await opts.count()) {
      await opts.first().click({ timeout: 2000 }).catch(() => {});
    }
    await page.waitForTimeout(1250);
  }
  await page.waitForTimeout(900);
  await page.screenshot({ path: `${OUT}/result-${w}.png` });
  console.log(`result-${w}.png`);

  await ctx.close();

  // 3. LoadingView — shell-ul de boot (starea 'loading'), fără JS
  const ctxNoJs = await browser.newContext({
    viewport: { width: w, height: h },
    locale: 'ro-RO',
    javaScriptEnabled: false,
    deviceScaleFactor: 1,
  });
  const p2 = await ctxNoJs.newPage();
  await p2.goto(`${BASE}/`, { waitUntil: 'load', timeout: 45000 });
  await p2.waitForTimeout(400);
  await p2.screenshot({ path: `${OUT}/loading-${w}.png` });
  console.log(`loading-${w}.png`);
  await ctxNoJs.close();
}

await browser.close();
console.log('GATA capturile');
