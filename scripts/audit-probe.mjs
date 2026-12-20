// Sondă: verifică dacă Chromium (Sparticuz) poate rula și captura pagina.
import chromium from '@sparticuz/chromium';
import { chromium as pw } from 'playwright-core';

const exePath = await chromium.executablePath();
console.log('exe:', exePath);
console.log('LD_LIBRARY_PATH:', process.env.LD_LIBRARY_PATH);
console.log('FONTCONFIG_PATH:', process.env.FONTCONFIG_PATH);

const browser = await pw.launch({
  executablePath: exePath,
  args: chromium.args,
  env: { ...process.env, LD_LIBRARY_PATH: '/tmp/al2023/lib' },
});
const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
await page.goto('http://localhost:3000/', { waitUntil: 'networkidle', timeout: 45000 });
console.log('title:', await page.title());
const h1 = await page.locator('h1').first().textContent().catch(() => '(fără h1)');
console.log('h1:', h1);
await page.screenshot({ path: 'audit-ui/proba-390.png' });
await browser.close();
console.log('GATA');
