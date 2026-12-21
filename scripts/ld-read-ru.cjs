// Dovezile rămase fără cont: activitatea de citire (read) + carduri RU.
const chromium = require('@sparticuz/chromium').default ?? require('@sparticuz/chromium');
const { chromium: pw } = require('playwright-core');
const BASE = 'http://localhost:3000';
const OUT = 'audit-ui/etapa-5-learning-design';
(async () => {
  const env = { ...process.env, LD_LIBRARY_PATH: '/tmp/al2023/lib' };
  const browser = await pw.launch({ executablePath: await chromium.executablePath(), args: chromium.args, env });
  // ---- READ ----
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  await page.goto(`${BASE}/jocuri`, { waitUntil: 'networkidle', timeout: 45000 });
  await page.waitForTimeout(600);
  const bb = await page.locator('text=Citire rapidă').first().boundingBox();
  if (bb) await page.screenshot({ path: `${OUT}/CARD-read-ro.png`, clip: { x: 12, y: Math.max(0, bb.y - 36), width: 366, height: 150 } });
  console.log('✓ card read');
  await page.goto(`${BASE}/citire-rapida/1`, { waitUntil: 'networkidle', timeout: 45000 });
  const rb = page.locator('button:has-text("Am înțeles")');
  if (await rb.count()) await rb.first().click({ timeout: 5000 }).catch(() => {});
  for (let r = 0; r < 10; r++) {
    let w = '';
    for (let i = 0; i < 200 && !w; i++) {
      w = await page.evaluate(() => {
        const el = document.querySelector('span.text-4xl');
        return el ? el.textContent.trim() : '';
      });
      if (w === '…') w = '';
      if (!w) await page.waitForTimeout(80);
    }
    await page.waitForSelector('button.opt-btn', { timeout: 15000 });
    const opts = page.locator('button.opt-btn');
    const texts = await opts.allInnerTexts();
    let idx = texts.findIndex((t) => t.trim() === w.trim());
    if (r === 0) {
      idx = texts.findIndex((t) => t.trim() !== w.trim());
      await opts.nth(idx).click();
      await page.waitForTimeout(250);
      await page.screenshot({ path: `${OUT}/GRESEALA-read-ro.png` });
      console.log(`✓ read greșeală: cuvânt "${w}"`);
      await page.waitForTimeout(500);
    } else {
      await opts.nth(idx >= 0 ? idx : 0).click();
      await page.waitForTimeout(500);
    }
  }
  await page.waitForSelector('h2.text-6xl', { timeout: 30000 });
  await page.waitForTimeout(700);
  await page.screenshot({ path: `${OUT}/REZULTAT-read-ro.png` });
  console.log('✓ read rezultat');
  await page.close();
  // ---- RU ----
  const p2 = await browser.newPage({ viewport: { width: 390, height: 844 }, locale: 'ru-RU' });
  await p2.addInitScript(() => localStorage.setItem('mr_lang', 'ru'));
  await p2.goto(`${BASE}/jocuri`, { waitUntil: 'networkidle', timeout: 45000 });
  await p2.waitForTimeout(700);
  await p2.screenshot({ path: `${OUT}/CARD-jocuri-ru.png`, fullPage: true });
  console.log('✓ carduri RU');
  await p2.goto(`${BASE}/jocuri/att`, { waitUntil: 'networkidle', timeout: 45000 });
  await p2.waitForTimeout(700);
  await p2.screenshot({ path: `${OUT}/CARD-att-ru.png`, fullPage: true });
  console.log('✓ grup atenție RU');
  await browser.close();
  console.log('DONE');
})().catch((e) => { console.error('ESEC:', e.message); process.exit(1); });
