// P84 — verifică aplicația construită FĂRĂ variabile Supabase: nicio eroare necontrolată, mesaj vizibil.
const { chromium } = require('playwright-core');
(async () => {
  const path = process.env.CHROMIUM_PATH || undefined;
  const browser = await chromium.launch({ executablePath: path, args: require('@sparticuz/chromium').args });
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  const errors = [];
  page.on('pageerror', (e) => errors.push('pageerror: ' + e.message.slice(0, 160)));
  page.on('console', (m) => { if (m.type() === 'error') errors.push('console: ' + m.text().slice(0, 160)); });
  await page.goto('http://localhost:3400/progres', { waitUntil: 'networkidle' });
  const txt = (await page.textContent('body')) || '';
  console.log(JSON.stringify({ url: page.url(), tituluPagina: await page.title(), areContinut: txt.length > 50, erori: errors.slice(0, 5), numarErori: errors.length }, null, 2));
  await browser.close();
})().catch((e) => { console.error('EROARE_SCRIPT', e.message.slice(0, 300)); process.exit(1); });
