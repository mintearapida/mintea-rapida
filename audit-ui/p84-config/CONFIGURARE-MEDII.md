# P84 — Configurarea mediilor (Secure Configuration)

**Skill:** `secure-config` (echivalent instalat: `review-secrets-management`). Documentul conține **doar numele și scopul** variabilelor. Nicio valoare nu apare aici.

## Variabile folosite în cod (nume, scop, unde se citesc)
| Variabilă | Scop | Unde se citește | Expunere |
|---|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | adresa proiectului Supabase | browser + server (`constants.ts`, `health`) | publică (în pachetul JS) |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | cheie publică Supabase (anon) | browser + server | publică by design; accesul e controlat de RLS |
| `SUPABASE_SERVICE_ROLE_KEY` | cheie privilegiată, ocolește RLS | **doar server**: `api/weekly-digest` | **secret** — nu are `NEXT_PUBLIC_` |
| `CRON_SECRET` | autentifică apelul cron către `/api/weekly-digest` | **doar server** | **secret** |
| `RESEND_API_KEY` | trimitere email săptămânal | **doar server** | **secret** |
| `DIGEST_FROM` | adresa expeditorului emailului | server | neconfidențială |
| `DATABASE_URL` | conexiune Postgres directă (opțional, health-check) | server (`api/health`, `db/index.ts`) | **secret** |

Verificat prin căutare în cod: `SUPABASE_SERVICE_ROLE_KEY`, `CRON_SECRET`, `RESEND_API_KEY`, `DATABASE_URL` apar doar în rute server (`src/app/api/*`, `src/db/`), nu în componente client.

## Medii
| Mediu | Stare actuală | Constatare |
|---|---|---|
| Dezvoltare local | `.env*` este în `.gitignore`; nu există `.env` în repo | ✅ fără secrete în Git |
| Preview (PR, Vercel) | **aceleași** variabile ca producția (din `get_project`: `target: production, preview, development`) | ⚠️ un preview poate scrie în **baza de producție** |
| Producție (Vercel) | `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` | ⚠️ din lista de variabile nu apar `SUPABASE_SERVICE_ROLE_KEY`, `CRON_SECRET`, `RESEND_API_KEY` → cronul de digest răspunde `not_configured` (501) |

**Consecință:** emailul săptămânal și funcțiile server-only nu sunt configurate în producție, deci nu rulează. Nu am modificat setările Vercel.

## Lipsa configurării are mesaj controlat (verificat)
Build și pornire **fără** variabilele Supabase și cu `CRON_SECRET` absent (`npm run build` + `next start`, local):
| Adresă | Răspuns | Mesaj |
|---|---|---|
| `/api/health` | 500 | `{"ok":false,"database":"skipped","reason":"lipsesc NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_ANON_KEY"}` (numește variabilele, nu valorile) |
| `/api/weekly-digest` | 501 | `{"ok":false,"reason":"not_configured"}` |
| `/progres` (browser, 390 px) | 200, titlu și conținut | **0 erori** de pagină sau consolă (`audit-ui/p84-config/sonda-sem-config.cjs`) |

## Ce NU s-a făcut (cere aprobare)
- Nu am schimbat variabilele din Vercel (ar fi modificare de producție).
- Nu am creat un proiect Supabase separat pentru preview (cost și acord necesar). Până atunci, preview-urile **nu sunt izolate** de producție. Asta blochează criteriul „Nu scrie în producție” de la P92.

## Recomandări (decizii pentru proprietar)
1. Restrânge variabilele Vercel la `production` și folosește pentru `preview` un proiect Supabase de test (sau fără variabile Supabase, cu mesaj controlat).
2. Dacă se dorește digestul săptămânal: adaugă în Vercel, doar pentru producție, `SUPABASE_SERVICE_ROLE_KEY`, `CRON_SECRET`, `RESEND_API_KEY`. Cheile se introduc de proprietar, nu de agent.
3. Rotație: dacă o cheie privilegiată a fost vreodată afișată în chat sau în log, rotește-o.
