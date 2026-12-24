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

## Discrepanțe documentate, neremediate

- **„Baloo 2"** este declarat în `font-family`, dar nu este încărcat. Aplicația cade pe Nunito.
- **„Fredoka"** apare în rapoarte vechi, dar nu există în codul actual.
- **`toy-primary`** este folosit în câteva locuri, dar nu are reguli CSS. Clasele reale sunt `toy-pri`, `toy-start`, `toy-sec`.
- **`--h-<hex>`** (sute de culori generate per-hex) este strat legacy și încă activ în componente.
- **`ParentGate.tsx`** conține culoarea scrisă direct `focus:border-[#9fe49f]` în clasa de focus a câmpului de răspuns.
- **Dark mode, butonul primar** (`toy-pri`): text `rgb(30,33,48)` pe gradient violet, contrast ≈ 2.7:1 (sub 3:1). În light, text alb pe violet: ≈ 4.3:1 (sub 4.5:1). Problemă în componenta reală, nerezolvată.
- **Roluri de spațiere** `stack`, `gutter`, `inset`, `section`: sunt documentate în `RAPORT-P13-spatii.md`, dar nu sunt variabile CSS.
- **Toast și ModalDialog în ecrane reale**: componentele sunt montate în ecrane care folosesc `anim-fade-up`. Nu am verificat vizual ecranele reale. În galerie, `anim-fade-up` pe container mutase elementele `position: fixed`; a fost scos din galerie.

## Verificări

- Suita completă: **54 de fișiere, 404 de teste**, toate verzi. Include testele P20: componente reale, RO/RU, teme, restaurare la părăsire, izolarea rutei, absența linkurilor în navigare, decizii documentate, containerul galeriei.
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
