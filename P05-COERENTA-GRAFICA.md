# P05 — EVALUAREA COERENȚEI GRAFICE (refăcut) · Art (HomeView) vs. simboluri/emoji/pictograme

**Etapa:** Audit și strategie · **Data:** 2026-12-21 · **Evaluator:** AGENT-B (`arena/f714f306-mintea-rapida`)
**Skill aplicat:** `visual-qa` (instalat la `.claude/skills/visual-qa/`, sursă `dylanfeltus/skills`) —
„Screenshot first, then critique"; comparații față de intenția de design; probleme specifice, cu
ecran/element/motiv; prioritizare după impact; separarea problemelor reale de preferințe.
**Stare:** audit pur — **zero modificări vizuale/funcționale, zero PR, zero push** (conform regulilor).

---

## 1. Istoric și starea verificată întâi

| Pas | Rezultat |
|---|---|
| Audit P05 anterior | `AUDIT-VISUAL-QA.md` (2026-12-21, branch `6689225` → PR #44): 4 limbi vizuale paralele, **3 desene lipsă** (toy8–10), **~20 scurgeri brute** (emoji/caractere) în 5 fișiere |
| Remediere efectuată | `RAPORT-REMEDIERE-VIZUALA.md` + `IMPLEMENTARE-REMEDIERI.md` (commituri `eff0cb1` ilustrații+mapare, `2626c79` unificarea simbolurilor) |
| Starea de azi | `main` = `b2a91ba`, branch local `24791cd` (P11, ne-publicat); build 0 erori; **remedierea anterioară ȚINE** — detaliat mai jos |
| Verificare funcții / RO/RU | ✅ zero modificări de cod în acest audit; capturile sunt în RO (același profil ca auditul anterior) |

## 2. Metoda (Visual QA) și dovezile

- **Profil de test:** RO, temă luminoasă, oaspete, Chromium headless — identic cu auditul anterior,
  pentru comparație directă.
- **Dovezi (2026-12-21):** `audit-ui/visual-qa-refacut/capturi/` (14 ecrane: home, hub-jocuri,
  hub-cursuri, pick, pick-după-rundă, progres, rezultat × 390/1440), `audit-ui/visual-qa-refacut/elemente/`
  (10 capturi de element), `audit-ui/visual-qa-refacut/perechi-elemente/` (5 capturi pentru perechi).
- **Dovezi istorice refolosite ca „înainte”:** `audit-ui/visual-qa/perechi/p1…p6` (planșele
  auditului anterior) + `audit-ui/visual-qa/capturi/`.
- **Scripturi:** `scripts/visual-qa-shots.mjs`, `scripts/visual-qa-elements.mjs` (istorice),
  `scripts/p05-pairs-shots.mjs` (nou, doar capturi de element pentru perechile de azi).

## 3. Contractul vizual curent (starea de azi — remediere confirmată)

| Limbaj | Unde | Rol | Stare |
|---|---|---|---|
| **Art toy** (`toyN.webp`, contur navy gros, fețe kawaii, mat) | carduri jocuri, sugestii, hero „Provocarea zilei” (toy3), **momente de rezultat** (`RESULT_MOMENT_ART`: record→toy14 coroană, excelent→toy13 trofeu, deblocare→toy17, finalizat→toy15, modest→toy18) | **IDEĂ** | ✓ mapare semantică completă (`ART_BY_GAME`/`ART_BY_GROUP` în `src/lib/constants.ts` — reutilizare permisă doar cu justificare semantică) |
| **Glyph 24×24** (`Glyph.tsx`, 182 glife, `EMOJI_GLYPH` 259 mapări) | iconițe huburi/secțiuni, insigne, stele, badge-uri, etichete | **IDEĂ** (mică) | ✓ sistemul de referință pentru pictograme |
| **lucide** | navigare, închidere, căutare, temă, limbă, sunet, Play, Timer | **CONTROL** | ✓ păstrat — **nu se înlocuiește cu artă** |
| **Emoji-font în conținut** (via `<Emoji>`→glifă) | avatare, conținut de joc | conținut | ✓ tratat de `stripEmoji` în `tr()`/`txt()` |

**Remedierile confirmate vizual (perechi „înainte ↔ azi”:**
- **toy8–10 nu mai lipsesc**: `ART_BY_GAME`/`ART_BY_GROUP` (abac=grup numere, blocuri litere=grup
  litere, plăci memorie=grup memorie) + teste `artIndex.test.ts`; cardurile de sugestie au artă
  (perechea P1: vechea planșă `p1-sugestie-toy-lipsa.png` vs captura de azi `home-390.png`).
- **Scurgerile mari de emoji sunt rezolvate**: „Stele pe zile” are acum glifă ☆ (perechea P2:
  `p2-eticheta-stea.png` vs `inainte-titlu-stea.png` de azi), titlurile de raport/rapoarte au
  glife, `stripEmoji` acoperă toate textele traduse.

## 4. Clasificare: ce comunică o idee, ce e doar control

**IDEĂ (merită desen/pictogramă din sistem — și îl au):** ilustrațiile de card (identitate de
joc/grup), arta de rezultat (moment→ilustrație, cu prioritate documentată), insigna/steaua/
recompensa, iconițele de secțiune, mascota, indicatorul „Nou”, hero-urile mari, avatarul
(conținut de utilizator).
**CONTROL (rămâne simplu — și e corect așa):** „Joacă din nou”, „Vezi progresul”, „Alt nivel”,
„Acasă”, săgeți/chevroane, închidere, „Cum se joacă”/„Am înțeles”, comutatoare temă/limbă/sunet,
inima de favorit, linkuri, chipuri de stare („Gratuit”, „Record nou!”, clasa). *Butoanele
utilitare de la rezultate sunt curate — nu se ating.*

## 5. Perechile „înainte ↔ referință” (comparațiile relevante)

| # | „Înainte” (starea raportată) | „Referință” (element existent justificativ) | Verdict |
|---|---|---|---|
| P1 | `audit-ui/visual-qa/perechi/p1-sugestie-toy-lipsa.png` — slot de artă **gol** la sugestii | `audit-ui/visual-qa-refacut/elemente/referinta-card-toy.png` — card gratuit cu ilustrație toy (același tip de card) | **REMAT** — azi sugestiile au artă semantică (`inainte-sugestie-lipsa.png` de azi arată cardul complet) |
| P2 | `audit-ui/visual-qa/perechi/p2-eticheta-stea.png` — „Stele pe zile” cu ⭐ brut (tofu) | `audit-ui/visual-qa-refacut/elemente/referinta-insigna-glyph.png` — pictogramă Glyph de pe insignă (același ecran) | **REMAT** — azi titlul are glifa ☆ (`elemente/inainte-titlu-stea.png`) |
| P3 | `audit-ui/visual-qa-refacut/perechi-elemente/inainte-buton-misiune-rosu.png` — „Joacă” (misiuni, hub + progres) | `audit-ui/visual-qa-refacut/perechi-elemente/referinta-pornire-galben.png` — „Începe provocarea” galben (pornire de rundă, regula `--start-*` din cod: „Galbenul: rezervat exclusiv pornirii rundei”) | **PROBLEMĂ DESCHISĂ** (vezi PR-1) |
| P4 | `audit-ui/visual-qa-refacut/perechi-elemente/inainte-buton-antrenament-albastru.png` — „Începe” (antrenament rapid) | aceeași referință galbenă | **PROBLEMĂ DESCHISĂ** (vezi PR-1) |
| P5 | `audit-ui/visual-qa-refacut/perechi-elemente/inainte-poarta-user-brut.png` — 👤 brut în poarta părintelui | sistemul Glyph (exemplu vizual: insigna de la P2; glifă user existentă în `Glyph.tsx`) | **PROBLEMĂ MINORĂ** (vezi PR-2) |
| P6 | `audit-ui/visual-qa-refacut/capturi/result-390.png` — ecranul de rezultat de azi | `referinta-card-toy.png` — același limbaj Art toy (contur navy, fețe kawaii) | **COERENȚĂ POZITIVĂ** — coroana toy14 + glife + butoane-utilitare = modelul corect al produsului |

## 6. PROBLEME REALE de coerență (ecran · element · motiv)

| ID | Ecran | Element | Motivul pentru care necesită atenție | Severitate |
|---|---|---|---|---|
| PR-1 | hub-jocuri + progres („Misiunile zilei”); hub-jocuri („Antrenament rapid”) | buton „Joacă” **roșu**; buton „Începe” **albastru** | **Aceeași idee — pornirea unei activități — apare în 3 culori** (galben la „Începe provocarea”, roșu la misiuni, albastru la antrenament). Galbenul e rezervat pornirii rundei în chiar comentariul de cod al `--start-*`; variantele roșu/albastru diluează semnalul. *Recomandare (fără a modifica acum):* alinierea comenzilor de pornire la galben SAU documentarea explicită a excepțiilor (misiune=accent, antrenament=info) pr-un regulu scris | Medie |
| PR-2 | `/parinte` (poarta de adult) | „👤” brut (`ParentGate.tsx:57`, `aria-hidden`) | Scurgere în afara sistemului Glyph (echivalentul există); **decorativ**, deci fără impact funcțional — dar restul interfeței folosește glife | Mică |
| PR-3 | progres („Progresul tău”) | marcajele de zi „✓ / •” (`ProgressView.tsx:207`) | Simboluri-text într-un element care comunică stare (zi jucată/azi) — în afara Glyph, cu glife disponibile; precedentul audit le-a clasificat „glife dedicabile” | Mică |
| PR-4 | progres („Setări rapide”) | chipuri „Oprit” — verzi pe majoritatea rândurilor, albastre pe „Nivel recomandat” | Aceeași stare (oprit), două culori de chip; observat în captura de ansamblu — **nu am crop dedicat** (marcat la §8) | Mică / de verificat |
| PR-5 | hub-cursuri | ilustrația hero (`public/courses/cover.jpg`, set `courses/` ch1–ch6) | **Limbaj vizual diferit** de arta-reper toy: cartoon plat cu linii subțiri, personaje detaliate, față de conturul navy gros + fețe kawaii + 2–3 forme mari. Efectiv un sub-brand de facto (set separat de asset-uri) | Medie |
| PR-6 | hub-cursuri | cardul „Înmulțirea” (fundal galben) | Galbenul decorativ lângă galbenul-rezervat al pornirii diluează regula „galben = pornire rundă”; cardul de capitol nu comunică pornirea | Mică-medie |

## 7. PREFERINȚE ESTETICE (separate explicit — NU sunt probleme de coerență)

- Ușoare diferențe de „mână” între toy8–10 (generate ulterior) și toy0–7 — documentate în
  `RAPORT-REMEDIERE-VIZUALA.md` ca „comparabile”; fără impact asupra limbajului.
- Densitatea ecranului „Progres & Insigne” (multe carduri) — chestiune de compoziție.
- Hero-ul cosmic al „Provocarea zilei” (fundal pictat `orbit.jpg`) vs cardurile sticker — decor
  de scenă, nu element de identitate de joc.
- Nuanțele pastel ale cardurilor de capitol (albastru/verde/galben/portocaliu) — color-codare
  de capitol, nu stimul de joc.

## 8. DESENE LIPSĂ · CE NU SE ÎNLOCUIEȘTE · NEVERIFICAT

**Desene lipsă (curent):** **zero lipsuri critice** — toy8–10 există și sunt mapate semantic;
momentele de rezultat au ilustrații; capitolele de cursuri au imagini (`courses/ch1–ch6.jpg`).
*Candidat opțional rămas în așteptare:* propunerea de copertă cursuri (`art-candidates/cover-cursuri-propus.png`)
— decizia O-7 îți aparține; nu e o lipsă, ci o alternativă.
**Nu se înlocuiește (controale — explicit):** „Joacă din nou”, „Vezi progresul”, „Alt nivel”,
„Acasă”, „Începe”/„Joacă” (rămân comenzi; doar culoarea lor e discutată la PR-1), săgeți/
chevroane, comutatoare, „Cum se joacă”/„Am înțeles”, inima de favorit, linkurile, chipurile.

**Ce nu am putut verifica (⚠️, fără a inventa dovezi):**
- bannerul „mai ușor puțin” (BL-8) — **nu a apărut** la provocarea intenționată de greșeli în
  sonda de capturi; verificat doar în cod (text + 2 butoane-text = limbaj de control, corect);
- PR-4 la nivel de element (fără crop dedicat; judecat din captura de ansamblu);
- ecranele RU și tema întunecată pentru coerență (auditul = RO/temă deschisă, ca și cel anterior);
- fiecare joc în parte (verificate: huburile, home, progres, rezultat, pick, calcul-rapid,
  provocarea zilei — restul folosesc aceleași componente comune);
- calitatea pixel-level a fiecărei ilustrații și comportamentul pe dispozitive reale.

## 9. Recomandări vs. modificări efective

**Modificări efective în acest audit: ZERO** (doar scriptul de capturi `p05-pairs-shots.mjs` și
acest document). **Recomandări (toate necesită acordul tău înainte de orice schimbare):**
1. PR-1: stabilește regula culorii comenzilor de pornire (aliniere la galben SAU excepții
   documentate: misiune=accent-roșu, antrenament=info-albastru).
2. PR-5: decide statutul sub-brandului de cursuri — aliniere la stilul sticker (nou set de
   ilustrații) sau acceptarea documentată a unui stil separat pentru materiale educaționale.
3. PR-2/PR-3: înlocuirea punctuală a celor 2 scurgeri cu glife existente (schimbări minore,
   fără impact funcțional).
4. PR-4: verificare la nivel de element și unificarea culorii chipurilor de stare.
5. PR-6: evaluarea fundalului galben al cardurilor de capitol față de regula galben-pornire.

**Fișiere analizate:** `src/screens/{HomeView,PickView,ParentReportView,CoursesHubView}.tsx`,
`src/components/{Glyph,Mascot,ProgressView,ChildReportBody,GameCard,ParentGate,ResultMoment,
SinglePlayerGame,ChallengeView}.tsx`, `src/lib/{constants,i18n}.ts(x)`, `src/app/globals.css`
(P11), `public/toy0–24.webp`, `public/courses/*`, `AUDIT-VISUAL-QA.md`, `RAPORT-REMEDIERE-VIZUALA.md`.
**Funcții și RO/RU:** integral păstrate. **Nimic publicat** — fără PR, fără push, fără deploy.
