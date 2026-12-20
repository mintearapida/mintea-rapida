// Verificare rapidă: ce conține ecranul Progres după o rundă reală (ground truth).
import chromium from '@sparticuz/chromium';
import { chromium as pw } from 'playwright-core';

const BASE = 'http://localhost:3000';
const exePath = await chromium.executablePath();
const env = { ...process.env, LD_LIBRARY_PATH: '/tmp/al2023/lib' };
const browser = await pw.launch({ executablePath: exePath, args: chromium.args, env });
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, locale: 'ro-RO' });
const page = await ctx.newPage();
await page.goto(`${BASE}/`, { waitUntil: 'networkidle', timeout: 45000 });
await page.waitForTimeout(700);
await page.locator('.free-games button').first().click();
await page.waitForSelector('.level-btn', { timeout: 20000 });
await page.locator('.level-btn').first().click();
await page.waitForSelector('button.opt-btn', { timeout: 20000 });
// 2 răspunsuri rapide (nu contează scorul), apoi așteptăm finalul rundei (30s)
for (let i = 0; i < 2; i++) {
  await page.locator('button.opt-btn').first().click().catch(() => {});
  await page.waitForTimeout(900);
}
await page.waitForSelector('h2.text-6xl', { timeout: 45000 });
await page.waitForTimeout(500);
await page.goto(`${BASE}/`, { waitUntil: 'networkidle' });
await page.waitForTimeout(500);
await page.locator('header button, nav button').filter({ hasText: /progres/i }).first().click();
await page.waitForTimeout(800);
const txt = await page.locator('body').innerText();
console.log('=== PROGVIEW FULL TEXT ===');
console.log(txt);
await page.screenshot({ path: 'audit-ui/ux/probe-progres-full.png', fullPage: true });
await browser.close();
