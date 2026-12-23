# Raport final — P13: Spațiere consecventă (Ritmul spațiilor)

Data: 2026-12-23 · Skill aplicat: `design-spacing-rhythm` (buidangminh23/spacing-sipline, instalat local) + RAPORT-GHID-V2 (ritmul existent 32/16).

## 1. Scala de spațiere propusă (SPACING_STEP = 8)

Toate valorile de layout sunt **multipli de 8px** (toleranță 8): `0 · 8 · 16 · 24 · 32 · 40 · 48 · 64`.
`4px` = unitatea de semi-pas pentru excepții optice (§3). Valorile intermediare (10/12/14/20/28/36) au fost eliminate din layout.

### Tokenuri semantice (aleși pentru aplicația: DENSITY ≈ 5, ALIGNMENT_RIGOR = 7)

| Token | Rol | Valoare | Unde |
|---|---|---|---|
| `stack` | distanța între carduri/elemente stivuite | 16 | card misiuni ↔ Antrenament ↔ WaCta ↔ grile |
| `gutter` | gap-ul grilelor de carduri | 16 | jocuri, categorii, capitole, lecții |
| `inset` | padding-ul cardurilor | 16 | card misiuni, carduri capitole/lecții (24 la carduri mari: `p-6` teste) |
| `section` | grup → titlu de secțiune | 24 | WaCta→„Jocuri libere", grilă→„Categorii", header hub→conținut |
| `title-to-content` | titlu → conținutul lui | **16** | „Jocuri libere"→grilă, „Toate capitolele"→grilă (era 8–12) |
| `pair-tight` | pereche nedespărțibilă (eyebrow→titlu) | 8 | „6 niveluri"→„Cât de repede citești?" |
| `action` | text → buton de acțiune | 24 | explicație→buton în cardul de teste |

