# RAPORT — Remediere și unificare vizuală (Etapa 2)

**Dată:** 2026-12-21 · **Branch:** `arena/f714f306-mintea-rapida` · **Bază:** audit `3229b40`
**Commituri (locale, NEÎMPINSE):** `eff0cb1` (ilustrații + mapare) · `2626c79` (unificarea simbolurilor) · acest raport
**Publicare:** ❌ niciun push, niciun PR, niciun deploy — se așteaptă aprobarea explicită după prezentarea vizuală.

---

## 1. Analiza limbajului vizual (toy0–toy7 — inspectate vizual)

| Caracteristică | Observație |
|---|---|
| Formă | pătrat 1254×1254, fundal pastel propriu, plin (fără transparență — `.art` are `aspect-ratio: 1`, fără layout-shift) |
| Contur | navy închis, gros, uniform, colțuri foarte rotunjite (stil „sticker") |
| Culoare | aplat, nuanțe-bomboană (mentă, bleu, galben soare, coral, crem) + umbrire mată discretă pe o latură |
| Personaj | fețe kawaii (ochi punct, zâmbet mic, obrajori roz) pe majoritatea obiectelor — caracterul ludic |
| Detaliu | 2–3 forme mari per compoziție; accente mici (scântei galbene 4 colțuri, liniuțe de mișcare) |
| Volum/lumină | volum plat cu ușoară umbră aruncată dedesubt; lumină difuză, fără perspective compuse |
| Integrare card | obiectul ~70% din cadru, centrat; fundalul imaginii = pastelul cardului |

**Fișiere-sursă / proces de generare:** ❌ **nu există în repo** — doar webp-urile finale (aduse cu PR #41); `video/` = pipeline de clipuri TikTok (ffmpeg), `upload_server.py` = helper de upload. Deci: nici toy0–7 nu au sursă editabilă; orice ilustrație nouă trebuie judecată ca produs final.

**Instrumentar disponibil:** generare de imagini cu referință de stil (toy-urile ca exemplu). **Verdict de calitate (onest, pe planșă):** cei 5 candidați noi sunt **comparabili** cu toy0–7 (același contur, fețe, accente, fundaluri); ușoare diferențe de „mâna" (abacul puțin mai detaliat, conturul puțin mai fin pe alocuri) — planșa `art-candidates/planșă-comparație.png` stă la dispoziția ta pentru judecata finală.

## 2. Desenele create și rolul fiecăruia

| Desen | Rol (grup de joc) | Unde se afișează |
|---|---|---|
| `public/toy8.webp` — abac cu fețe | **numere** (calcul, șiruri, comparații, tabla înmulțirii…) | cardurile de sugestie pentru jocuri din grupul `num` |
| `public/toy9.webp` — blocuri A/B | **litere** (cuvinte, silabe, alfabetic…) | sugestii, grupul `let` |
| `public/toy10.webp` — plăci memorie | **memorie** (perechi, șiruri, „unde era?") | sugestii, grupul `mem` |
| `public/toy11.webp` — țintă cu săgeată | **atenție** (intrus, prinde-l, vânătoare…) | sugestii, grupul `att` |
| `public/toy12.webp` — zaruri | **speciale** (zaruri, ceas, magazin, calendar…) | sugestii, grupul `spec` |

**Mapare STABILĂ (cerința ta despre recomandările dinamice):** `artIndexForGame(id)` în `src/lib/constants.ts` — ilustrația depinde de **ID-ul jocului** (jocurile gratuite → ilustrațiile lor proprii toy4–7; restul → ilustrația grupului), **nu de poziția în listă**. Recomandările „Încearcă și asta" sunt dinamice (`suggestGames`) și se pot reordona — testat: aceeași valoare la reordonare, toate cele 46 de jocuri au ilustrație, id necunoscut → toy3 (refugiu). 4 teste noi (`artIndex.test.ts`).

## 3. Clasificarea A/B/C aplicată (reevaluată, fără „Glyph = automat corect")

| Rol | Tratament decis | Ce am schimbat / păstrat |
|---|---|---|
| **A. ILUSTRAȚII** (idee, activitate, realizare) | limbajul Art (toy) | cardurile de sugestie (erau GOALE) → toy8–12; cardurile mari existente își păstrează toy0–7; **steaua-recompensă** rămâne **lucide Star umplut chihlimbar** — e limbajul de recompensă deja consistent în 5 fișiere (GameCard, PickView, ResultView, ProgressView, CourseMath) și arată ca o ierarhie intenționată față de pictogramele-etichetă |
| **B. PICTOGRAME SEMANTICE** (statistici, etichete, indicatori) | sistemul Glyph | ~18 simboluri brute înlocuite cu glife existente + **3 glife NOI în biblioteca existentă** (printer, user, gear — extindere, NU sistem paralel) |
| **C. CONTROALE UTILITARE** | simple, familiare, **neatinse** | „Joacă din nou / Acasă / Alt nivel / Vezi progresul", înapoi, închidere, temă, limbă, favorite, comutatoare, „Joacă/Începe", „Am înțeles" — **zero modificări** |

**CORECȚIE de audit (onest):** auditul a susținut că „caseta de record din ResultView are ⭐ brut" — **fals**: la re-verificare, caseta folosește deja o stea lucide (chihlimbar) + stele Glyph pentru „până la ★★★". **ResultView nu a fost modificat deloc.** Simbolul brut real era în alte părți (HomeView, Progres, raport).

## 4. Pictogramele înlocuite și justificarea

Toate înlocuirile = caracter-brut → `<Glyph>` (sau `<Emoji>`→Glyph), **fără schimbare de text, chei `tr()` sau dicționar RU** (emoji-urile din chei sunt strip-uite la randare — zero impact vizual):

| Loc | Înainte | După | De ce |
|---|---|---|---|
| HomeView status card (⭐/✓) | emoji brute | Glyph `star`/`check` | idee de etichetă (stele jucate) — B |
| HomeView badge „Nou" | ✨ brut (tofu) | Glyph `sparkle` | indicator „nou" — B |
| PickView banner sfat | 💡 brut (tofu) | Glyph `bulb` | indicator de sfat — B |
| Progres „Stele pe zile" | ⭐ brut (tofu) + tooltip | Glyph `star`, tooltip curat | titlu-etichetă — B |
| Progres „Încearcă și asta" | 💡 brut (tofu) | Glyph `bulb` | titlu-etichetă — B |
| Progres „Pentru părinți" | 👤 brut (tofu) | Glyph `user` (nou) | titlu-etichetă — B |
| Progres accesibilitate (◌ ◐ 〰) | simboluri-text | Glyph `letters`/`moonB`/`wave` | pictograme de rând — B |
| Raport parental (🖨📊🔥📈📉⭐🏆🕘 + stele-repeat) | emoji brute | Glyph `printer`/`calendar`/`bolt`/`scale`/`chart`/`star`/`trophy`/`clock` | titluri de secțiune + stat — B |
| Zona Părintelui (👤📅👨‍👩‍👧🔑⚙️) | emoji brute | Glyph `user`/`calendar`/`handshake`/`key`/`gear` | titluri — B |
| Clasament — avatare | caracter emoji direct | `<Emoji>`→Glyph (ca în Progres) | conținutul de utilizator rămâne; doar randarea se unifică; emoji necunoscute cad tot pe caracter |

**Păstrate intenționat (cerința ta):** simboluri matematice din jocuri; caractere tipografice (ex. „☆" din textul „până la"); cheile `tr()` cu emoji (moarte, dar țin RO/RU stabil); avatarurile ca DATE (alese de utilizator); fallback-ul `<Emoji>` pentru conținut de joc („să nu se strice mecanica"); stelele-recompensă lucide.

## 5. Fișierele modificate

| Fișier | Modificare |
|---|---|
| `public/toy8.webp` … `public/toy12.webp` | **noi** (5 ilustrații, 37–51KB webp 1254², aceleași dimensiuni ca setul) |
| `src/lib/constants.ts` | `artIndexForGame(id)` — mapare stabilă |
| `src/screens/HomeView.tsx` | sugestii → mapare pe joc; ✨/⭐/✓ → Glyph |
| `src/components/Glyph.tsx` | +3 glife: `printer`, `user`, `gear` |
| `src/screens/PickView.tsx` | 💡 → Glyph bulb |
| `src/components/ProgressView.tsx` | ⭐💡👤 + ◌◐〰 → Glyph |
| `src/components/ChildReportBody.tsx` | titluri/secțiuni/stele → Glyph (`Section.title`/`StatChip.value` → ReactNode) |
| `src/screens/ParentReportView.tsx` | 5 titluri → Glyph |
| `src/components/LeaderboardView.tsx` | avatare → `<Emoji>` |
| `src/lib/__tests__/artIndex.test.ts` | **noi** (4 teste) |
| `scripts/visual-qa-after.mjs` | **noi** (validarea după) |
| `art-candidates/planșă-comparație.png` | **noi** (planșa toy0–12) |

## 6. Rezultatele verificărilor

**Automate:** 259 ✓ / 38 fișiere · typecheck 0 · lint 0 · `npm run build` ✓ (Compiled successfully).

**Verificate EFECTIV în interfață** (capturi reale, Chromium headless — separate de teste):
- ✅ 390 px RO light: carduri de sugestie cu ilustrații + „✦ Nou" Glyph; carduri gratuite cu status Glyph („✓ Jucat · Joacă din nou"); zero pătrate-tofu pe ecranele Progres/Pick/Sugestii.
- ✅ 390 px **RU light**: denumiri corecte („Попробуй и это", „Быстрый счёт"…), ilustrațiile se așază corect, zero tofu.
- ✅ 390 px **RO dark**: Glyph-urile lizibile (contur deschis), carduri intacte, zero tofu.
- ✅ 1440 px RO light: layout fără suprapuneri/decupări, proporții păstrate.
- ✅ rundă reală jucată în fiecare variantă → ResultView detectat („DA" × 4); ResultView = neschimbat față de audit.
- ✅ recomandări dinamice: ordinea cardurilor se schimbă după progres, ilustrația rămâne legată de joc (dovada în capturi + teste).

**Comparații ÎNAINTE | DUPĂ | REFERINȚĂ ART** (în `audit-ui/visual-qa/perechi/`):
- `v1-sugestii-inainte-dupa.png` — carduri de sugestie (desen lipsă → ilustrație)
- `v2-titlu-stele-inainte-dupa.png` — „Stele pe zile" (tofu → Glyph)
- `v3-banner-sfat-inainte-dupa.png` — bannerul de sfat (tofu → Glyph bulb)
- `v4-titlu-parinti-inainte-dupa.png` — „Pentru părinți" (tofu → Glyph user)
- planșa completă toy0–12: `art-candidates/planșă-comparație.png`
- capturi complete: `audit-ui/visual-qa/dupa/` (18 fișiere, 4 variante) + `audit-ui/visual-qa/capturi/` (starea „înainte" din audit)

## 7. Probleme rămase / ce nu am putut verifica

| Limită | Detaliu |
|---|---|
| **toy8–12 în aplicație pentru conturi reale** | ca oaspete, sugestiile acoperă doar jocurile gratuite (toy4–7); randarea toy8–12 în interfață e demonstrată prin unit-teste + planșă, dar **necapturată live** (ar necesita cont cu progres — provisioning-ul e prin WhatsApp) |
| **Raportul parental / Zona Părintelui live** | necesită autentificare + poarta de adult — schimbările de titluri sunt verificate prin teste (`parentReport.test` ✓) și typecheck, **nu vizual live** |
| **Clasament cu avatare reale** | la oaspete e gol; schimbarea `<Emoji>` e verificată în sursă + teste, nu live |
| **Potrivirea „mâinii" ilustratorului** | candidații sunt GENERAȚI (nu desenați manual de un om); judecata finală de stil îți aparține — planșa e pregătită; dacă vrei altă direcție (mai puțin detaliu, altă paletă), regenerez |
| Zoom 200% / 320 px | în afara acestei etape (acoperit de auditul UI anterior) |
| „N" negru din unele capturi | indicator Next.js din modul dev — nu e parte din aplicație |

## 8. Oportunități SUPLIMENTARE (propuneri — NEIMPLEMENTATE, necesită acord)

Nu am extins intervenția dincolo de remediere. Propuneri separate, în ordinea impactului:

1. **Felicitări la rezultate** (A): o ilustrație-expresivă mică în cardul de scor (ex. trofeu-cu-față) pentru momentele mari (record, rundă perfectă) — acum e acoperit doar prin pictograme.
2. **Insigne ilustrate** (A): albumul de 18 insigne folosește Glyph; trecerea la mini-ilustrații toy ar aduce multă personalitate (e cea mai mare oportunitate de „același ilustrator").
3. **Stări goale ilustrate** (A): „Stelele câștigate vor apărea aici", „Recordurile mele" goale, lista de activitate goală.
4. **Bannere de hub** (A): hubul Jocuri/Teste nu are erou vizual (Cursuri are `cover.jpg`) — un banner toy pe fiecare hub.
5. **Cardurile de joc din hubul Jocuri** (A/B): acum Glyph pe fond colorat; o variantă cu mini-ilustrații pe grupuri ar unifica și mai mult cu HomeView.

Pentru fiecare pot face capturi de propunere înainte de implementare, la cerere.
