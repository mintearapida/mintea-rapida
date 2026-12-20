// Capturi pentru stările anterior neverificate: tema întunecată, RU, jocuri de masă.
import chromium from '@sparticuz/chromium';
import { chromium as pw } from 'playwright-core';

const BASE = 'http://localhost:3000';
const OUT = process.argv[2] || 'audit-ui/dupa';

const exePath = await chromium.executablePath();
const env = { ...process.env, LD_LIBRARY_PATH: '/tmp/al2023/lib' };
const browser = await pw.launch({ executablePath: exePath, args: chromium.args, env });

// 1. Tema întunecată — acasă (1440) și rezultat (390)
for (const { w, h, name } of [
  { w: 1440, h: 900, name: 'home-dark-1440' },
  { w: 390, h: 844, name: 'result-dark-390' },
]) {
  const ctx = await browser.newContext({
    viewport: { width: w, height: h },
    locale: 'ro-RO',
    deviceScaleFactor: 1,
  });
  await ctx.addInitScript(() => {
    try {
      localStorage.setItem('mr_theme', 'dark');
    } catch {}
  });
  const page = await ctx.newPage();
  if (name.startsWith('home')) {
    await page.goto(`${BASE}/`, { waitUntil: 'networkidle', timeout: 45000 });
    await page.waitForTimeout(700);
  } else {
    await page.goto(`${BASE}/calcul-rapid/2`, { waitUntil: 'networkidle', timeout: 45000 });
    await page.waitForSelector('button.opt-btn', { timeout: 20000 });
    for (let i = 0; i < 55; i++) {
      if (await page.locator('h2.text-6xl').count()) break;
      const opts = page.locator('button.opt-btn');
      if (await opts.count()) await opts.first().click({ timeout: 800 }).catch(() => {});
      await page.waitForTimeout(900);
    }
    await page.waitForTimeout(1000);
  }
  await page.screenshot({ path: `${OUT}/${name}.png` });
  console.log(`${name}.png`);
  await ctx.close();
}

// 2. Șah la lățimea nouă (verificare fără regresii pe jocurile de masă)
{
  const ctx = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    locale: 'ro-RO',
    deviceScaleFactor: 1,
  });
  const page = await ctx.newPage();
  await page.goto(`${BASE}/sah`, { waitUntil: 'networkidle', timeout: 45000 });
  await page.waitForTimeout(900);
  await page.screenshot({ path: `${OUT}/chess-1440.png` });
  console.log('chess-1440.png');
  await ctx.close();
}

// 3. Provocarea zilei (LightningQuiz) — variantă unificată, feedback cu glife (390)
{
  const ctx = await browser.newContext({
    viewport: { width: 390, height: 844 },
    locale: 'ro-RO',
    deviceScaleFactor: 1,
  });
  const page = await ctx.newPage();
  await page.goto(`${BASE}/provocarea-zilei`, { waitUntil: 'networkidle', timeout: 45000 });
  await page.waitForTimeout(1200);
  await page.screenshot({ path: `${OUT}/challenge-390.png` });
  console.log('challenge-390.png');
  await ctx.close();
}

await browser.close();
console.log('GATA bonusul');
