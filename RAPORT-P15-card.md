# Raport P15 — Cardul de activitate (skill: React Components)

**Dată:** 19 decembrie 2026 · **Branch:** `arena/f714f306-mintea-rapida` · **Publicare:** NEEFECTUATĂ (conform restricției explicite: fără acord, fără push/PR)

**Sarcina:** analizarea modelelor de carduri din `HomeView`, extragerea unui component React comun cu: zonă vizuală dedicată desenului, titlu, descriere, nivel opțional și o singură destinație clară; migrarea unui singur hub întâi; verificarea explicită RO/RU și a titlurilor pe două rânduri.

---

## 1. Fișierele modificate și motivul fiecăruia

| Fișier | Modificare | Motiv |
|---|---|---|
| `src/components/ActivityCard.tsx` | **NOU** | Componentul comun `ActivityCard` (cardul de activitate) |
| `src/app/globals.css` | +10 linii (bloc `.activity-card-art` / `.activity-card-body`) | Zonele structurale: desen `flex: none` (nu se deplasează), corp `min-width: 0` (titlul se împachetează corect) |
| `src/screens/HomeView.tsx` | 3 rânduri de carduri → `ActivityCard` | Migrarea hub-ului unic (vezi §3) |
| `src/components/__tests__/activityCard.test.tsx` | **NOU** (4 teste) | Sloturi, nivel opțional, destinație unică, zona de desen |
| `.claude/skills/react-components/` | **NOU** (skill instalat) | Skill-ul de referință React Components (SKILL.md + references/: JSX, props/children, keys, randare condiționată, ref as prop, Context) |

Nicio altă pagină nu a fost atinsă (regula: un singur hub validat întâi). Jocurile, testele, cursurile, navigarea și logica activităților — nemodificate.

## 2. Componentul creat și proprietățile

`ActivityCard` (`src/components/ActivityCard.tsx`) — funcție pură, props tipate, named export (conform skill-ului `react-components`):

