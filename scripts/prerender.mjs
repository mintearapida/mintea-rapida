#!/usr/bin/env node
// Prerender pentru Mintea Rapidă: scrie câte un index.html STATIC pentru fiecare
// rută (fiecare joc + nivel + secțiuni), cu titlu/descriere/OG proprii — ca
// Google, WhatsApp, Telegram și TikTok să vadă corect fiecare pagină, fără JS.
// Rulează după `vite build` (vezi package.json). Sursa de adevăr: routeData.ts
// (adunat prin esbuild — zero duplicare; testele verifică sincronizarea).
import { buildSync } from 'esbuild';
import { readFileSync, writeFileSync, mkdirSync, rmSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = new URL('..', import.meta.url).pathname.replace(/\/$/, '');
const DIST = join(ROOT, 'dist');
const SITE_ORIGIN = (process.env.SITE_ORIGIN || 'https://mintearapida.github.io/mintea-rapida').replace(/\/$/, '');

if (!existsSync(join(DIST, 'index.html'))) {
  console.error('✗ dist/index.html lipsește — rulează întâi `vite build`.');
  process.exit(1);
}

// 1) Bundle ruta de date (un singur sursă de adevăr) cu esbuild
const bundle = (entry, outfile) =>
  buildSync({ entryPoints: [join(ROOT, entry)], bundle: true, format: 'esm', platform: 'node', outfile, logLevel: 'silent' });
const tmp = join(ROOT, 'dist', '.route-bundle');
mkdirSync(tmp, { recursive: true });
bundle('src/lib/routeData.ts', join(tmp, 'routeData.mjs'));
bundle('src/lib/constants.ts', join(tmp, 'constants.mjs'));
const RD = await import(join(tmp, 'routeData.mjs'));
const { GAMES, LV } = await import(join(tmp, 'constants.mjs'));
const { GAME_SLUGS, GROUP_IDS, SPECIAL_ROUTES, SECTION_PATHS, metaFor } = RD;

// 2) Enumerarea rutelor
const SPECIAL_IDS = new Set(['chess', 'dame', 'duel']);
const routes = new Set();
routes.add(SECTION_PATHS.home);
routes.add(SECTION_PATHS.games);
for (const g of GROUP_IDS) routes.add(SECTION_PATHS.games + '/' + g);
routes.add(SECTION_PATHS.tests);
routes.add(SECTION_PATHS.cursuri);
routes.add(SECTION_PATHS.lb);
routes.add(SECTION_PATHS.prog);
routes.add(SECTION_PATHS.login);
routes.add(SECTION_PATHS.terms);
routes.add(SECTION_PATHS.privacy);
routes.add(SECTION_PATHS.report);
routes.add('/' + SPECIAL_ROUTES.challenge);
routes.add('/' + SPECIAL_ROUTES.readtest);
for (const [id, slug] of Object.entries(GAME_SLUGS)) {
  routes.add('/' + slug);
  routes.add(SECTION_PATHS.lb + '/' + slug); // clasament per joc
  if (!SPECIAL_IDS.has(id)) {
    for (let lv = 1; lv <= LV.length; lv++) routes.add('/' + slug + '/' + lv);
  }
}

// 3) Injectare meta + rescriere căi asset în template
const template = readFileSync(join(DIST, 'index.html'), 'utf8');

const upsert = (html, tag, content) => {
  const esc = content.replace(/"/g, '&quot;');
  if (tag.startsWith('link')) {
    const re = /<link rel="canonical"[^>]*>/;
    const el = `<link rel="canonical" href="${esc}" />`;
    return re.test(html) ? html.replace(re, el) : html.replace('</head>', `    ${el}\n  </head>`);
  }
  const prop = tag.match(/property="([^"]+)"/)?.[1];
  const name = tag.match(/name="([^"]+)"/)?.[1];
  const re = prop
    ? new RegExp(`<meta property="${prop}"[^>]*>`)
    : new RegExp(`<meta name="${name}"[^>]*>`);
  const el = `<meta ${prop ? `property="${prop}"` : `name="${name}"`} content="${esc}" />`;
  return re.test(html) ? html.replace(re, el) : html.replace('</head>', `    ${el}\n  </head>`);
};

