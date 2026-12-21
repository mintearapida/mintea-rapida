# Registru QA Triage — Mintea Rapidă

**Etapă:** Audit și strategie · **Data:** 2026-12-21 (UTC)
**Skill aplicat:** `qa-triage` (sursă: `marekbrtkwcz/qakit`, `.agents/skills/qa-triage/SKILL.md`,
instalat la `.claude/skills/qa-triage/SKILL.md`). Metodologia cerută de skill: postură doar-dovezi,
clasificare + severitate, reproducere minimală per problemă, ipoteze marcate `UNVERIFIED`,
fără remedieri înainte de aprobare. (Celelalte skill-uri cu același `name: qa-triage` luate în
considerare: `joshukraine/dotfiles` — flux de issue-uri GitHub; `uppadhyayraj/dq-awesomeqa` —
triere pe domenii cu schema; `scoots31/engineering-playbook` — rutare descoperiri. Ales qakit
deoarece formatul său de ieșire cere exact „Minimal Repro" + „Classification & Severity" per
problemă, cerințele acestui registru.)

## Mediu de rulare

| Element | Valoare |
|---|---|
| Commit sub test | **`b48f3d8`** (worktree `git worktree add --detach .qa-clean b48f3d8`) |
| Echivalență | arborele = `main` = `1e807d3` (merge PR #47 al aceluiași conținut) |
| Copie curată | `.qa-clean/` — checkout nedetaliat, fără fișiere neurmărite (în afara `node_modules` propriu, instalat cu `npm ci` — 466 pachete) |
| Toolchain | Node v22.22.3, npm ci din lockfile, Next.js 16.4.6 (Turbopack), Chromium 158.0.8127.0 |
| Server pentru smoke/probe | `npm run dev -- -p 3000` din `.qa-clean`, cu `NEXT_PUBLIC_SUPABASE_URL`/`ANON_KEY` publice (aceleași ca în producție; fără ele aplicația nu pornește jocurile) |
| Chromium | `LD_LIBRARY_PATH=/tmp/al2023/lib` (bibliotecile @sparticuz/chromium) |

## Comenzi exacte reluate din RAPORT-GHID-V2.md (§Verificări) — rezultate actuale

| # | Comandă exactă (cum e în raportul V2) | Exit | Rezultat curent | Dovadă |
|---|---|---|---|---|
| 1 | `npm run typecheck` | 0 | ✓ fără erori | `audit-ui/etapa-7-qa-triage/1-typecheck.txt` |
| 2 | `npx vitest run` | 0 | ✓ **273/273 teste, 40 fișiere** (v2: 163/163 — numărul vechi NU mai e valabil) | `2-vitest.txt` |
| 3 | `npm run lint` | 0 | ✓ **0 probleme** (v2: „19 erori/5 avertismente" — numărul vechi NU mai e valabil) | `3-lint.txt` |
| 4 | `npm run build` | 0 | ✓ Next.js 16.4.6, **0 avertismente** | `4-build.txt` |
| 5 | `BASE_URL=http://localhost:3000 node scripts/smoke.mjs` | 0 | ✓ flux complet (landing responsive 320–1440, joc gratuit → nivel, provocarea zilei 5 întrebări → „Rezultat salvat!", rutele jocuri/teste/cursuri/test-citire/clasament/progres), **0 erori de pagină** — prima rulare reușită a acestei comenzi (în V2 era „neexecutat — fără Chromium") | `5-smoke.txt`, `smoke/mr-{320,390,768,1440}.jpg` |
| 6 | *(suplimentar, nou)* `LD_LIBRARY_PATH=/tmp/al2023/lib node scripts/qa-console-probe.mjs` | 0 | ✓ **0 mesaje console warn/error + 0 pageerror** pe fluxul: acasă → jocuri → rundă Calcul rapid (modal închis, răspuns greșit + corect, final de rundă → Rezultat) → clasament → progres → acasă | `6-console-probe.txt` |

**Focusul cerut — avertismentele din `useApp` și jocuri (BoardGames, DuelGame, SinglePlayerGame, attentionModes, quizModes):**
verificate separat prin `npx eslint src/useApp.tsx src/components/SinglePlayerGame.tsx src/components/gameModes/quizModes.tsx src/components/gameModes/attentionModes.tsx src/components/BoardGames.tsx src/components/DuelGame.tsx` → **0 probleme** (`3b-lint-tinta.txt`); la runtime (consolă browser) tot **0** pe rundă + rezultat + vederi useApp (sonda 6). Numele vechi (19E/5W) NU sunt valabile — **registrul curent e 0/0**.

## Intrări în registru (format qakit: Clasificare & Severitate · Reproducere · Dovezi · Cauză · Plan)

### QA-01 — Numerele vechi de lint (19 erori/5 avertismente) sunt depășite — ÎNCHIS (cauză confirmată)
- **Clasificare & Severitate:** nu e defect curect — *corecție de bază de referință* (stare anterioară remediată). Severitate: — (informațional).
- **Reproducere minimală:** baseline-ul V2 se reproduce exact: `git checkout ef56a8c && npx eslint .` → **`✖ 24 problems (19 errors, 5 warnings)`** — identic cu raportul V2. La `b48f3d8`: `npm run lint` → 0 probleme.
- **Dovezi:** `3-lint.txt`/`3b-lint-tinta.txt` (0 la commitul curent); reproducerea la `ef56a8c` (rulare din worktree, capturată în această sesiune); `git show 3dddcc1` — mesaj: „Lint ZERO fără schimbări de comportament: jsx-key, latest-ref în efecte, ref-holdere pentru auto-apel recursiv, remount pe key… Verificat: lint 0, typecheck 0, 167/167 teste".
- **Cauză (confirmată, fără ipoteze):** erorile au fost **reparate în cod** la commitul **`3dddcc1`** (20 dec. 2026, „Runda de închidere: lint 24→0"), cu reparații de tipul `jsx-key`, `react-hooks/exhaustive-deps` (latest-ref), inițializări lazy, `next/image`. **Config-ul și toolchain-ul de lint nu s-au schimbat niciodată**: `eslint.config.mjs` și `eslint-config-next` în `package.json` au un singur commit (`93c8149`, importul inițial) — deci nu e suprimare, ci remediere reală.
- **Plan:** niciunul — nu se intervine; intrarea fixează baza de referință actuală și istoricul remedierii.

### QA-02 — Build-ul cade cu `node_modules` symlink-uit (Turbopack)
- **Clasificare & Severitate:** `Environment / Drift`. Severitate: **Minoră** (afectează doar medii de lucru cu node_modules partajat prin symlink; nu aplicația).
- **Reproducere minimală:** `ln -s <cale>/node_modules node_modules && npm run build` → exit 1.
- **Dovezi (text exact):** `Error: Turbopack build failed with 1 error: Error: Could not find the Next.js package (next/package.json)` (prima încercare din această sesiune; ieșirea a fost suprascrisă de reușită — textul reprodus aici e copia capturată).
- **Cauză & ipoteze:** rezoluția de pachete a Turbopack nu traversează symlink-ul către `node_modules` real. *Confirmat empiric*: `npm ci` real în copie → build ✓. 
- **Plan:** documentat (această intrare); remediere = `npm ci` în copiile de lucru. Fără modificări de cod.

### QA-03 — `npm run build` modifică `next-env.d.ts`
- **Clasificare & Severitate:** `Environment / Drift` (comportament Next.js cunoscut în acest proiect). Severitate: **Info**.
- **Reproducere minimală:** `npm run build && git status --short` → `next-env.d.ts` modificat.
- **Dovezi:** convenție existentă în proiect (`git checkout -- next-env.d.ts` după build).
- **Cauză:** Next.js regenerează fișierul la build. *Confirmat*.
- **Plan:** niciunul; se păstrează convenția de curățare.

### QA-04 — (Verificare țintită fără rezultat) Avertismente runtime în useApp/jocuri
- **Clasificare & Severitate:** *fără problemă găsită* la data/commitul de mai sus. Severitate: —.
- **Reproducere minimală:** comanda 6 de mai sus (flux complet de rundă + rezultat + vederi useApp) → 0 mesaje.
- **Dovezi:** `6-console-probe.txt` (`TOTAL mesaje: 0`), `5-smoke.txt` (assert `errors == []` trecut).
- **Cauză & ipoteze:** — (postură doar-dovezi: nu se emite ipoteză despre „de ce e curat").
- **Plan:** re-rulare la orice schimbare viitoare în useApp/jocuri; sonda `scripts/qa-console-probe.mjs` rămâne comanda de referință.

## Ce nu am putut verifica
1. ~~Momentul remedierii vechilor 19 erori/5 avertismente~~ — **rezolvat** (QA-01): reparate în cod la `3dddcc1`, 20 dec. 2026; baseline-ul V2 reprodus exact la `ef56a8c` (24 probleme = 19E/5W).
2. ~~Echivalența regulilor ESLint~~ — **rezolvat** (QA-01): config-ul și `eslint-config-next` neschimbate de la import (`93c8149`); diferența e strict din cod.
3. Fluxuri cu **cont autentificat** (Supabase e blocat din sandbox) și zona de părinți — rămân NEVERIFICAT LIVE, ca și până acum.
4. Comanda 5 rulează pe server dev din copia curată (nu pe build de producție servit public) — sandbox-ul nu atinge `vercel.app`.

## Fișiere vizate
- `REGISTRU-QA-TRIAGE.md` (acest registru, nou)
- `.claude/skills/qa-triage/SKILL.md` (skill instalat)
- `scripts/qa-console-probe.mjs` (sondă suplimentară nouă)
- `audit-ui/etapa-7-qa-triage/` (dovezi: ieșirile 1–6 + `smoke/mr-*.jpg`, în afara git-ului, convenție)
- `src/` **neatinse** — funcții + RO/RU păstrate integral (273 testuri ✓ trecute și pe copia curată).
