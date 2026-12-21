// Capturi la nivel de ELEMENT pentru perechile „înainte ↔ referință" din
// auditul Visual QA. Aceleași reguli ca visual-qa-shots: RO, oaspete, 390px.
import chromium from '@sparticuz/chromium';
import { chromium as pw } from 'playwright-core';

const BASE = 'http://localhost:3000';
const OUT = process.argv[2] || 'audit-ui/visual-qa/elemente';

const exePath = await chromium.executablePath();
const env = { ...process.env, LD_LIBRARY_PATH: '/tmp/al2023/lib' };
const browser = await pw.launch({ executablePath: exePath, args: chromium.args, env });
const ctx = await browser.newContext({
  viewport: { width: 390, height: 844 },
  locale: 'ro-RO',
  deviceScaleFactor: 2,
});
const page = await ctx.newPage();

async function shot(locator, name) {
  try {
    await locator.first().scrollIntoViewIfNeeded();
    await page.waitForTimeout(150);
    await locator.first().screenshot({ path: `${OUT}/${name}.png` });
    console.log(name + '.png');
  } catch (e) {
    console.log(`!! ${name}: ${String(e).slice(0, 90)}`);
  }
}

// HomeView: card de sugestie (artă lipsă) vs card gratuit (artă toy existentă)
await page.goto(`${BASE}/`, { waitUntil: 'networkidle', timeout: 45000 });
await page.waitForTimeout(900);
await shot(page.locator('button:has-text("Nou")'), 'inainte-sugestie-lipsa');
await shot(page.locator('.free-games').first().locator('button').first(), 'referinta-card-toy');

// Progres: etichete cu simboluri brute vs albumul de insigne (Glyph)
await page.goto(`${BASE}/progres`, { waitUntil: 'networkidle', timeout: 45000 });
await page.waitForTimeout(900);
await shot(page.locator('text=din 30 zile').first(), 'inainte-chip-simbol');
await shot(page.locator('text=Primul pas').first(), 'referinta-insigna-glyph');
await shot(page.locator('text=Stele pe zile').first(), 'inainte-titlu-stea');
await shot(page.locator('text=Pentru părinți').first(), 'inainte-titlu-user');

// PickView: bannerul de sfat (💡 brut) vs butonul „Cum se joacă" (Glyph)
await page.goto(`${BASE}/calcul-rapid`, { waitUntil: 'networkidle', timeout: 45000 });
await page.waitForTimeout(700);
await shot(page.locator('text=Ultima rundă a fost').first(), 'inainte-banner-sfat');
await shot(page.locator('button:has-text("Cum se joacă")').first(), 'referinta-buton-glyph');

// Rezultate: caseta de record (⭐ brut) + butoanele utilitare (de nepăstrat ca control)
await page.goto(`${BASE}/calcul-rapid/2`, { waitUntil: 'networkidle', timeout: 45000 });
const rulesBtn = page.locator('button:has-text("Am înțeles")');
if (await rulesBtn.count()) await rulesBtn.first().click({ timeout: 5000 }).catch(() => {});
await page.waitForSelector('button.opt-btn', { timeout: 20000 });
for (let i = 0; i < 55; i++) {
  if (await page.locator('h2.text-6xl').count()) break;
  const opts = page.locator('button.opt-btn');
  if (await opts.count()) await opts.first().click({ timeout: 800 }).catch(() => {});
  await page.waitForTimeout(900);
}
await page.waitForTimeout(1000);
await shot(page.locator('text=Recordul tău la acest nivel').first(), 'inainte-record-stea');
await shot(page.locator('text=Joacă din nou').first(), 'control-butoane-rezultat');
await shot(page.locator('text=INSIGNĂ NOUĂ').first(), 'referinta-insigna-scanteie');

// Cursuri: pastila „clasa" (verificare simbol) + hero
await page.goto(`${BASE}/cursuri`, { waitUntil: 'networkidle', timeout: 45000 });
await page.waitForTimeout(700);
await shot(page.locator('text=clasa 1-2').first(), 'verificare-pastila-clasa');
await shot(page.locator('img').first(), 'verificare-hero-cursuri');

await browser.close();
console.log('Gata.');