const render = (appPath) => {
  const meta = metaFor(appPath);
  const url = SITE_ORIGIN + (appPath === '/' ? '/' : appPath);
  let html = template;
  // <base> calculat runtime: face paginile valide la ORICE adâncime (/calcul-rapid/2)
  // și pe ORICE gazdă (GitHub Pages /mintea-rapida/ sau domeniu propriu /) — chiar
  // și când un fallback servește acest template pentru un URL adânc.
  const baseScript =
    `<script>document.write('<base href="' + (location.pathname.split('/').filter(Boolean)[0] === 'mintea-rapida' ? '/mintea-rapida/' : '/') + '">');</script>`;
  html = html.replace('<head>', '<head>\n    ' + baseScript);
  // titlu
  html = /<title>[^<]*<\/title>/.test(html)
    ? html.replace(/<title>[^<]*<\/title>/, `<title>${meta.title.replace(/"/g, '&quot;')}</title>`)
    : html.replace('</head>', `    <title>${meta.title}</title>\n  </head>`);
  html = upsert(html, 'name="description"', meta.description);
  html = upsert(html, 'property="og:title"', meta.title);
  html = upsert(html, 'property="og:description"', meta.description);
  html = upsert(html, 'property="og:url"', url);
  html = upsert(html, 'property="og:image"', SITE_ORIGIN + '/og-image.png');
  html = upsert(html, 'name="twitter:title"', meta.title);
  html = upsert(html, 'name="twitter:description"', meta.description);
  html = upsert(html, 'name="twitter:image"', SITE_ORIGIN + '/og-image.png');
  html = upsert(html, 'link', url);
  return html;
};

// 4) Scrierea paginilor
let count = 0;
for (const route of routes) {
  const appPath = route;
  const dir = appPath === '/' ? DIST : join(DIST, route.replace(/^\//, ''));
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, 'index.html'), render(appPath));
  count++;
}

// 5) 404: pagină statică prietenoasă, independentă de adâncime
const rootScript = `var s=location.pathname.split('/').filter(Boolean)[0];location.replace(s==='mintea-rapida'?'/mintea-rapida/':'/');`;
const notFound = `<!doctype html>
<html lang="ro"><head>
<meta charset="utf-8" /><meta name="viewport" content="width=device-width, initial-scale=1" />
<title>Pagina nu există | Mintea Rapidă</title>
<meta name="robots" content="noindex" />
<style>
  body{margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;
    font-family:"Baloo 2","Nunito",system-ui,sans-serif;background:linear-gradient(175deg,#e4f1fe,#edf1fc,#d5e7fa);color:#253358}
  .c{max-width:420px;text-align:center;padding:32px}
  h1{font-size:44px;margin:0 0 8px} p{font-size:18px;margin:0 0 24px;opacity:.85}
  a{display:inline-block;background:#e23b48;color:#fff;font-weight:800;font-size:18px;
    padding:14px 28px;border-radius:18px;text-decoration:none;box-shadow:0 5px 0 #b32733}
</style></head>
<body><div class="c">
  <h1>404</h1><p>Pagina căutată nu există. Dar mintea ta e aici! 🧠</p>
  <a href="#" onclick="(${rootScript})();return false;">Mergi la prima pagină</a>
  <script>(${rootScript})();</script>
</div></body></html>`;
writeFileSync(join(DIST, '404.html'), notFound);

// 6) Curățenie
rmSync(tmp, { recursive: true, force: true });
console.log(`✓ prerender: ${count} pagini + 404.html (origin: ${SITE_ORIGIN})`);
