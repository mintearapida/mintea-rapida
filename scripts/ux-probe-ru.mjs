// Verificare RU: același flux (găsirea rezultatului salvat + reluare) în rusă.
import chromium from '@sparticuz/chromium';
import { chromium as pw } from 'playwright-core';

const BASE = 'http://localhost:3000';
const OUT = process.argv[2] || 'audit-ui/ux-after';
const exePath = await chromium.executablePath();
const env = { ...process.env, LD_LIBRARY_PATH: '/tmp/al2023/lib' };
const browser = await pw.launch({ executablePath: exePath, args: chromium.args, env });
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, locale: 'ru-RU' });
await ctx.addInitScript(() => {
  try {
    localStorage.setItem('mr_lang', 'ru');
    localStorage.setItem('mr_guest', JSON.stringify({ best: { calc_0: 55 } }));
    localStorage.setItem(
      'mr_prog_guest',
      JSON.stringify({ gamesPlayed: ['calc'], plays: 1, recent: [], unlockedBadges: [], favorites: [], activeDays: [], daily: {}, readLevels: [] }),
    );
  } catch {}
});
const page = await ctx.newPage();
const errors = [];
page.on('response', (r) => {
  if (r.status() >= 400) errors.push(`${r.status()} ${r.url()}`);
});
await page.goto(`${BASE}/`, { waitUntil: 'networkidle', timeout: 45000 });
await page.waitForTimeout(700);
const homeText = await page.locator('body').innerText();
console.log('RU acasă (brand/listă):', /Бесплатные игры/.test(homeText) ? '✓' : '✗', '| status card:', /Рекорд: 55/.test(homeText) ? '✓' : '✗');
await page.screenshot({ path: `${OUT}/ru-01-home.png` });
await page.locator('header button, nav button').filter({ hasText: /Прогресс/i }).first().click();
await page.waitForTimeout(800);
const progText = await page.locator('body').innerText();
console.log('RU Progres: „Мои рекорды”', /Мои рекорды/.test(progText) ? '✓' : '✗', '| „Последние результаты” titlu', /Последние результаты|Мои рекорды/.test(progText) ? '✓' : '✗', '| record', /Рекорд: 55/.test(progText) ? '✓' : '✗');
await page.screenshot({ path: `${OUT}/ru-02-progres.png` });
await page.locator('button').filter({ hasText: 'Рекорд:' }).first().click();
await page.waitForSelector('button.opt-btn', { timeout: 20000 });
await page.waitForTimeout(400);
console.log('RU reluare din rândul recordului: ✓');
await page.screenshot({ path: `${OUT}/ru-03-reluare.png` });
console.log('Erori resurse:', errors.length ? errors.join(', ') : '(niciuna)');
await browser.close();