**Regula anti-orfan** (task § Acceptare): fiecare titlu stă **mai aproape de secțiunea lui decât de cea anterioară** — `section(24) → titlu → title-to-content(16)`, raport 1,5× (conform skill §5 „asymmetric heading margins"); excepția eyebrow→titlu (8px) tratează kickerul ca parte a titlului.

## 2. Modificări (fișiere analizate + modificate)

Analizate: GamesHubView, CoursesHubView, TestsHubView, CourseMath, GameCard, HomeView, ScreenHeader, dashboard.css.
Modificate **5 fișiere** (HomeView/dashboard.css/ScreenHeader neatinse — ecranele de joc și clasele partajate sunt protejate, regulile 7–8):

### `src/screens/GamesHubView.tsx`
| Înainte | După | De ce |
|---|---|---|
| rânduri titlu `px-1 mb-2` (×3) | `mb-4` (fără `px-1`) | **aliniere titlu↔grilă** (px-1 crea decalaj 4px față de grila de carduri) + titlu→conținut 16 |
| grile carduri `gap-3` (12, ×3) | `gap-4` (16) | consecvent cu `.free-games` (16px) din HomeView |
| card misiuni `p-3.5` (14) | `p-4` (16) | carduri similare = același inset |
| butoane „Joacă" `px-3.5 py-2.5`, „Trofee" `px-3 py-2`, „Începe" `px-3.5 py-2.5` | toate `px-4 py-2` | rețetă unică de control (16/8), identice între ele |
| cipuri favorite `px-3.5 py-2` | `px-4 py-2` | aceeași rețetă |
| etichetă rezultate `mb-2.5 px-1` | `mb-2` | aliniere cu grila + 8 |
| `mb-5` (20, ×2: WaCta + favorite) | `mb-6` (24) | grup→titlu 24 |
| `min-h-[138px]` | `min-h-[136px]` | înălțime = multiplu de 8 (17×8) |
| pastile `px-2.5` | `px-2` | pastile uniforme (8px) |

### `src/screens/TestsHubView.tsx`
- `space-y-4` (16 egal între toate) eliminat → ritm explicit: eyebrow `m-0` → h2 `mt-2` (8) → explicație `mt-4` (16) → buton `mt-6` (24) → link `pt-2` (8). **Titlul nu mai e „izolat"** — aparține kickerului (8px) și e mai aproape de explicația lui (16px) decât de acțiune (24px).
- `py-7` (28) → `py-8` (32); `p-6 sm:p-9` (36) → `p-6 sm:p-8` (32).

### `src/screens/CoursesHubView.tsx`
- header hub `mb-4` → `mb-6` (24) — identic cu celelalte hub-uri (TestsHub avea deja 24).

### `src/components/CourseMath.tsx`
- `gap-3.5` (14, ×5: rânduri iconă↔conținut) → `gap-3` (12) — excepție documentată, uniformă cu rândurile din GamesHub (§3).
- grile capitole/lecții `gap-3` (12) → `gap-4` (16).
- intro sub titlu `mt-2.5` (10) → `mt-4` (16); „Toate capitolele" `mb-3` (12) → `mb-4` (16).

### `src/components/GameCard.tsx`
- pastile `px-2.5` (×3) / `px-2` (×3) amestecate → **toate `px-2`** (uniformitatea pastilelor între componentele similare).

## 3. Excepții optice documentate (de ce NU sunt pe scala de 8)

| Excepție | Valoare | Motiv |
|---|---|---|
| Padding vertical al pastilelor/bulelor (`py-0.5`) | 2px | bule de text: respirația rândului de text e o problemă de tipografie, nu de layout (hairline, skill §2.D) |
| Micro-gap-uri `gap-0.5`/`gap-1`/`gap-1.5` | 2/4/6px | iconă↔etichetă din pastile și rânduri de statistici — „tightest pair" (skill §2.A, treapta 4); forțarea la 8 ar despărți perechile |
| Rânduri iconă↔conținut în carduri (`gap-3`) | 12px | excepție deliberată: 8 e prea strâns pentru iconițe de 36–52px, 16 ar confunda gap-ul cu padding-ul cardului (ambiguitate de proprietate); **uniform** în GamesHub + CourseMath |
| Bleed-ul caruselului de favorite (`-mx-1 px-1`) | 4px | indiciu de scroll (conținutul „iese" din marginea paginii) — iluzie optică intenționată, nu distanță |
| Padding intern al căutării (`pl-10/pr-10`) | 40px | rețetă de control cu iconă (spațierea iconiței de câmp), nu ritm de layout; 40 = multiplu de 8 ✓ |
| „Înălțimile" umbrelor jucăușe (`shadow-[0_4px_0…]`) | 4px | linii desenate (adâncime), nu spațiu (skill §2.D) |
| `mt-3` din titlul „Provocarea zilei" (HomeView, neschimbat) | 12px | separare optică în bannerul provocării (păstrată din P12; HomeView nu face parte din sfera P13) |

## 4. Verificări (Acceptare)

| Criteriu | Rezultat |
|---|---|
| 360 / 768 / 1280px | capturi pentru toate cele 3 hub-uri, înainte + după (`audit-ui/p13-spatii/`, 19 fișiere) |
| Titlu izolat de secțiunea lui | ✅ rezolvat: teste (grupare 8/16/24), hub-uri (24/16), CourseMath (24/16) |
| Aliniere titlu↔grilă carduri | ✅ `px-1` eliminat — muchia titlurilor = muchia grilelor (vizibil în `jocuri-360-dupa.png`) |
| Consecvență între ecrane similare | ✅ header hub 24 în toate; grile 16; carduri 16; butoane 16/8; pastile 8 |
| RO și RU | ✅ `jocuri-ru-360-dupa.png`, `teste-ru-360-dupa.png` — textul RU (mai lung) nu strică alinierea/ritmul |
| Responsive + funcții intacte | ✅ tsc 0 · eslint 0 · vitest 288/288 · build 0; zero modificări de logică |
| Ecranele de joc | ✅ neatinse (doar GameCard — partajat intenționat, ca la P12) |

Capturi: `audit-ui/p13-spatii/` (în git nicăieri): `{jocuri,cursuri,teste,mate}-{360,768,1280}-{inainte,dupa}.png` + `mate-{360,1280}` + RU.

## 5. Probleme rămase / neverificate

- **Butoanele „Înapoi"/comutatoarele** (padding `p-2`) = rețete de control partajate cu ecranele de joc — neatinse (regula 8).
- Valorile sub 4px rămase în componente (pastile, statistici) sunt excepțiile documentate din §3 — dacă se dorește și mai strictă scala (inclusiv pastile pe 8px), impactul e vizibil (pastilele devin late).

## 6. Completare (2026-12-23): capitole fără lecții + resturile din §5

| Ce | Detaliu |
|---|---|
| **Capitole fără lecții** | `CourseMath`: garduri pentru liste goale (`theory`/`solved`/`practice`) — cardurile devin inactive cu text onest **„în pregătire"** (RU: «в подготовке»), fără „0 × lecții", fără crash pe `theory[0]`/`cur.q`; ecranele Teorie/Rezolvate/Practică au stare goală elegantă (`EmptyLessons`) cu „Înapoi la capitol" (RU: «Содержание готовится. Скоро вернёмся!»). Teste noi: `src/components/__tests__/courseMathEmpty.test.tsx` (2 teste: capitol gol + capitol complet). |
| **Antet capitol** | panou `p-5`(20) → `p-4`(16, la fel ca toate cardurile); hub hero `p-6 pt-5` → `p-6` uniform; linia „Cel mai bun scor" `mt-2.5` → `mt-2`. Benzile de ilustrație (`h-36`/`h-44`) rămân — identitate kawaii, nu spațiu mort. |
| **Buton „Începe"** (Antrenament rapid, GamesHub) | `px-3.5 py-2.5` scăpat din P13 → `px-4 py-2` (rețeta unică de control). |
| **HomeView** | `mt-3` („Provocarea zilei") → `mt-4` (16, pe scală). |

Verificări suplimentare: tsc 0 · eslint 0 · **vitest 290/290** (288 + 2 noi) · build 0; capturi `capitol-gol-{390,ru-390}-dupa.png` (stare goală RO/RU, click blocat pe cardurile inactive) + `capitol-{360,390}-dupa.png` + `jocuri-360-dupa2.png`. Datele cursului (`courseMathContent.ts`) neatinse definitiv (editare temporară de probă + `git checkout` imediat; testele de conținut 21/21 trec).
