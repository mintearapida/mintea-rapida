# DESIGN REVIEW — Finisare vizuală și identitate unitară „Mintea Rapidă" (Etapa 3)

**Dată:** 2026-12-21 · **Branch:** `arena/f714f306-mintea-rapida` · **Regim:** ANALIZĂ + CAPTURI + CANDIDAȚI VIZUALI + MOCKUP-URI LOCALE
⛔ **NU s-a implementat nimic definitiv** · ⛔ fără push/PR/merge/deploy · ✅ cele 3 commituri existente (`eff0cb1`, `2626c79`, `b6ae979`) sunt păstrate intacte.

Toate imaginile menționate sunt în `audit-ui/visual-qa/` (propuneri/, matrice/, preview-et3/) și `art-candidates/`.

---

## 1. Verificarea implementării actuale (înainte de orice modificare)

**Stare:** 3 commituri locale pe branch, nimic împins, `art-candidates/toy8–12.png` rămân neînregistrate în git (sursă de lucru).

**Planșa toy0–12** = `art-candidates/planșă-comparație.png` (prezentată). **toy8–12 integrate în carduri reale** = `audit-ui/visual-qa/preview-et3/preview-carduri-reale.png` (preview 1:1, slot real de 72px).

| Verificare cerută | Rezultat |
|---|---|
| Fiecare desen comunică activitatea? | ✅ da: abac=numere, blocuri=litere, plăci=memorie, țintă=atenție, zaruri=speciale |
| Se citesc la dimensiunea reală? | ✅ la **72px** (card activitate) și **49px** (card brand) — vezi `preview-et3/preview-marimi-reale.png`; abacul e cel mai dens la 49px (notă) |
| Jocuri fără asociere / asocieri nepotrivite / repetări | ⚠️ **găsite**: (a) **toy7 ≈ toy10** — ambele „carduri de memorie cu stea" = dublură; (b) **toy2 ≈ toy6** — două cărți; (c) toy8 acoperă **13 jocuri**, toy9 **11** → 3 sugestii din același grup = aceeași imagine de 3×; (d) „speciale" (zaruri) acoperă ceas/magazin/calendar = întindere semantică |
| Cifre/litere RO vs RU | ✅ toy8 **fără cifre** (mărgele) — neutru; toy9 „A/B" = forme identice vizual cu chirilicele А/В — acceptabil în ambele limbi; toy10–12 doar forme |
| Avataruri neafectate accidental | ✅ **datele nu se modifică**; randarea prin `<Emoji>` reproduce exact comportamentul existent deja în Progres: emoji-urile mapate (🦊🐻⚽🌸…) devin pictograme, cele nemapate (ex. 🦄) rămân caracterul ales, textul simplu trece neschimbat (`src/components/Glyph.tsx:541`) |
| Activ reutilizabil | ✅ **`BrainMascot`** (personajul-brand, același contur navy), `ConfettiBurst`, `FestiveLights` în `src/components/Mascot.tsx` |

## 2. Sistemul de asociere activitate ↔ ilustrație (propunere, §3)

Trei niveluri de intensitate, aceeași identitate:

| Nivel | Rol | Instrument | Unde |
|---|---|---|---|
| **1 — Personalitate** | emoție, atragere, recompensă | ilustrații toy | carduri mari (HomeView), hero hub, momente de rezultat, insigne-cheie, stări goale |
| **2 — Informație** | statistici, indicatori, insigne mici | Glyph | Progres, rapoarte, etichete compacte |
| **3 — Acțiune** | navigare, setări | pictograme utilitare simple | controale (neatinse) |

