# P91 — Versiunea candidată (Release Management)

**Skill:** `release-management` / `manage-release` (echivalent instalat: `write-release-note`, `write-changelog`).

## Ce NU s-a făcut
- **Nu am creat o ramură de lansare.** Regula sesiunii permite doar ramura curentă. Candidatul este commit-ul de pe `arena/f714f306-mintea-rapida`.
- Nu s-a făcut merge și nu s-a făcut deploy.

## Identificatorul candidatului
- **Commit:** `ee93f22` (ultimul commit de pe ramura `arena/f714f306-mintea-rapida` la momentul pregătirii; verificat cu `git rev-parse`).
- Bază: `origin/main` = `ec5e8d3` (PR #78, în producție: `dpl_DNJg…`, P51–P75).
- Față de `main`: **19 commit-uri noi** (P76–P90), **138 fișiere**, +3 364 / −68 linii. Din ele: 21 skill-uri în `.claude/skills/`, 67 de fișiere de capturi (acum scoase din Git), restul cod, teste, migrări și rapoarte.

## Build reproductibil dintr-o clonă curată
- `git clone` al ramurii → `git checkout ee93f22` → `npm ci` (cod 0) → `npm run build` (cod 0). Fără variabile de mediu (build-ul este doar de verificare; producția are variabilele sale).

## Lista modificărilor (pe scurt, cu dovezi)
| Prompt | Modificare | Dovadă | Stare |
|---|---|---|---|
| P76 | bara de timp fără setState pe cadru | `audit-ui/p76-react/RAPORT-P76.md` | ✅ laborator; INP pe teren neverificat |
| P77 | conținut static în `<noscript>`, preload racetă doar pe `/` | `audit-ui/p77-html/` | ✅ 0 avertismente de hidratare |
| P78 | imagine socială 1200×630 | `audit-ui/p78-metadate/` | ✅ curl; previzualizare externă neverificată |
| P79 | 404 pe adrese inexistente, noindex privat, robots, sitemap | `audit-ui/p79-indexare/` | ✅ 566 teste |
| P80 | cache imagini o zi; HTML și fragmente neschimbate | `audit-ui/p80-cache/` | ✅ headere; tranziție reală neverificată |
| P81 | inventar date copii | `audit-ui/p81-inventar/` | documentar |
| P82 | **migrare aplicată**: fără citire publică `scores`/`profiles` | `supabase/migrations/2026-12-29_…` | ✅ producție (verificat anon) |
| P83 | pseudonime în clasament + alias în linkuri | `audit-ui/p83-pseudonime/` | ⏳ **migrarea NU e aplicată** |
| P84 | documentul mediilor, mesaje controlate fără configurare | `audit-ui/p84-config/` | ✅ 0 erori fără config |
| P85 | curățare locală la ștergere, teste | `audit-ui/p85-stergere/` | ✅ cascadă verificată |
| P86 | comparație pentru jurist | `audit-ui/p86-legal/` | ⏳ aprobare juridică |
| P87 | teste miez de noapte / rundă fixată | `audit-ui/p87-stare/` | ✅ 4 teste |
| P88 | flux browser pe Chromium | `audit-ui/p88-browser/` | ⚠️ WebKit/Firefox neexecutate |
| P89 | capturi de regresie (fără referință aprobată) | `audit-ui/p89-vizual/` | ⚠️ 6 din 32 nedeterministe |
| P90 | lint în CI; verificări eșuate simulate | `.github/workflows/deploy.yml` | ✅ |

## Experimente excluse
- Sondele temporare (`zz-sonda-ci.test.ts`, `zz-sonda.ts`) au fost șterse imediat; nu sunt în Git.
- Scripturile de explorare Playwright au fost șterse (`p88-browser-explore.cjs`).
- Capturile PNG de regresie nu fac parte din candidat (regenerabile, în `.gitignore`).
- Propunerea de restricție (P82) a devenit migrare aplicată; nu mai e experiment.

## Fișa de acceptare: rezultat
- ❌ **Migrarea P83 nu este aplicată** — clasamentul din producție încă expune numele. Este un element de blocaj pentru lansare (de decis).
- ❌ **Textele legale au placeholder-e** (`legalInfo.ts`): nu pot fi publicate.
- ⚠️ Nu toate browserele sunt testate.

## Recomandare
Candidatul **nu este gata** pentru lansare publică. Blocanții sunt în P98.
