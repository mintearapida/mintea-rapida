# Publicare — mintea-rapida.com

Aplicația este Next.js (App Router) și **necesită un mediu cu server** — nu se poate
publica prin vechiul flux static GitHub Pages (vezi AUDIT.md).

## STARE (2026-12-19): PUBLICAT PE VERCEL ✅

- **Producție:** https://mintea-rapida.vercel.app (HTTPS automat, plan Hobby $0)
- Proiect Vercel `mintea-rapida` (`prj_Sdr5a0cZNqyLfK9Gi1OrshjntA8N`)
- Variabile de mediu configurate: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`
  (tip `encrypted`, toate mediile) — `/api/health` confirmă `database: "ok"`
- **Redeploy după fiecare modificare în `main`:** se declanșează din conectorul Vercel
  (`create_deployment` cu `git_source`). Pentru deploy **automat** la fiecare push:
  instalează integrarea GitHub a Vercel (github.com/apps/vercel) și leagă repo-ul
  din setările proiectului.

## 1. Configurare (deja făcută — pași de referință)

1. Vercel (cont GitHub `mintearapida`) → proiect `mintea-rapida`, framework Next.js.
2. **Environment Variables**:
   - `NEXT_PUBLIC_SUPABASE_URL` = `https://hqqdijquzafodbvxxlbl.supabase.co`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` = valoarea din `.env` (este cheie publică, de browser)
   - `DATABASE_URL` *(opțional)* — doar pentru health-check pe Postgres; fără el,
     `/api/health` verifică prin REST și aplicația merge identic.

## 2. (Opțional) Leagă domeniul — doar dacă ai cumpărat unul

1. În Vercel: **Project → Settings → Domains** → adaugă `mintea-rapida.com` și `www.mintea-rapida.com`.
2. Vercel îți arată **exact** înregistrările DNS de adăugat (urmărește-le pe acelea).
   Valorile tipice sunt:
   - `@` (apex) → **A** `76.76.21.21` *(sau CNAME `cname.vercel-dns.com`, Cloudflare face flatten)*
   - `www` → **CNAME** `cname.vercel-dns.com`
3. În Cloudflare (DNS pentru `mintea-rapida.com`):
   - **șterge** cele 4 înregistrări A vechi `185.199.108.153 … 185.199.111.153` (GitHub Pages)
   - **șterge** CNAME-ul vechi `www → mintearapida.github.io`
   - adaugă înregistrările de la pasul 2; recomandat **DNS only** (nor gri) — evită
     orice problemă de emitere a certificatului.
4. Înapoi în Vercel, domeniul trece pe **Valid** și HTTPS se emite automat (câteva minute).

## 3. Verificare finală (adresa afișată de Vercel după deploy)

- `https://mintea-rapida.com` → aplicația nouă (nu mai e site-ul vechi)
- `https://mintea-rapida.com/api/health` → `{"ok":true,...}`
- jocurile salvează scorurile (necesită variabilele Supabase din pasul 1.4)

## Observații

- **GitHub Pages** (mintearapida.github.io) rămâne cu vechiul conținut; poți dezactiva
  Pages din setările depozitului, dar nu încurcă nimic dacă rămâne — domeniul nu-l mai indică.
- Deploy-urile se fac **din `main`**; PR-urile primesc automat preview pe Vercel.
- `NEXT_PUBLIC_*` se pot schimba și ulterior din panoul Vercel (Settings → Environment Variables),
  urmat de un redeploy.
