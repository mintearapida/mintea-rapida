# P80 — Cache și versiuni noi (Caching Strategy)

**Skill-uri:** `design-caching-strategy` (existent).

## Starea actuală (măsurată pe build-ul de producție local)
| Resursă | Cache-Control înainte | După |
|---|---|---|
| `/_next/static/chunks/*.js` (cu hash) | `public, max-age=31536000, immutable` | neschimbat |
| HTML pagini (`/`, `/calcul-rapid`, `/progres`) | `private, no-cache, no-store, max-age=0, must-revalidate` | neschimbat |
| `/orbit-d.webp`, `/og-mintea-1200x630.jpg` (fără hash) | `public, max-age=0` | `public, max-age=86400, must-revalidate` |

Cod: fără service worker, fără `localStorage.removeItem`/`clear` în codul de producție, fără migrări care să șteargă progresul.

## Modificări
- **`next.config.ts`**: headerul de cache pentru imaginile din `/public` (webp, jpg, png, svg, ico): o zi, cu revalidare. Fragmentele cu hash și HTML-ul nu au fost modificate.

## Analiza versiunii noi
- **Fără amestec de resurse**: HTML-ul nou referă fragmente cu hash noi; HTML-ul nu se cache-uiește, deci o pagină încărcată după deploy cere fragmentele corecte.
- **Filă deschisă cu versiunea veche**: dacă un fragment nu mai există, `ErrorBoundary` detectează eroarea de modul (`ChunkLoadError` etc.) și reîncarcă **o singură dată** (guard în `sessionStorage`). Dacă eșuează din nou, apare butonul „Reîncearcă”.
- **Recuperarea nu șterge runda salvată**: `ErrorBoundary` nu scrie și nu șterge nimic în `localStorage`; reîncărcarea păstrează progresul (`mr_prog_*`). Runda în curs (în memorie) se pierde la reîncărcare, cum se întâmplă oricum la închiderea filei. Verificat prin căutarea în cod, nu printr-un test de browser cu eroare forțată.

## Constatări pentru Vercel (din `get_project`, doar câmpuri neconfidențiale)
- Deploy-urile sunt păstrate **30 de zile** (`deploymentExpiration`). Un utilizator cu o filă veche după 30 de zile poate primi 404 pe fragmente; ErrorBoundary tratează asta cu reîncărcare.
- Nu apare un câmp de **protecție la skew** în răspunsul proiectului. Nu pot confirma că este activată. Dacă nu este, o filă veche poate primi HTML/fragmente care nu se potrivesc. Decizia de activare trebuie luată în dashboard-ul Vercel (nu am modificat setările).
- Răspunsul proiectului conține variabile de mediu criptate (`NEXT_PUBLIC_SUPABASE_*`). Nu le-am citit și nu le-am inclus în raport.

## Criterii
- ⚠️ „O versiune nouă nu amestecă resurse incompatibile”: dovadă prin configurație și comportamentul ErrorBoundary; **nu** am testat o tranziție reală între două deploy-uri (ar fi necesar un deploy de test).
- ✅ „Recuperarea nu șterge runda salvată”: verificat în cod (nicio ștergere de stocare în recuperare).

## Ce nu s-a verificat
- Tranziția reală între două versiuni (deploy de test, filă deschisă pe versiunea veche).
- Protecția la skew în dashboard-ul Vercel.
- Cache-ul CDN pe Vercel (măsurat doar pe serverul local `next start`).
