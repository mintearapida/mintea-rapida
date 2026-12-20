// Parcurs 2 — „rundă salvată cu scor real": răspunsuri corecte evaluate din prompt,
// apoi găsirea rezultatului salvat (Progres vs ecranul de nivel). Identifică și erorile 404.
import chromium from '@sparticuz/chromium';
import { chromium as pw } from 'playwright-core';
import { mkdirSync, writeFileSync } from 'node:fs';

const BASE = 'http://localhost:3000';
const OUT = 'audit-ui/ux';
mkdirSync(OUT, { recursive: true });
const log = [];
const t0 = Date.now();
const line = (phase, what, detail = '') => {
  const t = Date.now() - t0;
  log.push({ t, phase, what, detail });
  console.log(`[${String(t).padStart(6)}ms] ${phase} | ${what}${detail ? ' — ' + detail : ''}`);
};

const exePath = await chromium.executablePath();
const env = { ...process.env, LD_LIBRARY_PATH: '/tmp/al2023/lib' };
const browser = await pw.launch({ executablePath: exePath, args: chromium.args, env });
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, locale: 'ro-RO' });
const page = await ctx.newPage();

const failed = [];
page.on('response', (r) => {
  if (r.status() >= 400) failed.push(`${r.status()} ${r.url()}`);
});
page.on('pageerror', (e) => failed.push(`pageerror: ${e.message}`));

// ---- Rundă cu răspunsuri corecte (30s) ----
const ta = Date.now();
await page.goto(`${BASE}/`, { waitUntil: 'networkidle', timeout: 45000 });
await page.waitForTimeout(700);
await page.locator('a[href="#free-games"]').click();
await page.waitForTimeout(400);
await page.locator('.free-games button').first().click();
await page.waitForSelector('.level-btn', { timeout: 20000 });
await page.waitForTimeout(500);
await page.screenshot({ path: `${OUT}/s3-01-pick.png` });
await page.locator('.level-btn').first().click();
await page.waitForSelector('button.opt-btn', { timeout: 20000 });
await page.waitForTimeout(400);
line('S3', 'joc pornit', 'rundă 30s cu răspunsuri corecte (evaluate din prompt)');

const evalPrompt = (txt) => {
  const m = txt.replace(/\s+/g, ' ').match(/(\d+)\s*([+\u2212\u2013\-*x×])\s*(\d+)(?:\s*[\u2212\u2013-]\s*(\d+))?/);
  if (!m) return null;
  const a = Number(m[1]);
  const op = m[2];
  const b = Number(m[3]);
  const d = m[4] !== undefined ? Number(m[4]) : null;
  if (d !== null) return a + b - d;
  if (op === '+') return a + b;
  if (op === '×' || op === 'x' || op === '*') return a * b;
  return a - b;
};

let corecte = 0;
let gresite = 0;
let actiuni = 0;
for (let i = 0; i < 60; i++) {
  if ((await page.locator('h2.text-6xl').count()) > 0) break;
  const opt = page.locator('button.opt-btn');
  if ((await opt.count()) === 0) {
    await page.waitForTimeout(500);
    continue;
  }
  const promptTxt = await page
    .locator('div.w-full')
    .first()
    .innerText({ timeout: 800 })
    .catch(() => '');
  const raspuns = evalPrompt(promptTxt);
  const texts = await opt.allTextContents();
  let idx = raspuns === null ? 0 : texts.findIndex((t) => Number(t.trim()) === raspuns);
  if (idx < 0) idx = 0;
  try {
    await opt.nth(idx).click({ timeout: 1500 });
    actiuni += 1;
    if (raspuns !== null) corecte += 1;
    else gresite += 1;
    await page.waitForTimeout(raspuns !== null ? 320 : 700);
  } catch {
    if ((await page.locator('h2.text-6xl').count()) > 0) break; // runda s-a terminat
    await page.waitForTimeout(400);
  }
}
await page.waitForTimeout(800);
const tS3 = Date.now() - ta;
line('S3', 'FINAL', `rundă încheiată; acțiuni=${actiuni}; răspunsuri calculate corect=${corecte}; timp=${tS3}ms`);
await page.screenshot({ path: `${OUT}/s3-02-rezultat-scor-real.png` });

// ---- Găsirea rezultatului salvat (a doua zi) ----
await page.goto(`${BASE}/`, { waitUntil: 'networkidle' });
await page.waitForTimeout(700);
await page.screenshot({ path: `${OUT}/s3-03-home-revenire.png` });
let a2 = 0;
const t2 = Date.now();
a2 += 1;
await page.locator('header button, nav button').filter({ hasText: /progres/i }).first().click();
await page.waitForTimeout(800);
line('S3.S2', 'acțiune 1', 'clic „Progres” — prima încercare de a găsi rezultatul salvat');
await page.screenshot({ path: `${OUT}/s3-04-progres.png` });
const progText = await page.locator('body').innerText();
const recordInProgres = /recorduri noi/.test(progText) && /[1-9]/.test(progText.match(/(\d+)\s*recorduri noi/)?.[1] || '0');
line('S3.S2', 'verificare', `„Progres” arată numărul de recorduri noi=${recordInProgres}; scorul rundei NU e afișat aici=${!/Recordul tău|record:\s*\d+\/\d+/.test(progText)}`);

// Întoarcere prin butonul iconiță (aria-label „Înapoi") — ghicit pentru utilizator?
a2 += 1;
await page.locator('button[aria-label="Înapoi"]').first().click();
await page.waitForTimeout(600);
line('S3.S2', 'acțiune 2', 'buton „înapoi” (doar iconiță, aria-label „Înapoi”) → acasă');
a2 += 1;
await page.locator('.free-games button').first().click();
await page.waitForSelector('.level-btn', { timeout: 20000 });
await page.waitForTimeout(500);
line('S3.S2', 'acțiune 3', 'clic cardul jocului → ecranul de nivel');
await page.screenshot({ path: `${OUT}/s3-05-pick-record.png` });
const pickText = await page.locator('body').innerText();
const stele = (pickText.match(/★/g) || []).length;
const recM = pickText.match(/Record[^0-9]*(\d+)/);
line('S3.S2', 'FINAL', `rezultat salvat găsit pe ecranul de nivel; acțiuni=${a2}; timp=${Date.now() - t2}ms; record=${recM ? recM[1] : '?'}`);
writeFileSync(`${OUT}/s3-jurnal.txt`, log.map((e) => `[${e.t}ms] ${e.phase} | ${e.what}${e.detail ? ' — ' + e.detail : ''}`).join('\n') + '\n\n=== CERERI EȘUATE/404 ===\n' + (failed.length ? [...new Set(failed)].join('\n') : '(niciuna)'));
console.log('\n=== CERERI EȘUATE/404 ===');
console.log(failed.length ? [...new Set(failed)].join('\n') : '(niciuna)');
await browser.close();
