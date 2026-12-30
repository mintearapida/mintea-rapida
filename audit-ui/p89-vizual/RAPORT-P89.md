# P89 — Regresii vizuale (Visual Testing)

**Skill:** `design-visual-regression-testing` (instalat).

## Ce s-a făcut
- Script: `audit-ui/p89-vizual.cjs` (Playwright-core, Chromium).
- 4 ecrane (`/`, `/calcul-rapid`, `/progres`, `/teste`) × 2 dimensiuni (mobil 390×844, desktop 1280×800) × 2 limbi (RO, RU) × 2 teme (luminoasă, întunecată) = **32 de capturi** de referință (`audit-ui/p89-vizual/referinta/`).
- Timp fixat (`page.clock.setFixedTime` la 19.12.2026 12:00 UTC), animații și tranziții oprite prin CSS, `reducedMotion: reduce`.
- Hash SHA-256 pentru fiecare captură (`hashuri.json`).

## Determinism (dovadă)
Am rulat setul de două ori: **26 din 32 capturi identice** bit cu bit; **6 diferă**:
`calcul-rapid-mobil-ru-dark`, `teste-mobil-ro-dark`, `teste-mobil-ru-dark`, `teste-desktop-ro-dark`, `teste-desktop-ru-light`, `teste-desktop-ru-dark`.

Cauză probabilă (neconfirmată): conținut care se schimbă între rulaje (stări de încărcare, elemente cu stare dinamică pe `/teste` și `/calcul-rapid`). Nu am identificat și mascat aceste zone. **Până atunci, aceste 6 capturi nu pot fi folosite ca referință de regresie.**

## Stocare
Capturile PNG (13 MB) **nu sunt versionate**: sunt în `.gitignore` și se refac cu `node audit-ui/p89-vizual.cjs referinta`. În Git rămân scriptul, `hashuri.json` (hash-uri SHA-256) și raportul. Al doilea rulaj a fost folosit doar pentru verificarea determinismului și nu este păstrat.

## Reguli respectate
- Nu s-a aprobat automat nicio diferență: `comparatie/` este doar un al doilea rulaj, nu o acceptare.
- Capturile de referință nu sunt aprobate de cineva: **aprobarea vizuală rămâne a proprietarului**.

## Ce NU s-a făcut
- Comparația cu o referință aprobată (nu există una).
- Mascarea zonelor dinamice (de făcut înainte de a folosi setul în CI).
- Verificarea vizuală umană a tuturor celor 32 de capturi (am verificat o captură: `calcul-rapid-mobil-ru-dark`, layout corect).
