# RAPORT P18 — Tema întunecată (Color Systems)

Etapa „Identitate vizuală", skill Color Systems + Dark Mode Design (Owl-Listener/designer-skills).
Stare: **implementat și verificat local**. Fără push/PR/merge/deploy — se publică doar cu acord explicit.

---

## 1. Inspecția mecanismului temei (applyTheme + inițializare)

- **Aplicarea temei**: `src/app/layout.tsx` (linia ~45) conține un **script inline** care citește `localStorage.mr_theme` și aplică clasa `.dark` pe `<html>` **înainte de prima randare** — fără FOUC. Confirmat în browser: la `waitUntil: 'commit'`, `<html class="dark">` există deja, iar `body` are `background-color: rgb(18,19,42)` (#12132a) — ecranul de loading e întunecat, nu alb (captura `31-loading-360-dark-dupa.png`).
- **`applyTheme`** (în `ThemeToggle.tsx`): comută clasa `.dark` pe `<html>` și persistă `mr_theme` în `localStorage`. **Nu am modificat nimic** în mecanismul de inițializare — nu a apărut nicio problemă nouă demonstrată, conform deciziei aprobate.
- **Preferința se păstrează**: verificat cu reîncărcare reală — vezi punctul 5.
- **Observație (nu defect)**: tema nu urmează automat `prefers-color-scheme` — comutarea e doar manuală (butonul soare/lună). Așa era și înainte; nu am „reparat" nimic aici.
- **Capcană confirmată în cod**: varianta Tailwind `dark:` compilează la `@media (prefers-color-scheme: dark)`, NU la clasa `.dark` — de aceea nu există și nu am folosit nicăieri clase `dark:`; toată adaptarea se face prin tokeni CSS (`var(--…)`) cu valori în `html` și `html.dark`.

## 2. Inventarul defectelor (identificate înainte de implementare)

- **A1–A9** (ecrane interioare rămase deschise în dark): A1 gradient de pagină alb pe Poarta părintelui + Cod de vizualizare; A2 bandă albă + tile-uri albe + carduri albe în Raportul părintelui; A3 bandă albă și chenare strălucitoare în Progres; A4 zonă ilustrație `#deefff` deschisă în hubul Teste; A5 input alb în Poarta părintelui; A6 input alb în Cod de vizualizare; A7 **9 variabile `--h-*` folosite dar niciodată definite** (border/background cădeau pe `currentColor`/transparent/none); A8 bandă albă „Runda pare grea" în joc; A9 panou alb „Sunt părinte" în Login.
- **B1–B4**: benzi info deschise (progres invitat, bandă joc, login), inputuri albe în formularele părintelui, text roșu hardcodat, insigne/bară stele cu umbră albă.
- **C1–C3**: tile-uri pastel `.art`/`.game-art` deschise pe fundal închis (Dashboard/acasă/hub jocuri), banda `#deefff` din Teste, ilustrații cu colțuri opace deschise.
- **D1–D4**: familii de ilustrații (toy0–3 carduri/hub, toy16 plantă, cadou rezultat, categorii hub) cu fundal pastel propriu.
- **D5 (descoperit în timpul implementării)**: cardurile „Explorează" (`.category .c0/.c1/.c2` din `HomeView`) aveau gradienturi pastel + `color:#212145` **hardcodate** — complet deschise în dark (captura `25-home-exploreaza-1280-dark-inainte.png`).

**Neatinse conform aprobării**: `applyTheme`/inițializarea; stimulii vizuali din jocuri, piesele șah/dame și culorile de răspuns; imaginile originale (nu au fost regenerate); `translations.ts` (zero texte noi).

## 3. Arhitectura implementată + fișiere modificate

**Tokeni semantici** (blocuri noi „P18" la finalul fișierelor, cu light = valorile existente EXACTE și dark = paleta întunecată existentă — fără culori de brand noi):

- `src/app/globals.css` — blocul „════ P18 — tokeni semantici": `--page-gradient`, `--header-lip`, `--strip-70/80/85`, `--surface-tile`, `--surface-hubart`, `--surface-art`, `--control-bg`, `--control-border`, `--err-text`, `--star-bar`, `--badge-gold-bg` (definite în `html` și redefinite în `html.dark`) + **cele 9 `--h-*` cu valori EXPLICITE în ambele teme** (`--h-ffe28a`, `--h-f5c951`, `--h-9be3b2`, `--h-63c991`, `--h-eaf4ff`, `--h-fff3f4`, `--h-fff7ed`, `--h-b45309`, `--h-3b5bdb`), fără `inherit`/`currentColor`. Valorile light reproduc matematic randarea anterioară (probată cu `getComputedStyle`/hover real înainte de schimbare).
- `src/app/dashboard.css` — tokeni proprii în blocurile `html`/`html.dark`: `--tile-art-mint/-2/-3/-4` (țilele „Jocuri gratuite"), `--cat-ink`, `--cat-arrow-bg`, `--cat0/1/2-paint/wash/line/arrow` (cardurile Explorează); regulile `.art`, `.game-art` (+strong-uri, nth-child 2/3/4), `.category`, `.category.c0/.c1/.c2`, `.category b` rescrise pe `var(--…)` — în light, tokenii reproduc EXACT culorile hardcodate de dinainte.
- `src/screens/ParentCodeView.tsx` — gradient `bg-[image:var(--page-gradient)]` (vezi „capcana Tailwind" mai jos), bandă `--strip-80`, input pe `--control-bg`/`--control-border`, eroare `--err-text`.
- `src/components/ParentGate.tsx` — input pe tokeni de control, eroare `--err-text`.
- `src/screens/ParentReportView.tsx` — gradient `bg-[image:…]` ×2, `--header-lip`, 4 carduri `--surface-tile`, inputuri parolă/ștergere pe tokeni de control, mesaj de eroare `--err-text`.
- `src/components/ChildReportBody.tsx` — `--surface-tile` ×3, bandă+footer `--strip-80`, tonul „Puncte tari" fără umbră deschisă, insigna Record → `--badge-gold-bg`.
- `src/components/ProgressView.tsx` — bandă `--strip-70`, „Stele pe zile" fără umbră, bare → `--star-bar`, insigna „Nou" → `--badge-gold-bg`.
- `src/screens/TestsHubView.tsx` — zona ilustrației → `--surface-hubart`.
- `src/components/SinglePlayerGame.tsx` — banda „Runda pare grea" → `--strip-85`.
- `src/screens/LoginView.tsx` — panoul „Sunt părinte" → `--strip-85`.

**Capcană prinsă și corectată în timpul verificării**: `bg-[var(--page-gradient)]` compilează în Tailwind v4 la `background-color: var(…)` — invalid pentru un gradient → fundal transparent în AMBELE teme (prins de pixel-diff-ul light: 13–66% pixeli schimbați). Corectat cu `bg-[image:var(--page-gradient)]` (3 locuri) și re-verificat.

## 4. Capturi comparative (sus = înainte, jos = după, pe fundal dark)

În `audit-ui/p18-tema-intunecata/comparatii/`:
- `comp-1-raport-parinte-1280-dark.png` — raportul părintelui: fundal întunecat, bandă lizibilă, tile-uri întunecate, chenare aurii/mentă în locul celor albe (A2, B2–B4).
- `comp-2-poarta-360-dark.png` — poarta: fundal întunecat, input întunecat cu chenar și focus vizibil (A1, A5).
- `comp-3-cod-vizualizare-1280-dark.png` — titlu alb lizibil, input întunecat, placeholder vizibil (A1, A6).
- `comp-4-progres-1280-dark.png` — bandă lizibilă, chenare aurii/mentă, insigne „Nou" aurii (A3, B1, B4).
- `comp-5-hub-teste-1280-dark.png` — zona ilustrației întunecată (A4, C2).
- `comp-6-exploreaza-1280-dark.png` — carduri Explorează și țile „Jocuri gratuite" întunecate tematice, text deschis lizibil (C1, D5).

Capturi individuale `-dark-dupa` (35+): toate rutele la 360 și 1280 în `audit-ui/p18-tema-intunecata/`.

## 5. Dovezi funcționale: reîncărcare, stări, RO/RU

- **Reîncărcare cu dark salvat**: context cu `mr_theme='dark'` → `reload()` real → `document.documentElement.classList.contains('dark') === true` și `localStorage.getItem('mr_theme') === 'dark'`. Toate cele 35+ capturi dark au fost făcute pe context proaspăt cu tema din `localStorage` — dovadă repetată că mecanismul funcționează la fiecare încărcare.
- **Stări** (verificate în browser, dark): normal; **hover** pe butonul principal (`filter: brightness(1.015)` se aplică — măsurat); **focus** pe inputuri (inel `--focus-ring` #8b7cf0, 4.74:1 — capturi la poartă/cod); **disabled** (buton „Deschide" inactiv — capturi poartă); **loading** (`31-loading-360-dark-dupa.png` — fără FOUC); **inactiv/ilizibil** — niciun text invizibil: textul secundar `--ink-2` #b3aecb are 7.48:1 pe card, benzile `--strip-*` au text `--type` 11.5–14.5:1.
- **Benzile condiționate, declanșate real**: banda „Runda pare grea" (A8) a fost declanșată într-un joc real (5 greșeli consecutive pe nivel Mediu) — `bg: rgba(255,255,255,0.08)`, text `rgb(236,234,244)`, complet lizibilă (`26-banda-runda-grea-360-dark-dupa.png`); panoul „Sunt părinte" (A9) — `rgba(255,255,255,0.08)` + text `#eceaf4` (`27-login-panou-parinti-360-dark-dupa.png`).
- **RO/RU păstrat**: capturi RU dark la 360 și 1280 — acasă („Главная"), poartă („Проверка для родителей", „Отмена"), progres; `translations.ts` neatins, testul de coverage traduceri verde.

## 6. Contrast (WCAG AA) pe combinațiile modificate

Calculate din valorile efective din cod (dark): text principal `--type` pe pagină/card/tile **13.6–16.8:1**; text secundar `--ink-2` pe card **7.48:1**; text pe benzile `--strip-70/80/85` **11.5–14.5:1**; input `--type` pe `--control-bg` **13.61:1**; erori `--err-text` #ffb0b8 pe card/pagină **9.24–10.55:1**; bandă flame #ffb37a pe #40240f **8.11:1**; carduri Explorează --cat-ink pe cele 3 paint-uri **11.98–12.83:1**; insigne „Nou" #ffe8a3 pe #38300f **10.84:1**; **UI non-text (min 3:1)**: inel focus 4.74–5.41:1, săgeți categorii 7.04–7.58:1, bară stele 11.27:1. **Toate textele modificate depășesc 4.5:1.**

Singurul element sub 3:1: chenarul inputurilor `--bd-lip` #3b4058 pe card = **1.57:1** — dar este **tokenul dark preexistent** al aplicației (folosit de toate inputurile de dinainte de P18), nu o combinație introdusă în această etapă; schimbarea lui ar fi modificat UI existent neaprobat. Compensat de inelul de focus (4.74:1) și de textul introdus (13.61:1). Notat ca observație, nu modificat.

## 7. Verificări obligatorii — rezultate

- **Pixel-diff light (criteriu de blocare)**: **ZERO diferențe neintenționate** pe build-ul final. Identic la nivel de pixel (0 px diferiți) pe: acasă 360+1280, hub jocuri 360+1280, hub teste 360+1280, progres 360+1280, raport părinte 360+1280, cod de vizualizare 1280 (plus restul setului verificat în runda anterioară: cont, termeni, confidențialitate, provocări, pick joc — identice). Singura difuză rămasă: poarta /parinte, ~509–523 px într-un bbox mic — **dovedită prin crop mărit a fi ecuația aleatoare** („12+63" vs „63+35"…) plus cursorul de text. Nicio modificare vizuală în tema luminoasă.
- **Ilustrații pe fundal întunecat — decizia V1, documentată**: am comparat A/B **per familie** (capturi `AB1`–`AB4`): Explorează (toy0/1/2), Teste (toy1 mare), Progres (planta toy16), hub Jocuri (toy-uri categorii) — fără filtru vs `brightness(.92) saturate(.95)`. În toate 4, filtrul **nu este vizibil mai bun** (diferență insesizabilă, cu ușoară pierdere de vivacitate) → **nu am aplicat niciun filtru**; culorile, detaliile și expresivitatea desenelor sunt intacte. Integrarea o fac țilele întunecate tematice din spatele ilustrațiilor (CSS, `--tile-art-*`, `--surface-art`) — fără filtre globale, fără fundaluri puse peste imagini, fără halouri/contururi artificiale. Ilustrațiile transparente (`/games/*.webp`, misiuni, insigne, nivele) stau direct pe carduri întunecate cu margini curate.
- **Teste automate**: `src/screens/__tests__/p18-tema-intunecata.test.tsx` (8 teste noi de regresie: toți tokenii definiți în ambele teme, cele 9 `--h-*` cu exact 2 definiții fără inherit/currentColor, valorile light de referință neschimbate, `.art`/`.game-art`/`.category`/`.c0-2` pe tokeni, ParentGate fără `bg-white`/`dark:`). **Suita completă: 51 fișiere, 359 teste, toate verzi.**
- **TypeScript**: `npx tsc --noEmit` — 0 erori. **ESLint**: 0 erori (3 warning-uri preexistente, P17). **Build de producție**: `npm run build` — OK.

## 8. Diferențe vizuale rămase, limite și observații (explicate onest)

1. **Pătrate deschise în jurul unor ilustrații `toy`** (gamepad/clipboard/carte în Explorează, TestsHub, planta din Progres, categoriile din hubul Jocuri): fundalul pastel este **copt în imaginile originale** (colțuri opace). Nu au fost regenerate (interzis în această etapă) și nu s-au pus fundaluri întunecate peste ele (interzis). Compararea A/B a arătat că un filtru brightness/saturate nu aduce o îmbunătățire vizibilă, deci ilustrațiile rămân intacte — citesc ca „icon tiles" intenționate, cu margini curate, fără halouri. Dacă se dorește eliminarea completă a acestor pătrate, e nevoie de o etapă separată de regenerare a imaginilor.
2. **Neverificabile local (cer cont autentificat)**: /sah, /dame, /clasament, testele de citire cu cont și formularele de setări din cont (Parolă/Ștergere cont din ParentReportView, chipul din ReadingTest) fac redirect la login ca vizitator — tokenii folosiți acolo sunt aceiași verificați pe ecranele echivalente (inputuri de control, `--err-text`, `--surface-tile`), dar ecranele în sine nu au putut fi capturate. Recomand o verificare rapidă pe producție după publicare, cu un cont real.
3. **`--h-253358` și `--h-5b6a91`** (texte secundare pe benzile din raport) sunt tot variabile `--h-*` **nedefinite**, dar nu făceau parte din cele 9 aprobate; comportamentul lor actual (moștenire) e corect și lizibil în ambele teme (probat în capturi) și pixel-diff-ul light e zero — le-am lăsat neatinse; candidați pentru o curățare ulterioară, cu probe de context.
4. **Chenarul inputurilor în dark** (`--bd-lip`, 1.57:1) — preexistent, nemodificat, documentat la punctul 6.
5. Difuza de pe poarta /parinte în pixel-diff = ecuația aleatoare + cursorul (dovedită prin crop); animația fade-up și conținutul aleator al jocurilor produc difuze minore neluate în calcul.
6. Tema nu urmărește automat setarea sistemului (`prefers-color-scheme`) — comportament preexistent, păstrat.

**Concluzie**: toate criteriile de acceptare sunt îndeplinite — dark coerent pe ecranele interioare, fără suprafețe albe nedorite, fără texte invizibile în nicio stare, ilustrații cu margini curate, tema luminoasă identică la nivel de pixel, preferința persistă, RO/RU intact, teste/TS/ESLint/build verzi.

---

## 9. Corecția finală (acceptată ca obligatorie): contrastul chenarelor inputurilor

**Problema**: chenarele inputurilor în dark aveau contrast 1,33–1,79:1 față de suprafețele adiacente — sub pragul WCAG 2.2, criteriul 1.4.11 (3:1 pentru identificarea vizuală a unui control). Inelul de focus nu compensează starea normală.

### 9.1 Inventarul exact al controalelor afectate (măsurat în browser, dark)

| Control | Chenar normal (măsurat) | Contrast față de suprafața adiacentă |
|---|---|---|
| LoginView — „Nume utilizator" + „Parolă" | `#393956` (`--h-bfe2f5` suprascris cu `--edge` în context) | 1,33:1 față de fundalul inputului `#242736` |
| ParentGate — inputul porții | `#3b4058` (`--control-border` → `--bd-lip`) | 1,24:1 față de containerul `#2e3247`, 1,45:1 față de `#242736` |
| ParentCodeView — inputul de cod | `#3b4058` | 1,57:1 față de card |
| GamesHubView — căutare; ChallengeView — textarea; LeaderboardView — select | `border-[var(--h-bfe2f5)]` (ecrane cu cont/provocare) | același mecanism, sub 3:1 |
| ParentReportView — „Cod de asociere" (clasa generică `.input`) | **fără nicio regulă de chenar** (randare UA implicită) | — |

**De ce token separat (punctul 5 din cerință)**: `--bd-lip` este folosit de 13 reguli `box-shadow` („lip"-ul 3D al butoanelor/cardurilor), iar `--h-bfe2f5` apare în ~90 de locuri — carduri, benzi și **stimuli vizuali din jocuri** (`.timebar-track`, țilele din `quizGenerators`, modurile de joc). Schimbarea lor globale ar fi produs regresii exact în zonele interzise. Am creat tokenul semantic separat `--input-border`.

### 9.2 Modificări (5 fișiere)

- `src/app/globals.css` — în blocul P18 light: `--input-border: var(--h-bfe2f5)` și `--input-border-scoped: #e8e9f4` (light = randarea actuală, neschimbată prin construcție); în blocul `html.dark`: `--control-border: #8a92b4` (fost `var(--bd-lip)`), `--input-border: #8a92b4`, `--input-border-scoped: #8a92b4`; plus regula `html.dark .input { border: 2px solid var(--input-border); background: var(--control-bg); color: var(--type); }` — **doar sub `html.dark`**, deci light-ul rămâne cu randarea UA, pixel-identică.
- `src/app/dashboard.css` — în cele două reguli care suprascriu `--h-bfe2f5: var(--edge)` (`main:not(.landing)… > .anim-fade-up` și `.challenge-panel`) am adăugat `--input-border: var(--input-border-scoped)` — astfel în light chenarul rămâne exact `--edge` (#e8e9f4, randarea de dinainte), iar în dark primește valoarea nouă.
- `src/screens/LoginView.tsx` (×2), `src/screens/GamesHubView.tsx`, `src/components/ChallengeView.tsx`, `src/components/LeaderboardView.tsx` — chenarul normal al controalelor: `border-[var(--h-bfe2f5)]` → `border-[var(--input-border)]`. **Nicio altă utilizare a `--h-bfe2f5` sau `--bd-lip` nu a fost atinsă.**

### 9.3 Valori de contrast măsurate după corecție (stare normală, dark, în browser)

| Control / suprafață adiacentă | Înainte | După |
|---|---|---|
| Login — chenar vs fundal input `#242736` | 1,33:1 | **4,83:1** |
| Login — chenar vs card `#1e2130` | 1,44:1 | **5,21:1** |
| Poartă — chenar vs container `#2e3247` | 1,14:1 | **4,12:1** |
| Poartă — chenar vs pagină `#12132a` | 1,64:1 | **5,95:1** |
| Cod de vizualizare — chenar vs card | 1,57:1 | **5,21:1** |

Toate ≥ 3:1, cu marjă (ținta a fost ≥3:1 pe suprafața cea mai deschisă adiacentă). Stări distincte, verificate vizual (capturi `32`–`41`): **normal** = chenar slate `#8a92b4`; **focus** = violet `#6942e7` + inel (login) / verde `#9fe49f` (poartă, cod) — neschimbate; **error** = fundal roz `#3a1c26` + chenar violet + mesaj `role="alert"` (login), mesaj dedicat (poartă) — neschimbate; **hover** = inputurile nu au avut niciodată stare proprie de hover (nimic regresat); **disabled** = butoanele (neatinse). RO/RU păstrat (zero texte schimbate).

### 9.4 Verificări

- **Light pixel-identic față de baseline**: `07-cont-formular` 360+1280 = IDENTIC; `07b-cont-focus` 360+1280 = IDENTIC; `09-raport-parinte` 360+1280 = IDENTIC; `20-cod-vizualizare` 1280 = IDENTIC; `01-home`, `03-hub-jocuri`, `04-hub-teste` 360+1280 = IDENTIC; `08-poarta` = aceeași difuză de ~500 px în bbox-ul ecuației aleatoare (dovedită anterior prin crop), neschimbată de corecție.
- **Vizual dark 360+1280**: login (normal/focus/error), poartă (normal/focus/error), cod (normal/focus) — capturi `32`–`41` în `audit-ui/p18-tema-intunecata/`.
- **Teste**: 7 teste noi de regresie (contrast calculat în test ≥3:1 pe toate cele 5 suprafețe, tokeni în ambele teme, gărzi că `--h-bfe2f5`/`--bd-lip`/`.timebar-track` sunt neatinse, regula `.input` doar sub `html.dark`) — **suita completă: 366 teste, 51 fișiere, toate verzi**; `tsc --noEmit` = 0; ESLint = 0 erori (3 warning-uri preexistente); `npm run build` = OK.
- **Neverificabile vizual local (cer cont/provocare)**: căutarea din hubul Jocuri, textarea-ul din ecranul de provocare, selectul din Clasament și inputul `.input` din setările raportului — clasele folosesc exact același token verificat pe celelalte controale, iar light-ul lor este neschimbat prin construcție (substituția per-element a `var(--…)` și absența oricărei reguli light noi); recomand verificare pe producție cu un cont real.
