# AUDIT UI — Mintea Rapidă (flux HomeView → ResultView)

**Dată:** 2026-12-19 · **Branch:** `arena/8806fa9a-mintea-rapida` (= `fb48d8b`, curat) · **Etapă:** Audit și strategie
**Concluzie scurtă:** interfața NU a fost modificată și NU s-a publicat nimic. Galeria are 12 capturi (390 + 1440 px, același profil de test), cu 9 diferențe de stil față de pagina de start — 8 confirmate, 1 parțial verificată. Vercel = main = `fb48d8b` confirmat.

---

## 1. Starea verificată (Vercel ↔ main ↔ RAPORT-GHID-V2.md)

| Verificare | Rezultat | Dovezi |
|---|---|---|
| Vercel produce = `main` | ✅ confirmat | Deployment `dpl_Egq2TUQofyu3JGdy8UQncQZutDXz`: `READY`, `readySubstate: PROMOTED`, `aliasAssigned: true` → `mintea-rapida.vercel.app`, `gitSource.sha = fb48d8b1e761f21ea17575e0ba78600fffaebfaf` = vârful `origin/main` = HEAD local |
| Conținut live = buildul local | ✅ confirmat | `fetch_page` pe https://mintea-rapida.vercel.app: titlu „Mintea Rapidă – jocuri educative pentru copii" (brand unic), „Jocuri gratuite" înainte de „Explorează", link `#free-games`, `og:image = /orbit.jpg`. Buildul local (`next build` din `fb48d8b`) e identic ca sursă cu cel de pe Vercel |
| Ghid V2.0 — 24 indicii „Adunarea și scăderea" | ✅ | `grep -c "hint:" src/lib/courseMathContent.ts` = 24 |
| Ghid V2.0 — `useDayKey.ts` | ✅ | `src/screens/useDayKey.ts` există |
| Ghid V2.0 — `rezultat()` / `Rezultat` | ✅ | `src/lib/courseMath.ts:27-29` |
| Ghid V2.0 — ✓/✗ în LightningQuiz | ✅ | `Glyph name="check"` / `Glyph name="multiply"` (`LightningQuiz.tsx`) |
| Ghid V2.0 — artă pătrată, fără decupare | ✅ | `.art`: `aspect-ratio: 1` + `background-size: contain` (`dashboard.css:95-102`) |
| Ghid V2.0 — `#free-games` focalizabil | ✅ | `<h2 id="free-games" tabIndex={-1}>` (`HomeView.tsx:263`) |
| Funcții existente intacte | ✅ | `npx vitest run` → 16/16 fișiere (165 teste) verzi; nicio linie de cod modificată în acest audit |

## 2. Metodă și profil de test

