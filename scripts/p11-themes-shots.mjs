// P11 — capturi pentru ambele teme (lumină/întunecat) pe zonele cerute:
// pagina principală (navigare violet + pornire galbenă), hub, joc (stimuli),
// rezultat, meniu deschis, dialog (poarta părintelui). Folosește buildul real.
// Folosire: node scripts/p11-themes-shots.mjs [outDir] [baseUrl]
import chromium from '@sparticuz/chromium';
import { chromium as pw } from 'playwright-core';
import { mkdirSync } from 'node:fs';

const OUT = process.argv[2] || 'audit-ui/p11-themes';
const BASE = process.argv[3] || 'http://localhost:3000';
mkdirSync(OUT, { recursive: true });

const browser = await pw.launch({ args: chromium.args, executablePath: await chromium.executablePath() });

for (const theme of ['light', 'dark']) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  await ctx.addInitScript((t) => {
    try {
      localStorage.setItem('mr_theme', t);
      localStorage.setItem('mr_lang', 'ro');
    } catch {}
  }, theme);
  const page = await ctx.newPage();

  // 1. Pagina principală (navigare + pornire rundă + comenzi)
  await page.goto(`${BASE}/`, { waitUntil: 'networkidle' });
  await page.locator('.launch').waitFor();
  await page.waitForTimeout(500);
  await page.screenshot({ path: `${OUT}/home-${theme}-390.jpg`, fullPage: true });

  // 2. Meniu deschis (limbă)
  await page.locator('button.lang').first().click();
  await page.waitForTimeout(300);
  await page.screenshot({ path: `${OUT}/meniu-${theme}-390.jpg` });
  await page.keyboard.press('Escape').catch(() => {});
  await page.locator('button.lang').first().click().catch(() => {});

  // 3. Hub jocuri
  await page.goto(`${BASE}/jocuri`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(400);
  await page.screenshot({ path: `${OUT}/hub-${theme}-390.jpg`, fullPage: true });

  // 4. Joc — rundă cu stimuli de răspuns (calcul-rapid)
  await page.goto(`${BASE}/calcul-rapid/2`, { waitUntil: 'networkidle' });
  await page
    .getByRole('button', { name: /Am înțeles|Понятно/ })
    .first()
    .click({ timeout: 4000 })
    .catch(() => {});
  await page.waitForTimeout(600);
  await page.screenshot({ path: `${OUT}/joc-${theme}-390.jpg` });

  // 5. Rezultat — jucăm o rundă completă provocarea zilei (flux dovedit)
  await page.goto(`${BASE}/`, { waitUntil: 'networkidle' });
  await page.evaluate(() => {
    try { localStorage.removeItem('mr_challenge'); } catch {}
  });
  await page.goto(`${BASE}/provocarea-zilei`, { waitUntil: 'networkidle' });
  await page
    .getByRole('button', { name: /Joacă provocarea|Пройти испытание/ })
    .first()
    .click();
  await page.waitForTimeout(1200);
  for (let i = 0; i < 5; i++) {
    await page.locator('[data-answer="0"]:enabled').first().click({ timeout: 15000 });
    await page.waitForTimeout(950);
  }
  await page.getByText(/salvat|сохран/i).first().waitFor({ timeout: 15000 }).catch(() => {});
  await page.waitForTimeout(400);
  await page.screenshot({ path: `${OUT}/rezultat-${theme}-390.jpg`, fullPage: true });

  // 6. Dialog — poarta părintelui
  await page.goto(`${BASE}/parinte`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(500);
  await page.screenshot({ path: `${OUT}/dialog-${theme}-390.jpg`, fullPage: true });

  await ctx.close();
}

// Desktop: pagina principală în ambele teme (1440)
for (const theme of ['light', 'dark']) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  await ctx.addInitScript((t) => {
    try { localStorage.setItem('mr_theme', t); localStorage.setItem('mr_lang', 'ro'); } catch {}
  }, theme);
  const page = await ctx.newPage();
  await page.goto(`${BASE}/`, { waitUntil: 'networkidle' });
  await page.locator('.launch').waitFor();
  await page.waitForTimeout(500);
  await page.screenshot({ path: `${OUT}/home-${theme}-1440.jpg`, fullPage: true });
  await ctx.close();
}
await browser.close();
console.log(`GATA: capturi pentru ambele teme în ${OUT}/`);
