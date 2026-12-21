# AUDIT VISUAL QA — Art (HomeView) vs. simboluri/emoji/pictograme (huburi, profil, rezultate)

**Dată:** 2026-12-21 · **Branch:** `arena/f714f306-mintea-rapida` (= `6689225`, curat) · **Etapă:** Audit și strategie
**Concluzie scurtă:** aplicația folosește **4 limbi vizuale paralele**. Art (ilustrațiile `toyN.webp`) comunică idei în HomeView; huburile/profilul/rezultatele folosesc majoritar pictograme Glyph (corect), dar **3 desene sunt efectiv lipsă** (`toy8–toy10` → sloturi goale) și **~20 de simboluri brute (emoji/caractere) ocolesc sistemele** și apar pe ecran în afara limbajului vizual. Butoanele utilitare sunt deja curate — **nu cer artă și nu se ating**. Nicio linie de cod funcțional nu a fost modificată; **nu s-a publicat nimic**.

---

## 1. Starea verificată

| Verificare | Rezultat | Dovezi |
|---|---|---|
| Cod auditat = vârful ramurii | ✅ `6689225` | `git log -1`; acest commit e conținut în `main` (`31ebe6a`, PR #44) |
| Producție = același cod sursă | ✅ (echivalență de build) | Deployment `dpl_9ouEzxTmfLfhquoNx9uw3F4NWNNJ`: `READY`, `readySubstate: PROMOTED`, `gitSource.sha = 31ebe6a…` |
| Funcții existente intacte | ✅ | `npx vitest run` → **255/255 teste ✓ / 37 fișiere**; zero modificări în `src/` |
| Suport RO/RU intact | ✅ | fără atingerea dicționarului RU sau a cheilor `tr()`; capturile sunt în RO (limba implicită) |
| Publicare | ❌ (intenționat) | fără PR, fără deploy — conform cerinței „nu publica fără acord explicit" |

## 2. Metodă și profil de test

- **Browser:** Chromium headless (kit Sparticuz), condus de `playwright-core` — `scripts/visual-qa-shots.mjs` (ecrane complete) și `scripts/visual-qa-elements.mjs` (capturi la nivel de element), rețeta din `scripts/audit-shots.mjs`.
- **Profil:** RO, temă luminoasă, oaspete (fără cont), `deviceScaleFactor` 1 (ecrane) / 2 (elemente), viewporturi 390×844 și 1440×900. Flux real: HomeView → huburi → progres → PickView → rundă completă „Calcul rapid" nivel 2 → ResultView → PickView după rundă.
- **Locația dovezilor:** `audit-ui/visual-qa/capturi/` (14 capturi complete), `audit-ui/visual-qa/elemente/` (10 capturi de element), `audit-ui/visual-qa/perechi/` (6 perechi „înainte ↔ referință").
- **Notă onestă:** inscripția neagră „N" din colțul unor capturi este indicatorul Next.js din modul dev — **nu aparține aplicației**.

## 3. Contractul vizual al proiectului (referința)

Codul declară explicit sistemul:

| Sursă | Regula declarată |
|---|---|
| `src/components/Glyph.tsx` | „Biblioteca de glife SVG — **înlocuiește TOATE emoji-urile din interfață**" (182 glife 24×24, `currentColor`; `GAME_GLYPH` acoperă toate cele 46 jocuri + grupuri; `EMOJI_GLYPH` = 259 de mapări emoji→glifă) |
| `src/lib/i18n.tsx` | „Interfața nu afișează emoji: orice text tradus trece prin `stripEmoji`" — `tr()` și `txt()` strip-uiesc emoji-urile din chei |
| `public/toy0–7.webp` + `.art` | ilustrații „toy" pătrate pentru identitatea cardurilor mari (HomeView) |
| `src/components/Mascot.tsx` | mascota-creier (personaj) |
| `RAPORT-GHID-DESIGN.md` | identitate = „Glyph, emoji-font, paleta violet/roșu", fonturi Nunito + Fredoka |

**Decizie de interpretare (a acestui audit):** referința = sistemele din cod (Art toy + Glyph + lucide pentru controale). „emoji-font" din ghid se aplică **conținutului de joc și avatarelor** (trecute prin `<Emoji>` → glifă), nu etichetelor de interfață.

## 4. Cele patru limbi vizuale — ce comunică o idee și ce e doar control

Vezi planșa `audit-ui/visual-qa/perechi/p6-limbi-vizuale.png`.

| Limbaj | Unde | Rol | Verdict |
|---|---|---|---|
| **Art toy** (`toyN.webp`) | carduri HomeView (secțiuni 0–2, gratuite 4–7, toy3 hero) | **IDEĂ** (identitate de joc/secțiune) | ✓ păstrat — este limbajul de ilustrație al produsului |
| **Glyph 24×24** | carduri huburi, GameIcon, insigne, stele/trofeu la rezultate, etichete | **IDEĂ** (pictograme cu sens) + control mic | ✓ păstrat — sistemul de referință pentru pictograme |
| **lucide** | bara de navigare, căutare, temă, limbă, inimă-favorit, Play, Timer, SliderSettings | **CONTROL** (utilitar) | ✓ păstrat — **nu se înlocuiește cu artă** |
| **emoji/caractere brute** | scurgeri punctuale (vezi §6) | substituenți de idee | ✗ în afara sistemului — de adus în Glyph |

**Clasificare idee vs. control (decizie):**

- **Idee (merită desen/pictogramă din sistem):** ilustrațiile de card, identitatea jocului, insigna, steaua/recompensa, momentul de rezultat, indicatorul „Nou", sfatul (bec), titlurile-secțiune, avatarul (conținut de utilizator).
- **Control (rămâne simplu, fără artă):** „Joacă din nou", „Acasă", „Alt nivel", „Vezi progresul", săgeți/chevroane, închidere, înapoi, comutatoare, comutatorul de limbă/temă, inima de favorit, „Joacă/Începe", „Cum se joacă", linkuri. *Butoanele utilitare de la rezultate sunt deja curate (text) — nu se ating.*

## 5. Perechile de imagini „înainte ↔ referință"

| Pereche | Fișier | Ce arată |
|---|---|---|
| P1 | `audit-ui/visual-qa/perechi/p1-sugestie-toy-lipsa.png` | cardul „Încearcă și asta" cu **slotul de artă gol** vs. card gratuit cu ilustrație toy — **desenul lipsă** |
| P2 | `audit-ui/visual-qa/perechi/p2-eticheta-stea.png` | titlul „Stele pe zile" cu **⭐ brut = tofu** vs. pictograma Glyph de pe insignă |
| P3 | `audit-ui/visual-qa/perechi/p3-banner-sfat.png` | bannerul de sfat cu **💡 brut** vs. butonul „Cum se joacă" cu pictogramă Glyph |
| P4 | `audit-ui/visual-qa/perechi/p4-record-rezultat.png` | caseta de record cu **⭐ brut** vs. insigna nouă cu scânteie Glyph (același ecran, două limbi) |
| P5 | `audit-ui/visual-qa/perechi/p5-control-rezultat.png` | butoanele utilitare = **control, de păstrat neschimbat** |
| P6 | `audit-ui/visual-qa/perechi/p6-limbi-vizuale.png` | planșa de sinteză cu cele 4 limbi vizuale |

## 6. DESENE LIPSĂ (lista — doar elemente de IDEE)

| # | Desen lipsă | Unde se așteaptă | Dovadă | Observație |
|---|---|---|---|---|
| 1 | **`/toy8.webp`** | cardul de sugestie #1 „Încearcă și asta" (`HomeView.tsx:311`, `<Art index={i + 8}>`) | perechea P1, `capturi/home-390.png` | fișierul **nu există** în `public/` (sunt doar toy0–7); slotul se afișează gol |
| 2 | **`/toy9.webp`** | cardul de sugestie #2 | idem | idem |
| 3 | **`/toy10.webp`** | cardul de sugestie #3 | idem | idem |

*Comentariul din `HomeView.tsx:124` documentează maparea intenționată (secțiuni: 0–2, gratuite: 4–7, toy3 separat) — sugestiile (adaugate ulterior) au spart maparea cu `i + 8`.*

**Opțional de menționat (nu este o lipsă strictă):** momentul de rezultat/„sărbătoare" nu are ilustrație proprie — e acoperit onest prin pictograme Glyph (trofeu, stele, scânteie) + mascota existentă. Nu se cere un desen nou.

### Ce NU se înlocuiește (butoane utilitare — explicit)
„Joacă din nou", „Vezi progresul", „Alt nivel", „Acasă" (ResultView), „Joacă"/„Începe", săgețile/chevroanele, comutatoarele de setări, butonul de limbă, cel de temă, inima de favorit, „Cum se joacă", „Am înțeles" (reguli), linkurile de subsol. **Rămân controale** — eventual cu pictogramă mică Glyph/lucide, niciodată cu artă.

## 7. Scurgeri de simboluri brute (ajung pe ecran, în afara sistemului)

Simboluri **în afara** apelurilor `tr()`/`txt()` (deci nu sunt strip-uite). În mediul de test fără font emoji apar ca tofu (□); pe telefoane s-ar vedea emoji color — tot în afara limbajului vizual. Toate au echivalent **existent** în Glyph (`star`, `check`, `sparkle`, `bulb`, `chart`…), deci **nu cer desene noi**.

| Fișier | Rând | Simbol | Locul | Echivalent Glyph |
|---|---|---|---|---|
| `src/screens/HomeView.tsx` | 289 | ⭐ | status card gratuit (stele) | `star` |
| `src/screens/HomeView.tsx` | 290 | ✓ | status „Jucat" | `check` |
| `src/screens/HomeView.tsx` | 317 | ✨ | badge „Nou" (sugestii) | `sparkle` |
| `src/screens/PickView.tsx` | 102 | 💡 | bannerul de sfat de nivel | `bulb` |
| `src/components/ProgressView.tsx` | 244, 252 | ⭐ | „Stele pe zile" (titlu + tooltip) | `star` |
| `src/components/ProgressView.tsx` | 279 | 💡 | „Încearcă și asta" (titlu) | `bulb` |
| `src/components/ProgressView.tsx` | 665, 672, 679 | ◌ ◐ 〰 | iconițe rânduri accesibilitate | glife dedicabile (text-simboluri acum) |
| `src/components/ProgressView.tsx` | 694 | 👤 | „Pentru părinți" (titlu) | `prints` sau glifă user |
| `src/components/ChildReportBody.tsx` | 161, 165, 169, 191, 239, 260, 290, 303, 312 | 🖨 📊 🔥 📈 📉 ⭐ 🏆 ⭐⭐ 🕘 | titluri/secțiuni raport parental | `printer?`/`chart`/`bolt`/`star`/`trophy`/`clock` (majoritatea există) |
| `src/screens/ParentReportView.tsx` | 310, 348, 376, 429, 484 | 👤 📅 👨‍👩‍👧 🔑 ⚙️ | titluri Zona Părintelui | `calendar`/`key`/`gear?`/… |

**Simplificare corectă a problemei:** în total, ~20 de apariții brute în 5 fișiere; restul „emoji-lor" din cod sunt **în chei `tr()`** (ex. `tr('🎯 Misiunile zilei')`, `tr('🔄 Joacă din nou')`) și **nu se afișează niciodată** — sunt decor moarte în chei. **Recomandare:** cheile `tr()` rămân neschimbate (stabilitate RO/RU, zero impact vizual); se corectează doar rândurile brute din tabel.

**Ce e deja corect (nu se atinge):** avatarele (`me.e`/`profiles.avatar`, implicit 🦊) — conținut de utilizator, trecut prin `<Emoji>` → glifă în Progres/Clasament; fallback-ul `<Emoji>` pentru conținut de joc („rămân caracterul, ca să nu se strice mecanica"); chipurile de statistici (Glyph `star/dice/trophy/bolt`); albumul de insigne (Glyph); cardurile de joc din hub (Glyph + `GAME_GLYPH`); stelele/trofeul/scânteia de la rezultate (Glyph); calendarul de serie (✓/• tipografic); iconițele lucide din setări/navigație.

## 8. Fișierele vizate (pentru un viitor lot de remediere — NEEXECUTAT)

| Fișier | De ce |
|---|---|
| `public/toy8.webp`, `public/toy9.webp`, `public/toy10.webp` | **de creat** (desenele lipsă, în stilul toy existent) |
| `src/screens/HomeView.tsx` (289, 290, 317) | ⭐ ✓ ✨ → Glyph |
| `src/screens/PickView.tsx` (102) | 💡 → Glyph |
| `src/components/ProgressView.tsx` (244, 252, 279, 665, 672, 679, 694) | simboluri brute → Glyph |
| `src/components/ChildReportBody.tsx` (161–312) | emoji de titlu → Glyph |
| `src/screens/ParentReportView.tsx` (310–484) | emoji de titlu → Glyph |
| `scripts/visual-qa-shots.mjs`, `scripts/visual-qa-elements.mjs` | instrumentele de dovadă (adaugate de acest audit) |

Remedierea NU schimbă funcții, chei `tr()` sau dicționarul RU — doar înlocuiește caracterul-brut cu `<Glyph name=…/>` (componentă existentă) și adaugă 3 imagini. Necesită acord explicit înainte de orice modificare/publicare.

## 9. Ce nu am putut verifica

| Limită | Motiv |
|---|---|
| Randarea în limba rusă | capturile sunt pe profilul RO; RU folosește aceleași componente vizuale (diferă doar textul din `tr`) — impactul simbolurilor e identic, dar **nemăsurat direct** |
| Temă întunecată / zoom 200% / 320 px | în afara scopului acestui audit (inclus în auditul UI anterior) |
| Avataare reale în Clasament | contul de oaspete nu are intrări în clasament la momentul capturilor; clasa `{r.avatar}` e verificată doar din sursă (LeaderboardView:212,240) |
| Pagina publică `mintea-rapida.vercel.app` | egressul din sandbox e limitat; echivalența cu producția e stabilită prin sha (`31ebe6a` = `main` = deployment PROMOTED) |
| Aspectul emoji-urilor pe dispozitive reale | headless fără font emoji → tofu; pe telefon s-ar vedea emoji color (platform-dependent). Ambele variante sunt în afara limbajului vizual al proiectului |
| Istoricul funcțional al `toy8–10` | nu există dovezi că au existat vreodată (lipsesc din `public/` în toate commiturile verificate) |