| Prop | Tip | Rol |
|---|---|---|
| `art` | `ReactNode` | **Zona vizuală dedicată desenului/ilustrației** — are casetă proprie (`.activity-card-art`, `flex: none`): un titlu pe două+ rânduri nu o deplasează peste text |
| `artClassName` | `string?` | Aspectul zonei de desen (ex. `game-art` — pătratul colorat existent); ilustrațiile și stilul lor rămân ale consumatorului |
| `title` | `ReactNode` | Titlul activității (`<strong>`); se împachetează pe oricâte rânduri (`min-width: 0` pe corp) |
| `description` | `ReactNode?` | Descrierea (`<small>`) |
| `level` | `ReactNode?` | **Nivelul opțional** — întotdeauna între descriere și starea suplimentară |
| `meta` | `ReactNode?` | Stare suplimentară (ex. `free-status` „Jucat · Record") — informațiile existente se păstrează |
| `trailing` | `ReactNode?` | Indicator decorativ de destinație (săgeți) |
| `onClick` | `() => void?` | **Destinația unică**: întregul card ESTE acest buton |
| `className`, `style` | — | Familia vizuală existentă („category c0") și variabilele de culoare (`--card-bg`) |

Structura DOM produsă = `button > [zona art] + [corp: strong, small, level, meta] + [indicator]` — aceeași structură și aceleași clase ca înainte de migrare (selectorii CSS existenți se aplică identic).

## 3. Hub-ul migrat: HomeView (acasă) — singurul din această etapă

Trei familii de carduri din HomeView folosesc acum `ActivityCard`:
1. **Rândul „Jocuri gratuite"** (cardurile de jocuri + cardul dinamic „Joacă un joc gratuit") — `artClassName="game-art"`, `meta` = rândul `free-status` existent („★ 3 · Record: 12 · Joacă din nou"), `trailing` = săgeata.
2. **Rândul „Încearcă și asta"** (sugestiile) — aceeași structură, descrierea = eticheta „Nou"/„Mai exersează puțin".
3. **Rândul „Explorează"** (cardurile categorie `c0/c1/c2`: Jocuri/Teste/Cursuri) — `art` = ilustrația `Art` existentă, `trailing` = cercul-săgeată.

**Diferențe față de implementarea inițială (strict structurale):**
- `<span>`-ul de text fără clasă primește `.activity-card-body { min-width: 0 }` — împiedică orice deplasare/suprapunere la titluri lungi (acceptare §4); înainte, conținutul neîmpărțibil putea împinge desenul.
- Zona de desen a cardurilor categorie primește `.activity-card-art { flex: none }` (pătratul `game-art` avea deja); astfel desenul rămâne fix lângă text.
- Săgețile decorative primesc `aria-hidden="true" (completare de accesibilitate, fără efect vizual).
- **Zero schimbări vizuale**: comparația capturilor înainte/după = identică (§4). Culoare, ilustrații, tipografie, dimensiuni, colțuri, umbre — toate cele prin clasele existente din `dashboard.css`, neschimbate.

## 4. Capturi înainte/după (mobile 360 + desktop 1280) — `audit-ui/p15-card/`

| Captură | Conținut |
|---|---|
| `home-{360,1280}-inainte.png` / `home-{360,1280}-dupa.png` | Pagina înainte/după — identice |
| `home-{360,1280}-carduri-inainte.png` / `-dupa.png` | Zonele de carduri înainte/după — **identice** (verificat vizual card cu card) |
| `sonda-freegames-2randuri-nivel-360.png` | **Sondă titlu pe 2 rânduri + nivel** (360): „Adunări și Scăderi cu Trecere Peste Ordin în Intervalul 100" = 4 rânduri; desenul rămâne ferm în zona lui; descrierea „Matematică"; pastila de nivel „nivel 2 din 4" afișată corect; zero suprapuneri |
| `sonda-2randuri-nivel-{360,1280}.png` | Aceeași sondă + titlu lung în cardul categorie (5–6 rânduri la ambele lățimi): desenul lângă text, săgeata la locul ei, fără suprapuneri |
| `home-360-rus-dupa.png` | **RU verificat**: titluri „Быстрый счёт / Молниеносная сумма / Быстрое чтение / Пары / Игры / Тесты / Курсы" — descrierile și cardurile se afișează corect |
| `click-destinatie-unica.png` | Click pe card = se deschide destinația (selectorul jocului) — navigarea existentă funcționează |

Metoda sondei: injectare DOM în pagina reală (mediu de testare izolat, fără modificarea codului) — titlul lung și pastila de nivel în cardul real, la ambele lățimi.

## 5. Teste, TypeScript, ESLint, build

| Verificare | Rezultat |
|---|---|
| TypeScript (`npx tsc --noEmit`) | **0 erori** |
| ESLint (`npx eslint src`) | **0 erori** (warning-uri preexistente de tip `no-img-element`, inclusiv în testul nou) |
| Vitest | **300/300 în 45 fișiere** (baseline 296 + 4 teste noi `activityCard.test.tsx`) |
| Build (`npm run build`) | **0 erori** (probe pre-renderizate OK) |

Testele noi acoperă: toate sloturile (desen/titlu/descriere/nivel/stare/indicator), nivelul opțional prezent/absent corect, **o singură destinație** (un buton, fără controale concurente, click-ul ajunge la `onClick`), zona de desen dedicată.

## 6. Probleme rămase sau neverificate

- **„Nivelul" nu are purtător de conținut în HomeView** (verificat: niciun card din acasă nu are nivel; cardurile de joc din hub-ul Jocuri au niveluri, „0/4"). Nivelul este implementat ca slot `level?` și **dovedit prin teste unitare + sonda vizuală** (pastilă „nivel 2 din 4" injectată în cardul real, afișată corect). La migrarea hub-ului Jocuri (`GameCard`), slotul primește conținutul real al nivelurilor.
- **Doar HomeView este migrat** (regula: un singur hub validat întâi). Hub-urile Jocuri (`GameCard`), Cursuri (`CourseMath`, `LessonSheet`) și `TestsHubView` rămân pentru etapele următoare.
- Nicio modificare la regulile jocurilor, navigație sau logica activităților; nicio informație eliminată din carduri; ilustrațiile și stilul lor — neschimbate (doar purtate de slotul `art`).

## Ce urmează (în ordine)

1. Validarea de către utilizator a hub-ului HomeView. ✅ **VALIDAT (19.12.2026)**
2. Migrarea hub-ului Jocuri (`GameCard` → `ActivityCard`, cu slotul `level` real). ✅ **VEZI §7**
3. Restul hub-urilor, unul câte unul. ✅ **VEZI §7**
4. Publicare (push + PR + deploy) **doar cu acord explicit**. ⏳ **ÎN AȘTEPTARE**

---

## 7. Continuare după validare — hub-ul Jocuri + familia tile-urilor de nivel

**Evoluția componentului (v1.1, aditive — HomeView nu se schimbă deloc):** `titleClassName`, `descriptionClassName`, `bodyClassName` (clase pe titlu/descriere/corp) și `footer` (rând de subsol = copil direct al butonului, se ancorează jos). Slotul `level` rămâne pentru nivelul afișat între descriere și stare.

**Migrări (toate cu DOM și aspect identice — doar structura trece prin component):**

| Familie | Unde | Mapare |
|---|---|---|
| `GameCard` (hub Jocuri + GroupView + căutare) | `src/components/GameCard.tsx` | art = decorația + rândul desen cu badge (🔒/inimioară); title/description cu clasele `hub-sub`/`hub-instr`; `footer` = rândul de pastile cu **nivelul „N/4" ●●●●**, „✨ Gratuit", stelele, „🔒 Cu cont" |
| Carduri de grup (GamesHubView) | `src/screens/GamesHubView.tsx` | art = ilustrația familiei + lacăt; footer = pastila „N jocuri · vezi lista" |
| **Tile-uri de nivel (`level-btn`)** | `src/screens/PickView.tsx` (4 tile-uri: alegerea nivelului cu stele + record) și `src/components/BoardGames.tsx` (3 tile-uri meniu șah/dame: Tutorial, Contra calculatorului, Joc online) | art = ilustrația nivelului/cipul cu pictogramă; title/description; trailing = pastila de stare (stele/„Învață"/„Robot"/„Live") |

**Dovezi (toate capturile în `audit-ui/p15-card/`):**
- **Pixel-diff „înainte/după" = 0,000% pe TOATE cele 9 perechi** (toleranță 12/255): home 360+1280 (zone de carduri), jocuri 360+1280 × 3 poziții de derulare, picker niveluri 360. Migrațiile sunt identice pixel-perfect.
- **Sondă titlu pe 2 rânduri** pe GameCard real (`jocuri-sonda-2randuri-1280.png`): desenul rămâne în zona lui, pastilele la bază, zero suprapuneri.
- **Destinație unică**: click card joc → selectorul de niveluri (`jocuri-click-card.png`); click tile de nivel → **jocul pornește** („6 − 4 = ?") — logica activităților, intactă (`picker-click-nivel.png`).
- **RO/RU**: hub Jocuri în rusă (`jocuri-360-rus-dupa.png`): „Быстрый счёт", „Молниеносная сумма", „Онлайн-игры", „Шахматы, шашки и дуэль online" ✓.

**Validare:** TypeScript 0 · ESLint 0 · Vitest **301/301** (45 fișiere) · build 0. Testele existente pe fluxurile de joc (gameView, challengeBoardGame, appGate) au rămas verzi.

**Ne-verificat vizual (onest):** tile-urile din `BoardGames` (meniul șah/dame de pe `/sah`, `/dame`) sunt în spatele autentificării pentru guest (la fel ca `/duelul-mintii`) — migrarea lor folosește exact maparea de pe PickView (pixel-identică acolo) și este acoperită de suitele de teste; captura „înainte/după" autentificat rămâne de făcut când există un cont de test.
