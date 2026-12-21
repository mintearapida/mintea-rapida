// Sondă de acceptare pentru lansare (Release Planning) — verifică scenariile
// critice separat pe limba RO și RU, la 390px (telefon) și 1440px (desktop):
// accesare fără cont, navigare între secțiuni, rundă completă cu rezultat,
// comutare temă, integritate text (fără chei lipsă), erori de consolă.
// Emulare de viewport — NU ține locul testelor pe dispozitive reale.
// Folosire: node scripts/release-acceptance-probe.mjs [outDir] [baseUrl]
import chromium from '@sparticuz/chromium';
import { chromium as pw } from 'playwright-core';
import { mkdirSync, writeFileSync } from 'node:fs';

const OUT = process.argv[2] || 'audit-ui/release-acceptance';
const BASE = process.argv[3] || 'http://localhost:3000';
mkdirSync(OUT, { recursive: true });

const browser = await pw.launch({
  args: chromium.args,
  executablePath: await chromium.executablePath(),
});
const results = [];
let failed = 0;

async function answerRoundMath(page, cap) {
  // Rundă completă cu logica răspunsului corect (calcul-rapid), doar butoane
  // VIZIBILE — fără capcana butoanelor moștenite din întrebări anterioare.
  for (let i = 0; i < cap; i++) {
    if (await page.locator('h2.text-6xl').count()) return true;
    const opts = page.locator('button.opt-btn:visible:enabled');
    const n = await opts.count();
    if (!n) {
      await page.waitForTimeout(300);
      continue;
    }
    const body = await page.evaluate(() => document.body.innerText);
    const m = body.match(/(\d+)\s*([+\u2212\-×x*])\s*(\d+)/);
    let idx = 0;
    if (m) {
      const a = parseInt(m[1], 10);
      const b = parseInt(m[3], 10);
      const val = m[2] === '+' ? a + b : m[2] === '\u2212' || m[2] === '-' ? a - b : a * b;
      const texts = await opts.allInnerTexts();
      const good = texts.findIndex((t) => parseInt(t.replace(/\D/g, ''), 10) === val);
      if (good >= 0) idx = good;
    }
    await opts.nth(idx).click({ timeout: 1500 }).catch(() => {});
    await page.waitForTimeout(450);
  }
  return (await page.locator('h2.text-6xl').count()) > 0;
}

