# RAPORT P20 — Biblioteca vizuală (/sistem-vizual)

Data: 2026-12-19 · Branch: `arena/f714f306-mintea-rapida` · Bază: `main`

Etapa 1: audit al componentelor, tokenilor, tipografiei, spațiării, temelor și limbilor, plus propunere de structură. Etapa 2: galerie internă de documentare vizuală, cu exemple reale ale componentelor aprobate.

## Ce este

- Ruta **`/sistem-vizual`** este o pagină internă de documentare. Nu apare în navigarea aplicației, nu are linkuri din meniuri sau din copii, și are `robots: { index: false, follow: false }` (`src/app/sistem-vizual/layout.tsx`).
- Galeria afișează componentele **reale** ale aplicației: `ToyButton`, `ActivityCard`, `GameCard`, `StatusMessage` (5 tonuri), `Toast`, `ModalDialog`, `Glyph`, `Art`, `BrainMascot`, `Emoji`.
- Secțiuni: principii, tokeni de rol (`--rol-*`), tipografie, spațiere, butoane, carduri, mesaje de stare, toast, dialoguri, formulare, ilustrații, română și rusă, utilizări greșite (izolate), ghidul „Cum adaugi un ecran nou", decizii și discrepanțe.

## Comutatoare izolate

- `ThemeToggle` și `LangToggle` persistă preferințele (`mr_theme`, `mr_lang`). Galeria NU le folosește.
- Galeria are propriile comutatoare: tema aplică doar clasa `html.dark`, iar limba folosește `setLang(l, false)`.
- La părăsirea rutei se restaurează tema și limba inițiale. Preferințele salvate rămân neatinse.
- Singura modificare la cod existent: `setLang(l, persist = true)` în `src/lib/i18n.tsx`. Implicit, comportamentul rămâne identic.

## Discrepanțe documentate și starea lor (P20.1)

Remediate în P20.1 (aprobate de utilizator):

- **„Baloo 2\"** a fost scos din `font-family`. Fontul nu era încărcat; aplicația folosește Nunito, ca înainte. Fără schimbare vizuală.
- **„Fredoka\"** apare în `RAPORT-GHID-DESIGN.md` și `AUDIT-VISUAL-QA.md`, dar nu există în cod. Documentația este corectată. Fără schimbare vizuală.
- **`toy-primary`**: folosit în 5 locuri reale (`ParentGate`, `SinglePlayerGame`, `ParentCodeView`, `ParentReportView` ×2), fără reguli CSS. Înlocuit cu `toy-pri`. Exemplul greșit din galerie rămâne intenționat. Schimbare vizuală: aceste butoane primesc accentul violet.
- **Hex în focus**: `focus:border-[#9fe49f]` a fost scris în 4 locuri, nu într-unul (`ParentGate`, `ParentCodeView`, `ParentReportView` ×2). Înlocuit cu `--ok-bd`. Schimbare vizuală: culoarea de focus.
- **Contrast buton primar** (`.toy-pri`): înainte ≈ 4.3:1 în light (text alb) și ≈ 2.7:1 în dark (text întunecat). Acum textul este alb fix (`--on-pri`) și gradientul folosește tokenii `--toy-pri-a` / `--toy-pri-b` (`#5b3cd2` → `#6b44e0`), cu ≈ 6.95:1 și ≈ 5.95:1 față de alb. Tokenii `--pri-1` / `--pri-2` (navigare, cursor) nu s-au schimbat. Schimbare vizuală: butoanele `.toy-pri` în ambele teme. Testul `p20-contrast.test.ts` citește valorile din `globals.css`.
- **Toast și ModalDialog** sunt randate prin portal în `document.body`, deci nu mai depind de strămoși cu `anim-fade-up`. Verificat în teste, nu vizual în browser (vezi mai jos).

Rezolvate în a doua parte a P20.1:

