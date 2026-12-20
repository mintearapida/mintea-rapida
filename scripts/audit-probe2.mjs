// Sondă: ce se afișează pe /calcul-rapid/2 ?
import chromium from '@sparticuz/chromium';
import { chromium as pw } from 'playwright-core';

const exePath = await chromium.executablePath();
const env = { ...process.env, LD_LIBRARY_PATH: '/tmp/al2023/lib' };
const browser = await pw.launch({ executablePath: exePath, args: chromium.args, env });
const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
page.on('console', (m) => console.log('[console]', m.type(), m.text().slice(0, 120)));
page.on('pageerror', (e) => console.log('[pageerror]', String(e).slice(0, 200)));
await page.goto('http://localhost:3000/calcul-rapid/2', { waitUntil: 'networkidle', timeout: 45000 });
for (const t of [1000, 3000, 6000]) {
  await page.waitForTimeout(t);
  const btns = await page.locator('button').allTextContents();
  console.log(`t=${t}ms butoane:`, JSON.stringify(btns.map((b) => b.trim().slice(0, 30))));
}
const text = await page.locator('body').innerText();
console.log('text pagină:', text.replace(/\n+/g, ' | ').slice(0, 400));
await page.screenshot({ path: 'audit-ui/proba-play.png' });
await browser.close();
