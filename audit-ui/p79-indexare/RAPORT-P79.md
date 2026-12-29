# P79 — Indexarea paginilor publice (Search Indexing)

**Skill-uri:** `design-technical-seo-audit` (instalat). Nu există skill „Search Indexing” cu acest nume.

## Constatări (înainte)
| Adresă | Răspuns înainte | Problemă |
|---|---|---|
| `/nu-exista` | 404 | corect |
| `/jocuri/inexistent` | 200 | soft 404 (afișa lista de jocuri) |
| `/calcul-rapid/xyz` | 200 | soft 404 |
| `/clasament/xyz` | 200 | soft 404 |
| `/robots.txt` | 404 | lipsă |
| `/sitemap.xml` | 404 | lipsă |
| `/progres`, `/clasament`, `/parinte`, `/cont` | 200 fără noindex | pagini private indexabile |

## Modificări
1. **`src/lib/routeData.ts`**
   - `isCanonicalPath()`: acceptă doar rutele care există (secțiuni fixe, `/jocuri/{grup}`, `/{joc}`, `/{joc}/{nivel 1–4}`, `/clasament/{slug}`, `/parinte/cod`). Restul dă 404.
   - `metadataFor()`: `robots: noindex, nofollow` pe `prog`, `login`, `parent`, `parentcode`, `lb`, `report`.
2. **`src/app/[[...path]]/page.tsx`**: `notFound()` dacă `!isCanonicalPath(path)`.
3. **`src/app/robots.ts`** (nou): permite `/`; interzice `/progres`, `/cont`, `/parinte`, `/clasament`, `/raporteaza`, `/api/`; indică sitemap-ul.
   - `/sistem-vizual` și `/test-buttons` nu sunt listate în robots (au deja `noindex` în metadata; un `Disallow` ar expune URL-ul). Testul `p20-galerie` impune această regulă.
4. **`src/app/sitemap.ts`** (nou): 6 adrese fixe + 49 de jocuri = 55 de adrese, fără hash și fără pagini private.
5. **`src/lib/__tests__/p79-indexare.test.ts`** (nou, 5 teste) și actualizarea testului OG din P78.

## Dovezi (serverul de producție local, build nou)
- `/nu-exista`, `/jocuri/inexistent`, `/calcul-rapid/xyz`, `/calcul-rapid/99`, `/clasament/xyz`: **404**.
- `/calcul-rapid`, `/calcul-rapid/3`, `/clasament/calcul-rapid`, `/jocuri/online`: **200**.
- `/progres`: `<meta name="robots" content="noindex, nofollow">`. `/calcul-rapid`: fără meta robots.
- `/sitemap.xml`: 55 de `<url>`, 0 cu `#`.
- `/robots.txt`: `Allow: /`, `Disallow` pentru rutele private, `Sitemap: https://mintea-rapida.vercel.app/sitemap.xml`.
- `npx vitest run`: **82 fișiere, 566 de teste, toate trec**. `tsc` OK; `eslint` OK; `npm run build` OK.

## Criterii
- ✅ Adresele inexistente dau 404 unde nu există rută (inclusiv segmentele în plus).
- ✅ Excluderea din index nu înlocuiește autorizarea: `noindex` și `Disallow` nu protejează nimic. Accesul la progres, cont, părinte și clasament rămâne controlat de aplicație (neschimbat în P79). Asta este scris și în `robots.ts`.

## Ce nu s-a verificat
- Search Console și indexarea reală de către Google (după publicare; nu avem acces).
- Canonicele paginilor de joc cu nivel (`/calcul-rapid/3`) au canonic la adresa cu nivel. Dacă se dorește canonic către `/calcul-rapid`, este o decizie separată.
- `/cont` are `noindex` doar prin ruta de login (view `login`); nu s-a verificat pe alte sub-rute.
