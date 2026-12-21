// Sondă QA suplimentară (registru): capturează avertismentele/erorile din consolă
// (console.warn/error + pageerror) pe fluxuri reale: useApp (acasa, clasament, progres)
// și jocuri (rundă + greșeală + corect + final de rundă → Rezultat). Fără trackere.
import chromium from '@sparticuz/chromium';
import { chromium as pw } from 'playwright-core';

const BASE = 'http://localhost:3000';
const found = [];
function record(kind, text, url) {
  const t = String(text).slice(0, 300);
  found.push({ kind, text: t, url });
  console.log(`[${kind}] @${url}: ${t.split('\n')[0].slice(0, 160)}`);
}

const browser = await pw.launch({ executablePath: await chromium.executablePath(), args: [...chromium.args, '--no-sandbox'] });
const page = await (await browser.newContext({ viewport: { width: 390, height: 844 } })).newPage();
page.on('console', (m) => {
  const type = m.type();
  if (type === 'warning' || type === 'error') record(type === 'warning' ? 'WARN' : 'ERROR', m.text(), page.url().replace(BASE, ''));
});
page.on('pageerror', (e) => record('PAGEERROR', e.message, page.url().replace(BASE, '')));

// 1. Acasă (useApp boot)
await page.goto(BASE + '/', { waitUntil: 'load' });
await page.waitForTimeout(1500);

// 2. Jocuri (GroupView/useApp)
await page.goto(BASE + '/jocuri', { waitUntil: 'load' });
await page.waitForTimeout(800);

// 3. Rundă Calcul rapid: modal → greșeală (feedback corectiv) → corect
await page.goto(BASE + '/calcul-rapid/1', { waitUntil: 'load' });
await page.waitForSelector('button.opt-btn', { timeout: 30000 });
for (let i = 0; i < 6; i++) {
  const has = await page.evaluate(() => [...document.querySelectorAll('button')].some((b) => b.textContent.includes('Am înțeles')));
  if (!has) break;
  await page.evaluate(() => [...document.querySelectorAll('button')].find((b) => b.textContent.includes('Am înțeles'))?.click());
  await page.waitForTimeout(300);
}
const wrong = page.locator('button.opt-btn.is-bad, button.opt-btn').nth(1);
await wrong.click();
await page.waitForTimeout(1700); // fereastra de corecție P1
const ok = page.locator('button.opt-btn.is-ok, button.opt-btn').first();
await ok.click().catch(() => {});
await page.waitForTimeout(800);

// 4. Final de rundă (30 s) → ResultView + handleGameEnd (useApp)
await page.waitForTimeout(31000);
await page.waitForTimeout(2000);

// 5. Vederi alimentate de useApp
for (const r of ['/clasament', '/progres', '/']) {
  await page.goto(BASE + r, { waitUntil: 'load' });
  await page.waitForTimeout(1000);
}

await browser.close();
const uniq = new Map();
for (const f of found) {
  const k = f.kind + '|' + f.text.slice(0, 80);
  if (!uniq.has(k)) uniq.set(k, f);
}
console.log('---');
console.log('TOTAL mesaje:', found.length, '| unice:', uniq.size);
process.exit(0);
