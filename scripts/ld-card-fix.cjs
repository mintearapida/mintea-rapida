const chromium = require('@sparticuz/chromium').default ?? require('@sparticuz/chromium');
const { chromium: pw } = require('playwright-core');
(async () => {
  const env = { ...process.env, LD_LIBRARY_PATH: '/tmp/al2023/lib' };
  const browser = await pw.launch({ executablePath: await chromium.executablePath(), args: chromium.args, env });
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  await page.goto('http://localhost:3000/jocuri', { waitUntil: 'networkidle', timeout: 45000 });
  await page.waitForTimeout(600);
  // cardul real = descrierea jocului, nu bannerul misiunilor
  const bb = await page.locator('text=Rezolvă cât mai multe în 30 s').first().boundingBox();
  if (bb) await page.screenshot({ path: 'audit-ui/etapa-5-learning-design/CARD-calc-ro.png', clip: { x: 12, y: Math.max(0, bb.y - 52), width: 366, height: 130 } });
  console.log('✓ card calc retaken', bb && bb.y);
  await browser.close();
})().catch((e) => { console.error('ESEC:', e.message); process.exit(1); });
