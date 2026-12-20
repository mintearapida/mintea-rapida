// Dovedește ecranele pentru documentul de strategie: Login, Teste, Cursuri, Provocarea zilei.
import chromium from '@sparticuz/chromium';
import { chromium as pw } from 'playwright-core';

const BASE = 'http://localhost:3000';
const OUT = process.argv[2] || 'audit-ui/strategie';
const exePath = await chromium.executablePath();
const env = { ...process.env, LD_LIBRARY_PATH: '/tmp/al2023/lib' };
const browser = await pw.launch({ executablePath: exePath, args: chromium.args, env });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, locale: 'ro-RO' });

await page.goto(`${BASE}/`, { waitUntil: 'networkidle', timeout: 45000 });
await page.waitForTimeout(600);

// 1. LoginView (poarta pentru conturi — părinte/adult)
await page.locator('header button').filter({ hasText: /cont/i }).first().click().catch(() => {});
await page.waitForTimeout(900);
console.log('Login:', await page.locator('text=Ai uitat parola').first().isVisible().catch(() => false) ? '✓ formular' : '(altă cale)');
await page.screenshot({ path: `${OUT}/01-login.png` });

// 2. TestsHubView (testul de citire — rol: părinte/învățare)
await page.goto(`${BASE}/`, { waitUntil: 'networkidle', timeout: 45000 });
await page.locator('header button, nav button').filter({ hasText: /Teste/i }).first().click();
await page.waitForTimeout(700);
console.log('Teste hub:', await page.locator('body').innerText().then((t) => /citire/i.test(t)) ? '✓' : '✗');
await page.screenshot({ path: `${OUT}/02-teste.png` });

// 3. CoursesHubView (cursuri) — revin pe Home pentru bara de navigare
await page.goto(`${BASE}/`, { waitUntil: 'networkidle', timeout: 45000 });
await page.locator('header button, nav button').filter({ hasText: /Cursuri/i }).first().click();
await page.waitForTimeout(700);
console.log('Cursuri:', await page.locator('body').innerText().then((t) => /curs|lecți/i.test(t)) ? '✓' : '✗');
await page.screenshot({ path: `${OUT}/03-cursuri.png` });

// 4. ChallengeView (Provocarea zilei — posibilă activitate de grup/clasă)
await page.goto(`${BASE}/`, { waitUntil: 'networkidle', timeout: 45000 });
await page.locator('text=Provocarea zilei').first().scrollIntoViewIfNeeded().catch(() => {});
const chBtn = page.locator('a, button').filter({ hasText: /Începe provocarea/i }).first();
if (await chBtn.isVisible().catch(() => false)) {
  await chBtn.click();
  await page.waitForTimeout(900);
}
console.log('Provocare:', await page.locator('body').innerText().then((t) => /întrebare|secunde/i.test(t)) ? '✓' : '✗');
await page.screenshot({ path: `${OUT}/04-provocare.png` });

await browser.close();
console.log('Gata:', OUT);