**Reguli de asociere** (extindere a `artIndexForGame` existent, fără sistem paralel):
1. **Joc-reper** → ilustrație proprie: Calcul rapid→blocuri (toy4), Suma fulger→fulger (toy5), Citire rapidă→carte (toy6), Perechi→plăci (toy7).
2. **Grup** → ilustrație de grup: num→toy8, let→toy9, mem→**toy7 sau toy10 (decizie — vezi §1a)**, att→toy11, spec→toy12; **grup „logic"** (l-1, l-30…) → **puzzle (toy19, candidat nou)**.
3. **Aceeași activitate = aceeași ilustrație în ORICE ecran** (HomeView ↔ hub Jocuri ↔ antet PickView ↔ rezultate).
4. **Cardurile mici de navigare rămân compacte (Glyph)** — arta NU intră pe carduri mici, liste lungi sau în timpul jocului („curat și concentrat în timpul jocului").
5. Reutilizarea înaintea generării: badge „Fulger"→toy5, „Super elev"→toy2, hero Teste→toy1, stare goală progres→toy16.

**Intensitate pe context** (regula ta): alegere = jucăuș (HomeView/huburi) · joc = curat (nicio artă nouă) · rezultate = expresiv (1 artă focală) · progres = motivant (insigne) · părinți = calm, matur (fără artă copilăroasă).

## 3. PR1 · Momente de rezultat (`propuneri/pr1-momente-rezultat.png`, `pr1-variante-momente.png`)

**Situațiile reale din aplicație** (textele existente rămân, fără text nou):
| Situație | Text existent păstrat | Artă propusă |
|---|---|---|
| Rezultat excelent | (titlul de succes existent) | **toy13 trofeu** (nou) |
| Record personal | „Record nou!" + caseta de record | **toy14 coroană** (nou) |
| Activitate finalizată | „Un început grozav!…" | **toy15 personaj-sărbătoare** (nou) |
| Deblocare realizare | bannerul „INSIGNĂ NOUĂ DEBLOCATĂ!" | **toy17 cutie-surpriză** (nou) |
| Rezultat modest | „Nicio problemă, prima încercare e de învățare. Mai încearcă!" | **toy18 nor-încurajare** (nou) |

- **Ce se schimbă:** trofeul Glyph generic din antetul rezultatului (48px) → ilustrație toy de 100px în slot rotunjit, diferită pe situație.
- **De ce:** ecranul de rezultat = momentul emoțional maxim; acum e „gol" emoțional (doar glife).
- **Ce se păstrează:** scorul, stelele, condițiile, recompensele, dificultatea, mecanicile, TOATE textele, fără mesaje rușinoase, fără confetti suplimentar (`ConfettiBurst` existent rămâne doar dacă e deja folosit).
- **Active noi:** toy13–15, 17, 18 (5 imagini webp 1254², ~40KB fiecare, `aspect-ratio:1` fără layout-shift).
- **Impact performanță:** ~200KB static cache-uit pe ecranul de rezultat; zero JS nou.
- **Prioritate:** **P1** (cel mai mare impact per efort).

## 4. PR2 · Insigne ilustrate + ierarhie (`propuneri/pr2-insigne.png`)

- **Ce se schimbă:** în „Album de insigne", insignele-**realizări importante** (Super elev, Vânător de recorduri, Fulger, Campion) primesc ilustrații (toy2/14/5/13 — **2 refolosite**), restul rămân Glyph.
- **Ierarhia propusă:** statistici obișnuite = Glyph compact · insigne mici = Glyph · realizări importante = artă · recompense speciale = artă + cadru/pastilă.
- **Stările fără culoare:** „BLOCAT" textual + contor progres existente se păstrează (sunt deja accesibile non-color).
- **Ce se păstrează:** grila, etichetele, contoarele, ordinea, logica de deblocare.
- **Active noi:** 0 (refolosiri) sau 2–4 mini-insigne viitoare.
- **Impact performanță:** ~80–160KB lazy în album. **Prioritate: P2.**

## 5. PR3 · Stări goale (`propuneri/pr3-stari-goale.png`)

**Inventarul real (toate stările goale din aplicație):**
| Stare | Loc | Intervenție propusă |
|---|---|---|
| Grafic stele gol | Progres „Stelele câștigate vor apărea aici…" | ✅ **toy16 plantă** („progresul crește") + textul existent |
| Recorduri goale | Progres „Joacă o rundă și recordurile…" | ▫️ opțional toy14 mic; recomand text simplu (păstrează curat) |
| Clasament fără rezultate | Clasament (doar autentificat) | ▫️ textul existent rămâne (neverificat live) |
| Căutare fără rezultate | Hub Jocuri | ❌ text simplu (nu ajută o ilustrație) |
| Raport fără activitate | „Nu există încă activitate înregistrată." (×2) | ❌ **fără ilustrație** — zona părinților rămâne matură |
| Favorite goale | secțiunea se ascunde când e goală | ❌ nimic (comportament actual păstrat) |
| Istoric gol | secțiunea se ascunde | ❌ nimic |

