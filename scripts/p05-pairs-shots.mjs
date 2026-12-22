// P05 refăcut — capturi de element pentru perechile „înainte ↔ referință”.
// RO, temă deschisă, oaspete, 390px. Doar starea REALĂ (fără modificări).
import chromium from '@sparticuz/chromium';
import { chromium as pw } from 'playwright-core';
import { mkdirSync } from 'node:fs';

const BASE = 'http://localhost:3000';
const OUT = process.argv[2] || 'audit-ui/visual-qa-refacut/perechi-elemente';
mkdirSync(OUT, { recursive: true });
const env = { ...process.env, LD_LIBRARY_PATH: '/tmp/al2023/lib' };
const browser = await pw.launch({
  executablePath: await chromium.executablePath(),
  args: chromium.args,
  env,
});
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, locale: 'ro-RO' });
const page = await ctx.newPage();

async function shot(locator, name) {
  try {
    await locator.first().scrollIntoViewIfNeeded();
    await page.waitForTimeout(250);
    await locator.first().screenshot({ path: `${OUT}/${name}.png` });
    console.log('OK', name);
  } catch (e) {
    console.log('LIPSĂ', name, '-', e.message.slice(0, 80));
  }
}

// 1. Hub jocuri: butonul „Joacă” de misiune (roșu) vs butonul „Începe” antrenament (albastru)
await page.goto(`${BASE}/jocuri`, { waitUntil: 'networkidle' });
await shot(page.locator('button:has-text("Joacă")').first(), 'inainte-buton-misiune-rosu');
await shot(page.locator('button:has-text("Începe")').first(), 'inainte-buton-antrenament-albastru');
await shot(page.locator('text=MISIUNILE ZILEI').first(), 'context-misiuni');

// 2. Referința galben-pornire: butonul „Începe provocarea” de pe home
await page.goto(`${BASE}/`, { waitUntil: 'networkidle' });
await shot(page.locator('.launch').first(), 'referinta-pornire-galben');

// 3. Scurgerea 👤 din poarta părintelui
await page.goto(`${BASE}/parinte`, { waitUntil: 'networkidle' });
await shot(page.locator('text=👤').first(), 'inainte-poarta-user-brut');

// 4. Bannerul „mai ușor” (BL-8) — 5 greșeli consecutive la calcul-rapid niv. 2
await page.goto(`${BASE}/calcul-rapid/2`, { waitUntil: 'networkidle' });
await page.getByRole('button', { name: /Am înțeles|Понятно/ }).first().click({ timeout: 4000 }).catch(() => {});
for (let i = 0; i < 8 && !(await page.locator('text=mai ușor').count()); i++) {
  const opts = page.locator('button.opt-btn:visible:enabled');
  const n = await opts.count();
  if (n) {
    const texts = await opts.allInnerTexts();
    // alegem intenționat GREȘIT (nu primul răspuns corect la 3+6=…)
    await opts.nth(texts.length - 1).click({ timeout: 1500 }).catch(() => {});
  }
  await page.waitForTimeout(700);
}
await shot(page.locator('text=Runda pare grea').first(), 'nou-banner-mai-usor');

await browser.close();
console.log('GATA');
