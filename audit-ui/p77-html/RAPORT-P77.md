# P77 — Conținutul inițial HTML (Technical SEO)

**Skill-uri:** `design-technical-seo-audit` și `audit-on-page-seo` (instalat / existent). Nu există skill „Technical SEO” cu acest nume; am folosit cele două de mai sus.

## Constatare: HTML-ul inițial al paginilor
Comparație `curl` (HTML primit) față de pagina hidratată:

| Rută | Text vizibil în HTML primit (înainte) | Titlu / descriere / canonic |
|---|---|---|
| `/` | ~61 caractere (doar titlu) | corecte, RO |
| `/calcul-rapid` | ~70 caractere (doar titlu) | corecte, RO |

Constatare: jocurile, descrierile și lista „Jocuri gratuite” existau doar în payload-ul RSC (JavaScript). Fără JavaScript, un motor de căutare sau un utilizator nu vedea conținutul public.

## Modificări
1. **`src/components/PublicContentNoScript.tsx`** (nou): conținut static din catalogul jocurilor, în `<noscript>`.
   - `/`: titlu, descriere, lista celor 4 jocuri gratuite cu descrierile lor (RO), link-uri către fiecare joc.
   - Rută de joc: numele, descrierea, „Joc gratuit” sau „Joc disponibil cu cont”, link înapoi.
   - Nu conține date de profil, scor, cont sau stare locală (date doar din `constants.ts`).
2. **`src/app/[[...path]]/page.tsx`**: randează componenta înainte de `<Client />`.
3. **Preload-ul racetei (P73) mutat**: `src/app/preloadOrbit.ts` (nou). Înainte, era în `layout.tsx` și se încărca pe **toate** rutele; Chrome raporta „preloaded but not used” pe `/calcul-rapid` și `/progres`. Acum se face doar pe `/`. LCP-ul paginii de start nu se schimbă.

## Dovezi
- HTML `/` după: `<noscript>` cu titlu, descriere și 4 jocuri gratuite (verificat cu `curl`).
- HTML `/calcul-rapid`: noscript cu jocul respectiv.
- Preload `orbit-m.webp`: prezent pe `/`, absent pe `/calcul-rapid` și `/progres`.
- Date de profil în HTML public (`mr_prog`, `user_id`, `email`, `avatar_url`): 0 apariții pe cele 3 rute.
- Avertismente de hidratare în Chromium (cu JavaScript), `/`, `/calcul-rapid`, `/progres`, RO și RU: **0** (`verifica-consola.cjs`). Înainte de preload-ul mutat, rămânea 1 avertisment „preloaded but not used” pe rutele de joc și profil; acum 0.
- `npx tsc --noEmit` OK, `eslint` OK pe fișierele modificate, `npm run build` OK.

## Criterii
- ✅ Nu include date de profil în HTML public.
- ✅ Fără avertismente de hidratare (6 combinații rută × limbă).

## Limitări
- Noscript este în română (limba implicită a HTML-ului). Versiunea RU a descrierilor nu apare fără JavaScript; limba nu poate fi aleasă fără JavaScript.
- Nu s-a verificat indexarea de către motoare de căutare (Search Console) — acesta este P79.
- Titlurile statice rămân RO pe HTML-ul inițial (limitare cunoscută din P70).
