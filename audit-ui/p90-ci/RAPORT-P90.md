# P90 — Verificări automate la integrare (CI Engineering)

**Skill:** `design-ci-pipeline` (instalat).

## Fișier modificat
`.github/workflows/deploy.yml` (workflow „CI”, rulează pe `push` la `main` și pe `pull_request`):
1. `npm ci` (instalare reproductibilă, din `package-lock.json`)
2. **`npm run lint`** (NOU; înainte lipsea)
3. `npm run typecheck`
4. `npx vitest run`
5. `npm run build` (cu variabilele Supabase din `vars`)

Nu s-au adăugat dezactivări (`continue-on-error`, `--no-verify`, excluderi globale de lint).

## Stare înainte de rulare (măsurată local)
- `npm run lint`: **0 erori, 3 avertismente** (`overlay.ts`, `react-hooks/exhaustive-deps`). Avertismentele nu opresc pipeline-ul; nu le-am ascuns. Rămân de rezolvat.
- `npm run typecheck`: fără erori.
- `npx vitest run`: toate testele trec (ultimul rulaj complet: 82 de fișiere, 566 de teste; P85–P87 au adăugat teste noi).

## Simulare de verificare eșuată
Fără o ramură separată (nu am voie să creez alte ramuri), am simulat local cele două cazuri:
| Simulare | Comandă | Cod de ieșire | Efect în CI |
|---|---|---|---|
| test care eșuează | `npx vitest run <test cu expect(1).toBe(2)>` | **1** | pasul eșuează, job-ul se oprește |
| eroare de tip | `tsc --noEmit` cu `const x: number = "text"` | **2** | pasul eșuează |
Fișierele-sondă au fost șterse imediat după rulare.

## Criteriul „Integrarea cere rezultate valide”
- ✅ Orice pas care eșuează oprește job-ul (comportament implicit GitHub Actions; fără `continue-on-error`).
- ⚠️ Nu am verificat un PR real pe GitHub (nu se poate crea o ramură de test). Verificarea reală se face la primul PR.

## Ce NU s-a făcut
- Nu s-a adăugat Playwright în CI (P88 nu rulează WebKit/Firefox; instalarea lor în CI este un pas separat, de aprobat).
- Nu s-a adăugat vizual (P89 nu are referință aprobată).
- Nu s-a rezolvat cele 3 avertismente de lint.
