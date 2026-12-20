// Parcurs UX cronometrat — skill: ai-browser-walkthrough + usability-test-plan.
// S1 (profil nou): alegerea unui joc gratuit → prima rundă → găsirea rezultatului.
// S2 (rundă salvată): revenire cu progres salvat → găsirea rezultatului + puncte de ghicit.
// Suplimentar: S1 la 390px, sondă tastatură (ordine focus), verificare RU.
// Reguli de numărare: 1 clic / 1 apăsare de tastă = 1 acțiune; derularea nu se numără.
// Onestitate: acesta este un PARCURS AI, nu cercetare cu utilizatori umani.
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

const errors = [];
function wire(page, tag) {
  page.on('pageerror', (e) => errors.push(`${tag}: ${e.message}`));
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(`${tag} console: ${m.text().slice(0, 200)}`);
  });
}

// ============================== S1 — profil nou, desktop ==============================
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, locale: 'ro-RO' });
  const page = await ctx.newPage();
  wire(page, 'S1');

  // FAZA A — alegerea unui joc gratuit (de la prima încărcare la ecranul jocului ales)
  const ta = Date.now();
  await page.goto(`${BASE}/`, { waitUntil: 'networkidle', timeout: 45000 });
  await page.waitForTimeout(700); // animația de start
  line('S1.A', 'Încărcare /', 'profil nou (fără stocare locală)');
  await page.screenshot({ path: `${OUT}/s1-01-home.png` });

  let actions = 1; // clicul pe „Alege un joc gratuit"
  await page.locator('a[href="#free-games"]').click();
  await page.waitForTimeout(400);
  line('S1.A', 'acțiune 1', 'clic „Alege un joc gratuit” (vizibil în erou)');
  await page.screenshot({ path: `${OUT}/s1-02-free-games.png` });

  actions += 1; // clicul pe primul card gratuit
  await page.locator('.free-games button').first().click();
  await page.waitForSelector('.level-btn', { timeout: 20000 });
  await page.waitForTimeout(500);
  const tA = Date.now() - ta;
  line('S1.A', 'acțiune 2', 'clic primul joc gratuit (Calculează rapid) → ecran de nivel');
  line('S1.A', 'FINAL', `succes; acțiuni=2; timp=${tA}ms`);
  await page.screenshot({ path: `${OUT}/s1-03-pick.png` });

  // FAZA B — prima rundă (de la alegerea nivelului până la terminarea rundei)
  const tb = Date.now();
  actions = 1; // alegerea nivelului
  await page.locator('.level-btn').first().click();
  await page.waitForSelector('button.opt-btn', { timeout: 20000 });
  await page.waitForTimeout(400);
  line('S1.B', 'acțiune 1', 'clic nivelul „Ușor” → jocul pornește (întrebarea 1 vizibilă)');
  await page.screenshot({ path: `${OUT}/s1-04-prima-intrebare.png` });

  let intrebari = 0;
  let resultShown = false;
  for (let i = 0; i < 40; i++) {
    if ((await page.locator('h2.text-6xl').count()) > 0) {
      resultShown = true;
      break;
    }
    const opt = page.locator('button.opt-btn').first();
    if ((await opt.count()) === 0) {
      await page.waitForTimeout(600);
      if ((await page.locator('h2.text-6xl').count()) > 0) {
        resultShown = true;
        break;
      }
      continue;
    }
    intrebari += 1;
    actions += 1;
    await opt.click(); // primul răspuns vizibil (a se vedea limita din raport)
    await page.waitForTimeout(1100); // feedback + trecerea la următoarea
  }
  await page.waitForTimeout(600);
  const tB = Date.now() - tb;
  line('S1.B', 'FINAL', `succes=${resultShown}; întrebări=${intrebari}; acțiuni=${1 + intrebari}; timp=${tB}ms`);
  await page.screenshot({ path: `${OUT}/s1-05-dupa-runda.png` });

  // FAZA C — găsirea rezultatului (de la ultimul răspuns la localizarea scorului)
  const tc = Date.now();
  // Cât de vizibil e rezultatul imediat ce runda se încheie?
  const scoreVisible = (await page.locator('h2.text-6xl').count()) > 0;
  const tC = Date.now() - tc;
  line('S1.C', 'FINAL', `rezultat vizibil automat=${scoreVisible}; acțiuni=0; timp=${tC}ms (localizare pe ecran)`);
  await page.screenshot({ path: `${OUT}/s1-06-rezultatul.png` });

  // Ce butoane oferă ecranul de rezultat (următorul pas)?
  const btns = await page.locator('button').allTextContents();
  line('S1.C', 'butoane ecran rezultat', JSON.stringify(btns.filter((b) => b.trim()).map((b) => b.trim().slice(0, 30))));

  // ============================== S2 — rundă salvată (același profil) ==============================
  // Revenire „a doua zi”: utilizatorul caută rezultatul salvat.
  await page.goto(`${BASE}/`, { waitUntil: 'networkidle', timeout: 45000 });
  await page.waitForTimeout(700);
  line('S2', 'revenire /', 'același profil, progres salvat din S1');
  await page.screenshot({ path: `${OUT}/s2-01-home-revenire.png` });

  let a2 = 0;
  const t2 = Date.now();
  // Încercarea 1: „Progres” din bara de sus — locul natural pentru rezultate.
  a2 += 1;
  await page.locator('header button, nav button').filter({ hasText: /progres|Progres/i }).first().click();
  await page.waitForTimeout(800);
  line('S2', 'acțiune 1', 'clic „Progres” (etichetă vizibilă în bara de sus) — prima încercare de a găsi rezultatul');
  await page.screenshot({ path: `${OUT}/s2-02-progres.png` });

  const progText = (await page.locator('body').innerText()).slice(0, 1500);
  const gasitInProgres = /\b(calc_0|Calculează rapid|Ușor)\b/.test(progText) && /\d+\s*\/\s*\d+|\d+%/.test(progText);
  line('S2', 'verificare', `rezultatul rundei vizibil în „Progres”=${gasitInProgres}`);

  // Încercarea 2: cardul jocului → ecranul de nivel (stele + record).
  a2 += 1;
  await page.locator('header button, nav button').filter({ hasText: /înapoi|home|acasa|⌂/i }).first().click().catch(() => {});
  await page.waitForTimeout(500);
  if (await page.locator('.free-games button').count()) {
    // suntem deja acasă
  } else {
    await page.goto(`${BASE}/`, { waitUntil: 'networkidle' });
    await page.waitForTimeout(500);
    a2 += 1;
    line('S2', 'acțiune suplimentară', 'butonul „înapoi” nu a fost identificat clar — întoarcere prin URL');
  }
  await page.locator('.free-games button').first().click();
  await page.waitForSelector('.level-btn', { timeout: 20000 });
  await page.waitForTimeout(500);
  a2 += 1;
  line('S2', 'acțiune', 'clic cardul jocului → stelele și recordul sunt pe ecranul de nivel');
  await page.screenshot({ path: `${OUT}/s2-03-pick-record.png` });

  const pickText = await page.locator('body').innerText();
  const recordVizibil = /record|Record|⭐|stele|din 3/.test(pickText);
  const t2tot = Date.now() - t2;
  line('S2', 'FINAL', `succes=${recordVizibil}; acțiuni=${a2}; timp=${t2tot}ms`);

  // Spot-check RO/RU: comutarea limbii pe același ecran.
  await page.locator('header button, nav button').filter({ hasText: /RO|RU|🌐|limbă|limba/i }).first().click().catch(() => {});
  await page.waitForTimeout(400);
  await page.screenshot({ path: `${OUT}/s2-04-limba.png` });
  line('S2', 'spot-check RO/RU', 'captură după deschiderea meniului de limbă');

  await ctx.close();
}