- **Browser:** Chromium 158 headless (kit Sparticuz + biblioteci AL2023), condus de `playwright-core` 1.66 — `scripts/audit-shots.mjs`, `scripts/audit-result.mjs`.
- **Profil de test (identic pentru TOATE capturile):** un singur browser, un context per lățime; `locale: ro-RO`, temă luminoasă implicită, cont **oaspete** (fără autentificare), `deviceScaleFactor: 1`.
- **Viewports:** 390×844 (mobil) și 1440×900 (desktop).
- **Țintă:** server local `next start` peste buildul de producție din `fb48d8b`. *Capturile NU sunt făcute pe domeniul public* (egresul din sandbox este blocat spre `mintea-rapida.vercel.app`); echivalența cu producția este stabilită în §1 (același sha, același build, conținut live verificat separat).
- **Flux parcurs:** `/` (HomeView) → `/calcul-rapid` (PickView) → `/calcul-rapid/2` (PlayView — jocul „Calcul rapid", nivel Mediu) → rundă completă de 30 s → ResultView. LoadingView = shell-ul de boot (context fără JS).
- **RO/RU:** capturile sunt în RO (limba implicită a profilului); suportul RU nu a fost atins și rămâne funcțional (nicio modificare de cod).

## 3. Galeria de capturi — `audit-ui/capturi/`

| Ecran | 390 px | 1440 px | Ce se vede |
|---|---|---|---|
| **HomeView** (reper de stil) | `home-390.png` | `home-1440.png` | hero violet, buton galben de start, carduri albe cu contur bleu, secțiuni „Jocuri gratuite" / „Explorează" |
| **PickView** | `pick-390.png` | `pick-1440.png` | banner roz (accentul jocului), 4 carduri de nivel colorate, stele, „Record: 0" |
| **PlayView** | `play-390.png` | `play-1440.png` | bară de timp curcubeu, card de întrebare, grilă 2×2 de variante albe |
| **PlayView — feedback** | `feedback-390.png` | `feedback-1440.png` | varianta greșită **roșu plin**, cea corectă **verde plin**, fără glife |
| **ResultView** | `result-390.png` | `result-1440.png` | card de scor (trofeu, stele, scor roșu, pastilă galbenă „Record nou!"), insignă verde, „Din nou" violet |
| **LoadingView** | `loading-390.png` | `loading-1440.png` | wordmark „Mintea Rapidă" mov, centrat, pe fundal deschis |

## 4. Diferențe de stil față de pagina de start — CONFIRMATE (capturi + cod)

### D1 — Butonul „Din nou" e violet, deși e o acțiune de pornire a rundei
- **Ecran:** ResultView (390 + 1440)
- **Selector:** `button.toy-btn.toy-pri` (`ResultView.tsx:205-218`); `.toy-pri` = gradient `--pri-1 → --pri-2` violet (`globals.css:267-273`)
- **Impact:** pagina de start învață utilizatorul „galben = pornește runda" — regula e chiar documentată în cod: `/* Galbenul este rezervat unei singure acțiuni: pornirea rundei. */` → `.landing .launch` (`dashboard.css:274-276`). Pe ecranul de rezultat, exact butonul care reia runda ocolește galbenul; apar două limbaje de CTA primar (galben pe home, violet în joc).
- **Soluție propusă:** pentru acțiunile de pornire a rundei se reutilizează gradientul galben al lui `.landing .launch` (ideal: token comun `--start-1/--start-2/--start-lip`); violetul rămâne pentru navigație („Alt nivel", „Acasă", intrare în cont).

### D2 — Pastila „Record nou!" folosește galbenul rezervat startului
- **Ecran:** ResultView (390 + 1440)
- **Selector:** `span.bg-[var(--h-ffe470)]` (`ResultView.tsx:67-68`)
- **Impact:** diluează semnalul „galben = start" (regula pasului 3 din ghidul V2.0); un badge nu e o acțiune.
- **Soluție propusă:** chip neutru în limbajul deja existent pe același ecran (`bg-[var(--h-f2f9ff)] border-[var(--h-cfe8f8)]` — `ResultView.tsx:88`) sau alb cu stea aurie; galbenul rămâne exclusiv pe butoanele de start.

### D3 — Feedbackul din fluxul de joc semnalează doar prin culoare (fără ✓/✗)
- **Ecran:** PlayView — moment de feedback (390 + 1440)
- **Selector:** `button.opt-btn.is-ok` / `button.opt-btn.is-bad` (`globals.css:386-398` — umpleri **solide** verde/roșu, fără glife) vs `LightningQuiz.tsx:239-262` (`Glyph name="check"` / `Glyph name="multiply"` + nuanțe pale `--h-d8fae6` / `--h-f7a3a3`)
- **Impact:** exact raționamentul accesibilității din pasul 3 al ghidului („nu semnaliza doar prin culoare") e aplicat în LightningQuiz (Provocarea zilei), dar NU în quizul jocurilor (`ChoiceView`); plus două limbaje de feedback în aceeași aplicație.
- **Soluție propusă:** adăugați `<Glyph name="check"/>` / `<Glyph name="multiply"/>` și în `ChoiceView` (`gameModes/shared.tsx:77-90`); armonizați nuanțele cu cele pale din LightningQuiz.

### D4 — Geometrie diferită pentru butoanele de răspuns
- **Ecran:** PlayView vs Provocarea zilei (comparație de cod)
- **Selector:** `.opt-btn` — contur 3px, radius 18px, umbră `0 5px 0` (`globals.css:361-375`) vs variantele LightningQuiz — `border-2 rounded-2xl shadow-[0_4px_0_…]` (`LightningQuiz.tsx:239-246`)
- **Impact:** aceeași acțiune („alege răspunsul") are alt „simț tactil" în jocuri față de provocarea zilei.
- **Soluție propusă:** un singur stil de variantă (ex. `.opt-btn` folosit și în LightningQuiz) sau alinierea explicită a parametrilor (contur, rază, umbră).

### D5 — Patru lățimi de conținut pentru ecrane vecine
- **Ecran:** toate (vizibil la 1440)
- **Selector:** `.landing .wrap` = `min(1140px, 92%)` (`dashboard.css:71`) → `main` non-home = `max-w-[600px] lg:max-w-[1080px]` (`App.tsx:82`) → `GameView .max-w-[780px]` (`GameView.tsx:19`) → `ResultView .max-w-[640px]` (`ResultView.tsx:24`)
- **Impact:** salturi laterale între ecrane (muchia stângă se mișcă vizibil în galerie: 150px → 212px → 330px → 400px la 1440); ecranul de rezultat pare „îngustat" față de jocul din care vine.
- **Soluție propusă:** o singură scară pentru fluxul de joc (ex. 780px pentru pick + joc + rezultat), cu 1140px păstrat pentru hub-uri; sau centrarea tuturor pe aceeași coloană.

### D6 — Spațiu mort sub conținut la Pick/Play (mai ales desktop)
- **Ecran:** pick-1440, play-390, play-1440
- **Selector:** `main` (`App.tsx:82` — fără centraj vertical) + cardul de întrebare cu `min-h-[240px]`/`min-h-[146px]` (`gameModes/shared.tsx:64-68`)
- **Impact:** la desktop conținutul se oprește la ~45% din înălțime; pagina de start, compozițional plină, face ca ecranele de joc să pară goale/neechilibrate.
- **Soluție propusă:** centraj vertical al zonei de joc (ex. wrapper `min-h-[70vh] flex items-center`) sau scalarea cardurilor pe desktop.

### D7 — Scorul final e roșu (culoarea greșelii)
- **Ecran:** ResultView (390 + 1440)
- **Selector:** `h2.text-6xl.text-[var(--h-e23b48)]` (`ResultView.tsx:61`)
- **Impact:** elementul celebrativ folosește paleta de eroare (familia roșie `--h-e23b48`/`--h-d96a6a` = „greșit" în feedback).
- **Soluție propusă:** bleumarin (`--h-253358`), auriu sau accentul jocului pentru scor; roșul rămâne exclusiv pe erori.

### D8 — Wordmarkul de boot e monocrom, față de lockupul din header
- **Ecran:** LoadingView (390 + 1440)
- **Selector:** `.loading-brand` (`dashboard.css:31-36`, `color: var(--violet)`) vs brandul din topbar („Mintea" bleumarin + „Rapidă" violet, subliniat)
- **Impact:** mică nepotrivire de identitate între ecranul de încărcare și aplicație (impact redus).
- **Soluție propusă:** reutilizați lockupul cu două culori în LoadingView.

## 5. Diferență parțial verificată

### D9 — Bara de timp „curcubeu" vs bara LightningQuiz
- **Ecran:** PlayView (390 + 1440) + comparație de cod
- **Selector:** `SinglePlayerGame.tsx:376-378` (`linear-gradient(90deg, --h-26cc6b, --h-ffd43b, --h-e23b48)` + variante roșie/albastru-violet) vs bara LightningQuiz (`bg-[var(--h-eaf4fd)]` + `clip-path`, `LightningQuiz.tsx`)
- **Impact:** două idiome de progres/timp în aceeași aplicație.
- **Stare:** capturile confirmă varianta curcubeu din joc; varianta LightningQuiz este verificată **doar din cod** (fluxul LightningQuiz nu a fost fotografiat — în afara fluxului cerut).
- **Soluție propusă:** un singur component de bară de timp/progres.

## 6. Observații de flux (confirmate)

- **LoadingView apare doar la boot.** Diagrama de flux din documentație (HomeView → PickView → LoadingView → PlayView) include un ecran de așteptare între nivel și joc; în implementare `startGame()` trece direct `pick → game` (`useApp.tsx:458-466`). Captura `loading-{390,1440}.png` documentează starea reală (shell-ul de boot).

## 7. Alegeri responsive confirmate (intenționate, fără acțiune)

- Sfatul de tastatură din PickView (`hidden sm:block`, „Sfat pe calculator: tastele 1–6…") este ascuns corect pe mobil — textul se adresează explicit desktopului (`pick-390.png` fără / `pick-1440.png` cu).
- Indexurile 1–6 pe variantele de răspuns (`hidden sm:inline-flex`, `gameModes/shared.tsx:88`) apar doar la ≥640px, corelat cu tastele rapide.

## 8. Fișiere vizate de soluțiile propuse (nemodificate acum)

| Fișier | Vizează |
|---|---|
| `src/App.tsx` (linia 82 — containerul `main`) | D5, D6 |
| `src/screens/ResultView.tsx` (205-218 „Din nou"; 67 pastila; 61 scorul; 24 container) | D1, D2, D5, D7 |
| `src/app/globals.css` (`.toy-pri` 267; `.opt-btn` 361-398) | D1, D3, D4 |
| `src/components/gameModes/shared.tsx` (`ChoiceView`, 64-90) | D3, D4, D6 |
| `src/components/LightningQuiz.tsx` (reper glife/geometrie, 239-262) | D3, D4 |
| `src/components/SinglePlayerGame.tsx` (bara de timp, 376-378) | D9 |
| `src/screens/GameView.tsx` (19) | D5 |
| `src/app/dashboard.css` (`.landing .launch` 274; `.loading-brand` 31) | D1, D8 |
| `src/screens/PickView.tsx` (wrapper + niveluri) | D6 |

## 9. Ce NU am putut verifica (limitări)

- **Capturi directe pe `mintea-rapida.vercel.app`** — egresul din sandbox e blocat spre domeniu; echivalența e stabilită indirect (§1): deployment din același `fb48d8b`, build local din același arbore, conținut live confirmat prin `fetch_page`.
- **Tema întunecată, varianta RU, hover/focus, utilizator autentificat** — profilul de test e fix (RO, luminos, oaspete); aceste stări nu au fost fotografiate.
- **Stele umplute, „Fără greșeală!", badge-uri multiple, stări de record** — capturile arată primul rezultat (stele goale).
- **Ecranul LightningQuiz (Provocarea zilei) și ecranul de final CourseMath** (pastilele direct/asistat din pasul 6) — în afara fluxului cerut (HomeView → ResultView); verificate doar din cod.
- **Măsurători de contrast/Lighthouse** — nu există instrument de audit de performanță/accesibilitate în sandbox; constatarea D3 stă pe dovezi vizuale + de cod, nu pe un scor automat.
- **Skill „UI Audit"** — nu există o definiție a skill-ului în workspace; am aplicat metodologia standard de audit UI (flux ecran cu ecran, reper = pagina de start, selector + impact + soluție, confirmat vs neverificat).

## 10. Propunere de pași următori (doar cu acord explicit)

1. **Rundă de stil (o singură PR):** D1 + D2 + D7 (limbajul galben + scorul) — cele mai ieftine, cele mai vizibile.
2. **Feedback accesibil:** D3 + D4 (glife și geometrie comune pentru răspunsuri).
3. **Layout:** D5 + D6 (scală de container + centraj vertical).
4. **Polish:** D8, D9.
5. Re-auditează cu aceleași capturi (`scripts/audit-shots.mjs` + `scripts/audit-result.mjs`) pentru comparație înainte/după.

> ⚠️ **Nimic nu s-a publicat:** fără commit, fără PR, fără deploy. Toate fișierele din acest audit (raport, `audit-ui/capturi/`, `scripts/audit-*.mjs`) sunt doar în working tree. Publicarea se face numai la cererea explicită „dă-i merge".