- **`--h-<cod>`**: numele nu este valoarea culorii. Fiecare nume e definit de mai multe ori, cu valori diferite pe temă (de ex. `--h-3fa9cd` = `#3fa9cd` în light, `#2fbeee` în dark), deci înlocuirea cu hex-ul literal ar strica tema întunecată. Nu am redenumit cele ~1850 de referințe din 45 de fișiere (ar fi schimbare mare, fără efect vizual). Am corectat descrierea din galerie: stratul de compatibilitate, nu „culori generate per-hex". Referința fără definiție `var(--h-5b4be0, #5b4be0)` are fallback și funcționează.
- **Roluri de spațiere** `stack`, `gutter`, `inset`, `section`: în galerie sunt afișate ca nume de rol (text simplu), nu ca `<code>`, deci nu par variabile CSS. Documentația din `RAPORT-P13-spatii.md` rămâne sursa lor.

Rămâne opțional, cu acord separat: redenumirea `--h-<cod>` la nume semantice (~1850 referințe, 45 de fișiere).

## Verificare vizuală (P20.1)

Verificată în Chromium (Playwright, build de producție local), la 360 și 1280, light și dark, pe `/sistem-vizual`:

- Butonul `.toy-pri`: text alb, gradient `rgb(91,60,210)` → `rgb(107,68,224)`, contrast măsurat 6.95:1 și 5.95:1, identic în ambele teme.
- Toast: `position: fixed`, în `document.body`, centrat, la ~75–78 px de sus, și după animație complet opac.
- ModalDialog: `position: fixed`, în `document.body`, acoperă exact fereastra (360×740 și 1280×800).
- Consola: 0 erori în toate cele 4 combinații.
- Capturi: `audit-ui/p20-biblioteca-vizuala/p201-*.png` (necomise).

Neverificat: ecranele reale de joc (`ChallengeView`, `SinglePlayerGame`, `ParentGate` etc.) nu au fost parcurse end-to-end; verificarea este pe galerie, care montează aceleași componente.

ne sursa lor.

Rămâne opțional, cu acord separat: redenumirea `--h-<cod>` la nume semantice (~1850 referințe, 45 de fișiere).

## Verificare vizuală neefectuată

- Descărcarea Chromium pentru Playwright este blocată de rețeaua sandbox-ului. Verificarea vizuală a butoanelor, a focusului și a poziției Toast/ModalDialog pe ecranele reale nu s-a făcut în P20.1. Verificarea este doar prin teste și build.
- Verificarea de contrast a noilor culori este calculată din valorile hex, nu din pixelii randați.

## Verificări

- Suita completă (P20.1, după ultima modificare): **55 de fișiere, 407 teste**, toate verzi. ESLint 0 erori. TypeScript fără erori. Include testele P20: componente reale, RO/RU, teme, restaurare la părăsire, izolarea rutei, absența linkurilor în navigare, decizii documentate, containerul galeriei.
- Acoperirea traducerilor: lista de excepții pentru termeni tehnici în latină este explicită (cod / doc / unitate), verificată automat, cu test-gardă împotriva excepțiilor prea largi.
- TypeScript: fără erori. ESLint: 0 erori; 3 avertismente pre-existente (în `activityCard.test`, `courseMathEmpty.test`, `overlay.ts`).
- Build de producție: reușit. `/sistem-vizual` este statică.
- Capturi, 360px și 1280px × light/dark × RO/RU: `galerie-*` (8), `toast-*` (8), `dialog-*` (8), în `audit-ui/p20-biblioteca-vizuala/` (necomise).
- Toast și dialog: poziționare corectă, fără depășiri, focus în dialog, Escape închide și readuce focusul, Toast se închide singur.
- Comutatoarele galeriei nu modifică `mr_theme` și `mr_lang`.

## Limitări

- Verificare pe Chromium headless, nu pe dispozitive reale. Fără test cu cititor de ecran.
- Contrastul este calculat din stilurile computate, nu din eșantionarea pixelilor.
- Ecranele reale cu Toast/ModalDialog nu au fost verificate vizual.
