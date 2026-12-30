# P88 — Teste complete în browser (Playwright)

**Skill:** `playwright` (echivalent instalat: `write-web-e2e-test`).

## Ce rulează
- Script: `audit-ui/p88-browser-flux.cjs` (Playwright-core, Chromium din `@sparticuz/chromium`).
- Flux: `/calcul-rapid/1` (joc gratuit, nivel Ușor) → „Am înțeles” → răspuns → reîncărcare → jocul încă pornit.
- Selectoare după rol și nume (`getByRole('button', { name })`). Urme (screenshot) doar la eșec, în `audit-ui/p88-browser/urme/`.
- Rezultat: `audit-ui/p88-browser/rezultat.json` (trei verificări `true`, rulat de 3 ori cu succes; un prim rulaj a eșuat din cauza selectorului de răspuns, corectat la „orice buton numeric”).

## Limitări (raportate, nu ascunse)
- **WebKit și Firefox NU au fost rulate.** Sandbox-ul are doar Chromium (binarul de la `@sparticuz/chromium`). Descărcarea motoarelor Playwright nu este permisă (acces doar la GitHub/npm/PyPI). Criteriul „Rulează pe Chromium, WebKit și Firefox” **nu este îndeplinit**. Se poate rula în CI (P90), unde instalarea browserelor este posibilă.
- Fluxul nu acoperă: reluarea completă a unei runde (30 s), cursul cu indiciu și invitația de test. Acestea cer scenarii separate; **nu sunt automatizate încă**.
- Verificarea „răspuns înregistrat” este doar clic, fără verificarea efectului pe scor.
- Nu s-au păstrat date reale: jocul este local, fără cont.

## Stare
- ✅ Chromium: flux de bază trece.
- ❌ WebKit, Firefox: neexecutate (mediu).
- ⏳ Cursul cu indiciu, invitația de test, reluarea completă: de automatizat.