for (const lang of ['ro', 'ru']) {
  for (const width of [390, 1440]) {
    const id = `${lang}-${width}`;
    const ctx = await browser.newContext({
      viewport: { width, height: width === 390 ? 844 : 900 },
    });
    await ctx.addInitScript((l) => {
      try {
        localStorage.setItem('mr_lang', l);
        localStorage.setItem('mr_theme', 'light');
      } catch {}
    }, lang);
    const page = await ctx.newPage();
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    const rec = { id, checks: []};
    const check = (name, ok, detail = '') => {
      rec.checks.push({ name, ok, detail });
      if (!ok) failed++;
      console.log(`  [${ok ? 'OK' : 'FAIL'}] ${id} ${name}${detail ? ' — ' + detail : ''}`);
    };
    try {
      // 1. Acasă fără cont
      await page.goto(`${BASE}/`, { waitUntil: 'networkidle' });
      await page.locator('.launch').waitFor();
      check('acasa-fara-cont', true);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      );
      check('fara-scroll-orizontal', overflow);
      const htmlLang = await page.evaluate(() => document.documentElement.lang);
      check('html-lang', htmlLang === lang, `lang=${htmlLang}`);
      const cyr = await page.evaluate(() => /[А-Яа-яЁё]/.test(document.body.innerText));
      check('text-in-lima-corecta', lang === 'ru' ? cyr : !cyr);
      await page.screenshot({ path: `${OUT}/home-${id}.jpg`, fullPage: true });
      // 2. Temă (butonul de pe pagina de start: tr('Tema') / 'Тема')
      await page
        .locator('button[aria-label="Tema"], button[aria-label="Тема"]')
        .first()
        .click();
      const dark = await page.evaluate(() =>
        document.documentElement.classList.contains('dark'),
      );
      check('comutare-tema', dark);
      await page.screenshot({ path: `${OUT}/home-dark-${id}.jpg`, fullPage: true });
      await page
        .locator('button[aria-label="Tema"], button[aria-label="Тема"]')
        .first()
        .click();
      // 3. Comutare limbă (meniul Limba/Язык de pe start: RO↔RU, tur-retur)
      await page.locator('button.lang').first().click();
      await page.getByRole('button', { name: lang === 'ro' ? 'Русский' : 'Română' }).click();
      const lang2 = await page.evaluate(() => document.documentElement.lang);
      check('comutare-limba', lang2 !== lang, `dupa: ${lang2}`);
      await page.locator('button.lang').first().click();
      await page.getByRole('button', { name: lang === 'ro' ? 'Română' : 'Русский' }).click();
      // 4. Secțiuni (fără cont)
      for (const [nume, cale] of [
        ['jocuri', '/jocuri'], ['teste', '/teste'], ['cursuri', '/cursuri'],
        ['clasament', '/clasament'], ['progres', '/progres'], ['cont', '/cont'],
        ['parinte', '/parinte'], ['termeni', '/termeni'],
        ['confidentialitate', '/confidentialitate'], ['raporteaza', '/raporteaza'],
      ]) {
        await page.goto(`${BASE}${cale}`, { waitUntil: 'networkidle' });
        const ok = (await page.evaluate(() => document.body.innerText.trim().length)) > 40;
        check(`sectiune-${nume}`, ok);
      }
      // 5. Rundă completă → rezultat: provocarea zilei (stare proaspătă)
      try {
        await page.goto(`${BASE}/`, { waitUntil: 'networkidle' });
        await page.evaluate(() => {
          try { localStorage.removeItem('mr_challenge'); } catch {}
        });
        await page.goto(`${BASE}/provocarea-zilei`, { waitUntil: 'networkidle' });
        await page
          .getByRole('button', { name: /Joacă provocarea|Пройти испытание/ })
          .first()
          .click();
        await page.waitForTimeout(1200);
        for (let i = 0; i < 5; i++) {
          await page.locator('[data-answer="0"]:enabled').first().click({ timeout: 15000 });
          await page.waitForTimeout(950);
        }
        const salvat = await page.getByText(/salvat|сохран/i).first().isVisible().catch(() => false);
        check('runda-zilei-cu-rezultat-salvat', salvat);
        await page.screenshot({ path: `${OUT}/rezultat-zilnic-${id}.jpg`, fullPage: true });
      } catch (e) {
        check('runda-zilei-cu-rezultat-salvat', false, e.message.slice(0, 100));
      }
      // 5b. Rundă completă calcul-rapid (limitată — excludere defect produs)
      try {
        await page.goto(`${BASE}/calcul-rapid/2`, { waitUntil: 'networkidle' });
        // închide intro-ul „Cum se joacă” („Am înțeles” / „Понятно”), dacă apare
        await page
          .getByRole('button', { name: /Am înțeles|Понятно/ })
          .first()
          .click({ timeout: 4000 })
          .catch(() => {});
        const gotResult = await answerRoundMath(page, 80);
        check('runda-calcul-rapid-finalizata', gotResult);
        await page.screenshot({ path: `${OUT}/rezultat-${id}.jpg`, fullPage: true });
      } catch (e) {
        check('runda-calcul-rapid-finalizata', false, e.message.slice(0, 100));
      }
      // 6. Lipsă texte lipsă (chei tr() nefolosite → apar cheile goale/lipsă)
      const missing = await page.evaluate(() =>
        (document.body.innerText.match(/\btr_[a-z0-9_]+\b/gi) || []).length,
      );
      check('fara-chei-traducere-lipsa', missing === 0, `${missing} chei`);
      check('zero-erori-consola', errors.length === 0, errors.slice(0, 2).join(' | '));
    } catch (e) {
      check('flux-complet', false, e.message.slice(0, 120));
    }
    results.push(rec);
    await ctx.close();
  }
}
await browser.close();

const summary = {
  data: new Date().toISOString(),
  baza: BASE,
  note: 'Emulare viewport + Chromium sandbox; NU dispozitive reale.',
  total: results.reduce((a, r) => a + r.checks.length, 0),
  esecuri: failed,
  rezultate: results,
};
writeFileSync(`${OUT}/sumar-acceptare.json`, JSON.stringify(summary, null, 2));
console.log(`SUMAR: ${summary.total - failed}/${summary.total} verificări OK; eșecuri=${failed}`);
process.exit(failed ? 1 : 0);