// ============================== S1b — profil nou, 390px ==============================
{
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, locale: 'ro-RO' });
  const page = await ctx.newPage();
  wire(page, 'S1b');
  const t = Date.now();
  await page.goto(`${BASE}/`, { waitUntil: 'networkidle', timeout: 45000 });
  await page.waitForTimeout(700);
  await page.screenshot({ path: `${OUT}/s1b-01-home-390.png` });
  let actions = 1;
  await page.locator('a[href="#free-games"]').click();
  await page.waitForTimeout(400);
  actions += 1;
  await page.locator('.free-games button').first().click();
  await page.waitForSelector('.level-btn', { timeout: 20000 });
  await page.waitForTimeout(500);
  await page.screenshot({ path: `${OUT}/s1b-02-pick-390.png` });
  actions += 1;
  await page.locator('.level-btn').first().click();
  await page.waitForSelector('button.opt-btn', { timeout: 20000 });
  await page.waitForTimeout(400);
  await page.screenshot({ path: `${OUT}/s1b-03-play-390.png` });
  let intrebari = 0;
  for (let i = 0; i < 40; i++) {
    if ((await page.locator('h2.text-6xl').count()) > 0) break;
    const opt = page.locator('button.opt-btn').first();
    if ((await opt.count()) === 0) {
      await page.waitForTimeout(600);
      continue;
    }
    intrebari += 1;
    actions += 1;
    await opt.click();
    await page.waitForTimeout(1100);
  }
  await page.waitForTimeout(600);
  await page.screenshot({ path: `${OUT}/s1b-04-rezultat-390.png` });
  line('S1b', 'FINAL', `390px; acțiuni până la rezultat=${actions} (din care ${intrebari} răspunsuri); timp=${Date.now() - t}ms`);
  await ctx.close();
}

// ============================== Sonda de tastatură ==============================
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, locale: 'ro-RO' });
  const page = await ctx.newPage();
  wire(page, 'KB');
  await page.goto(`${BASE}/`, { waitUntil: 'networkidle', timeout: 45000 });
  await page.waitForTimeout(700);
  const ordine = [];
  for (let i = 0; i < 18; i++) {
    await page.keyboard.press('Tab');
    const info = await page.evaluate(() => {
      const el = document.activeElement;
      if (!el) return '∅';
      const label = (el.getAttribute('aria-label') || el.textContent || el.tagName).trim().replace(/\s+/g, ' ').slice(0, 40);
      const style = getComputedStyle(el);
      const focusVizibil = style.outlineStyle !== 'none' || style.boxShadow !== 'none';
      return `${el.tagName.toLowerCase()}“${label}”${focusVizibil ? '' : ' [fără indicator de focus vizibil]'}`;
    });
    ordine.push(info);
    line('KB', `Tab ${i + 1}`, info);
  }
  writeFileSync(`${OUT}/kb-ordine-focus.txt`, ordine.join('\n'));
  await ctx.close();
}

await browser.close();

// Jurnal complet + rezultate
writeFileSync(`${OUT}/jurnal.txt`, log.map((e) => `[${e.t}ms] ${e.phase} | ${e.what}${e.detail ? ' — ' + e.detail : ''}`).join('\n'));
writeFileSync(`${OUT}/rezultate.json`, JSON.stringify({ log, errors }, null, 2));
console.log('\n=== ERORI CONSOLĂ/PAGINĂ ===');
console.log(errors.length ? errors.join('\n') : '(niciuna)');
console.log(`\nGata: ${OUT}/`);