- **De ce:** o singură ilustrație discretă (56–72px) unde explică „ce urmează"; nicăieri bannere mari. **Active noi:** toy16. **Impact:** ~40KB. **Prioritate: P3.**

## 6. PR4 · Hero hub Teste (`propuneri/pr4-hero-teste.png`)

- **Ce se schimbă:** zona erou de **190px** care acum găzduiește o glifă de 48px (clipboard) → **toy1 (clipboard) refolosit** la 140px, pe același fundal pastel.
- **De ce:** e cea mai mare sărăcie vizuală din aplicație (spațiu mare, zero personalitate); toy1 = semantic exact pentru teste. **Refolosire totală — zero active noi.**
- **Ce se păstrează:** titlul, descrierea, butonul de acces, linkul WhatsApp.
- **Impact performanță:** 0 KB noi (imagine existentă). **Prioritate: P1** (cost zero).

## 7. PR5 · Carduri hub Jocuri + continuitate (`propuneri/pr5-carduri-hub.png`)

- **Ce se schimbă:** pe cardurile mari „Jocuri libere", cercul-alb-cu-Glyph („pictogramă mărită artificial") → **toy4–7 refolosite** — exact ca în HomeView; cardurile-**grup** din „Jocuri cu cont" (1440px) pot primi toy8–12.
- **De ce:** „utilizatorul nu trebuie să simtă că intră în altă aplicație" — aceeași activitate = aceeași imagine.
- **Ce se păstrează:** dimensiunile cardurilor, paleta, textele, progresul „0/4 ●●●●", favoritele, căutarea. Cardurile mici de joc din listă rămân Glyph (fără suprasolicitare).
- **Active noi:** 0. **Impact:** 0 KB (imaginile sunt deja încărcate pe HomeView). **Prioritate: P2.**

## 8. Zona Părintelui (§7) — **NEVERIFICATĂ LIVE**

- **De ce:** raportul necesită cont autentificat + RPC-uri server (`mr_parent_settings`, `parent_view_codes`); provisioningul de cont este prin WhatsApp; **nu există mecanism demo/fixture local** (verificat: `src/lib/viewCode.ts`, `ParentReportView`). **Nu am ocolit autentificarea și nu am modificat securitatea.**
- **Verificat la nivel de cod:** structura ChildReportBody (statistici, grafice, secțiuni), titluri Glyph (teste `parentReport.test.tsx` ✓ 259 total).
- **Propunere de direcție (când devine vizibilă):** prezentare calmă și matură — statistici și grafice prioritare, ierarhie tipografică clară, Glyph pentru indicatori, **fără** artă copilăroasă în raport (aceeași identitate, intensitate redusă), insignele copilului pot apărea mici, secundar.

## 9. Reguli de artă aplicate (§8) + judecata candidaților noi

Toți candidanții noi (`toy13–toy20`) respectă: contur navy gros rotunjit, forme mari, proporții toy, fețe kawaii, paletă pastel, umbrire mată, compoziție simplă, spațiu liber, lizibilitate la 49–72px, **fără text în imagine**. Judecați pe planșe alături de referințe (`/tmp/judecata-stil-*.png` → mutate în propuneri): **acceptați** cu 2 note oneste — contur-sticker alb discret pe alocuri și auriu puțin mai lucios decât referințele. Niciun stil 3D, clipart sau fundal „pătrat lipit".
**Candidați noi:** toy13 trofeu, toy14 coroană, toy15 finalizat, toy16 plantă, toy17 cutie, toy18 încurajare, toy19 puzzle (pentru grupul „logic"), toy20 rachetă (insignă „Lansare").

