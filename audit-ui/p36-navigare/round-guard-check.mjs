import { chromium } from '/home/user/mintea-rapida/node_modules/playwright-core/index.mjs';
const b = await chromium.launch({ executablePath: '/tmp/chr/chromium', headless: true, args: ['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
const log = {};
async function run(accept) {
  const ctx = await b.newContext({ viewport: { width: 1000, height: 800 }, locale: 'ro-RO' });
  const p = await ctx.newPage();
  const dialogs = [];
  p.on('dialog', async d => { dialogs.push(d.message()); accept ? await d.accept() : await d.dismiss(); });
  const path = () => new URL(p.url()).pathname;
  await p.goto('http://localhost:3400/jocuri', { waitUntil: 'networkidle' });
  await p.waitForTimeout(600);
  await p.getByRole('button', { name: /Calcul rapid/ }).first().click();
  await p.waitForTimeout(600);
  // alege nivelul (primul buton de start din pick)
  await p.getByRole('button', { name: /Ușor/ }).first().click();
  await p.waitForTimeout(800);
  const cd = p.getByText(/Începe|Start|Joacă/).first();
  if (await cd.count()) { await cd.click().catch(()=>{}); await p.waitForTimeout(1200); }
  const before = path();
  // numărătoarea se poate afișa; așteptăm să fie jocul pornit
  await p.goBack(); await p.waitForTimeout(700);
  const after = path();
  return { before, after, dialogs, afterUrlStillGame: after === before };
}
log.dismiss = await run(false);
log.accept = await run(true);
console.log(JSON.stringify(log, null, 1));
await b.close();
