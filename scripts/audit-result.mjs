// Recaptură ResultView — jocul „Calcul rapid" ține 30 s; rezultatul apare după expirare.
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
  const ctx = await browser.newContext({
    viewport: { width: w, height: h },
    locale: 'ro-RO',
    deviceScaleFactor: 1,
  });
  const page = await ctx.newPage();
  await page.goto(`${BASE}/calcul-rapid/2`, { waitUntil: 'networkidle', timeout: 45000 });
  await page.waitForSelector('button.opt-btn', { timeout: 20000 });

  // Răspunde la fiecare întrebare până se termină runda (30 s + marjă)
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
  await page.screenshot({ path: `${OUT}/result-${w}.png` });
  await ctx.close();
}

await browser.close();
console.log('GATA');