## 10. Matricea RO/RU + responsive (§9) — tabel de verificare

Capturi reale în `audit-ui/visual-qa/matrice/` (10 combinații × 5 ecrane = 50 capturi + 50 în dupa/).

| Combinație | Home | Progres | Jocuri | Teste | Rezultat (rundă reală) |
|---|---|---|---|---|---|
| 390 RO light | ✅ | ✅ | ✅ | ✅ | ✅ |
| 390 RO dark | ✅ | ✅ | ✅ | ✅ | ✅ |
| 390 RU light | ✅ | ✅ | ✅ | ✅ | ✅ |
| 390 RU dark | ✅ | ✅ | ✅ | ✅ | ✅ |
| 1440 RO light | ✅ | ✅ | ✅ | ✅ | ✅ |
| 1440 RO dark | ✅ | ✅ | ✅ | ✅ | ✅ |
| 1440 RU light | ✅ | ✅ | ✅ | ✅ | ✅ |
| 1440 RU dark | ✅ | ✅ | ✅ | ✅ | ✅ |
| 320 RO light (risc) | ✅ | — | — | — | ✅ |
| 768 RO light (risc) | ✅ | — | — | — | ✅ |

- **Inspectate vizual la risc:** 320px home+rezultat (fără suprapuneri/decupări), 390 RU dark Progres (zero tofu), 1440 RU Jocuri (etichete lungi OK) — `audit-ui/visual-qa/propuneri/` + montajul de verificare.
- **Ce NU am putut verifica:** Zona Părintelui/Raportul copilului (cont — §8), Clasamentul cu date reale (necesită cont), badge-uri deblocate în aplicație reală (necesită progres), zoom 200% (în afara etapei).

## 11. Livrabilul vizual (fișiere)

| Artefact | Conținut |
|---|---|
| `art-candidates/planșă-comparație.png` | planșa toy0–12 (referința de stil) |
| `art-candidates/toy13–toy20.png` | 8 candidați noi (momente, plantă, cutie, încurajare, puzzle, rachetă) |
| `audit-ui/visual-qa/preview-et3/` | toy8–12 în carduri reale + test dimensiuni reale + inspecție RO/RU |
| `audit-ui/visual-qa/propuneri/pr1-momente-rezultat.png` | ÎNAINTE \| PROPUNERE \| REFERINȚĂ (rezultat excelent) |
| `audit-ui/visual-qa/propuneri/pr1-variante-momente.png` | record / finalizat / deblocare / modest |
| `audit-ui/visual-qa/propuneri/pr2-insigne.png` | ierarhie insigne |
| `audit-ui/visual-qa/propuneri/pr3-stari-goale.png` | stare goală ilustrată |
| `audit-ui/visual-qa/propuneri/pr4-hero-teste.png` | hero hub Teste (refolosire toy1) |
| `audit-ui/visual-qa/propuneri/pr5-carduri-hub.png` | carduri hub cu toy4–7 |
| `audit-ui/visual-qa/propuneri/planșă-ansamblu.png` | aplicația ca un singur produs (8 zone) |
| `audit-ui/visual-qa/matrice/` | 50 capturi (8 combinații + 320/768) |
| `scripts/visual-qa-matrix.mjs` | rețeta matricei |

## 12. Ce NU s-a făcut (și se așteaptă decizia ta)

1. **Nicio modificare în `src/`** — zero implementare, zero refactorizări, funcționalități și structuri intacte.
2. Decizii de design pentru tine: (a) **toy7 vs toy10** (dublura memorie): unificare pe toy7 SAU regenerare diferențiată pentru toy10; (b) întinderea semantică a zarurilor (toy12) pentru ceas/magazin — păstrare sau artă dedicată; (c) aprobarea candidaților toy13–20 (eventuale regenerări); (d) acoperirea cu artă a grupului „logic" (toy19); (e) cover.jpg Cursuri = stil diferit de toy — rămâne așa sau se reface (opțiune separată, atinge active de marketing).
3. După aprobarea ta explicită: implementarea PR1–PR5 în `src/`, apoi validare completă și publicare (doar când spui).
