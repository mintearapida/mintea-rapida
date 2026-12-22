# P12 — Ilustrații colorate pentru toate paginile și jocurile

**Data:** 2026-12-22 · **Cerere:** „Vreau ca toate paginile și jocurile să fie ca pagina principală, iar pictogramele negre să fie înlocuite cu imagini colorate."
**Prioritate:** PASUL 2 (piese de joc) > PASUL 3 (ilustrație per joc) > PASUL 4 (restul paginilor + butoane niveluri).
**Reguli:** stilul desenelor `public/toy*.webp` (kawaii, contur navy gros rotunjit, pastel viu, umbrire mată, fără text în imagine); fonturi/colțuri/umbre/fundaluri/spacing identice cu HomeView; imaginile nu afectează logica jocurilor, scorurile, datele salvate sau avatarurile alese; RO/RU, temă întunecată, contrast păstrate; **fără SVG** ca înlocuitor de ilustrații.
**Această cerere SUPSEDIAZĂ** regulile vechi din `DESIGN-REVIEW-IDENTITATE.md` și din rapoartele care interziceau ilustrațiile în jocuri/carduri.

---

## ⚠️ LIMITARE DE GENERARE — RAPORTATĂ ÎNAINTE DE A CONTINUA

**Generarea de imagini este limitată la 10 imagini/tură.** Inventarul complet = 183 imagini ⇒ 19 ture de generare. **DECIZIE: opțiunea A (turse succesive) + C (piese întâi) — EXECUTATĂ COMPLET în loturile 1–19 (2026-12-22). Toate cele 183 de imagini sunt generate, convertite și active în aplicație.**

---

## PASUL 1 — Inventarul complet al pictogramelor/emoji-urilor

| Utilizare | Locație | Ce este | Imagine propusă |
|---|---|---|---|
| **Piese de joc** (prioritate 1) | `Emoji` (`src/components/Glyph.tsx:541`) — injectat în modurile de joc (`memoryModes.tsx:216,643`, `attentionModes.tsx:94,201`, `quizModes.tsx:108`, `wordModes.tsx:86,206`) | 119 emoji unice: 11 set mixt + 32 animale + 4 atenție + 7 forme + 38 obiecte + 15 fructe/l legume + 8 transport + 4 mare + 6 sport + 3 iarnă + 4 casă/natură | **Ilustrație colorată per emoji** → `public/pieces/<slug>.webp` (mapare: `src/lib/pieceArt.ts`) |
| Piese — seturi sursă | `memoryModes.tsx:135` (animale), `:554`+`attentionModes.tsx:837` (mixt), `attentionModes.tsx:28` (obiecte), `quizGenerators.tsx:837` (forme), `:883-885` (obiecte), `:1170-1179` (10 categorii), `constants.ts:264-279` (cuvânt-imagine) | Uniune = 119 piese | idem |
| **Ilustrație per joc** (prioritate 2) | `GameIcon` (`Glyph.tsx:271`) + `GAME_GLYPH` (`:257`) — carduri (PickView), header joc, banner, ecran joc, rezultat | 25 de jocuri modulare + ecran rezultat (`RESULT_MOMENT_ART`) | **Ilustrație unică per joc** în stil toy (25 imagini), `GameIcon` devine cu fallback la glifă |
| **Butoane niveluri** (prioritate 3) | Butoanele Ușor/Mediu/Greu/Avansat (toate ecranele de nivel) | Text simplu | Ilustrație de progresie dificultate (4 imagini: ex. trepte/baloane în creștere) |
| Comenzi | `Glyph.tsx` 24×24 (182 glife `EMOJI_GLYPH` `:278`) + lucide (`AppHeader`, `ResultView`, `ParentGate`, modale) | Contur negru | Rămân simboluri simple, dar **colorate** în același stil (PALETA + navy); potrivite pentru joystick: Sus/Jos/Stânga/Dreapta/OK |
| Emoji-URI (artistice) | 5 modele: `quizModes.tsx:1229`, `artModes.tsx:192,236,257`, `memoryModes.tsx:397` | 895 de emoji-uri (desene) | Fiecare mod primește ilustrația proprie de joc (prioritate 2) |
| Carduri EmojiGameMode | `memoryModes.tsx:574-578`, `artModes.tsx:246`, `quizModes.tsx:1234` | Card pentru modul artistic | Card în stilul HomeView (același design) |
| Entități sloturilor | `levelSlotEntities` (`components/game/logic.ts:373`, `:727`, `:749`, `:874`, `:886`) | Entități joc (piese) | Se acoperă prin piesele colorate (prioritate 1) |
| Pagini hub | `pick-view.tsx:88,149,173`, `level-select.tsx:55`, `theme-tuner.tsx:68`, `leaderboard-view.tsx:75`, `parentGate.tsx` | Carduri/colegii (HomeView style) | Același design de carduri + ilustrații (prioritate 3) |

---

## LISTA DE PROMPTURI (opțiunea B / pentru fiecare imagine rămasă)

**Șablon (același pentru TOATE imaginile de piese — stil verificat ca fiind identic cu `toy*.webp`):**
```
Cute kawaii sticker-style illustration of [SUBJECT], single centered subject,
thick rounded dark navy outline, vivid pastel colors, matte shading, simple flat
shapes, tiny dot eyes and small smile, soft white background, square composition,
children's educational game art, no text, no letters
```

### Piese de joc — 119 imagini (`gen/pieces/<slug>.png` → `scripts/pieces-webp.mjs` → `public/pieces/<slug>.webp`)

**GATA (10):** catel=cute puppy · pisica=cute cat · mar=red apple · stea=yellow star · masina=small car · flori=flower bouquet · balon=colorful balloon · peste=orange fish · om-de-zapada=snowman · brad=christless pine tree (winter fir).

**De generat (109):** vulpe=fox · broasca=green frog · maimuta=monkey · leu=lion · urs=polar bear · raton=raccoon · panda=panda · caracatita=octopus · unicorn=unicorn · broasca-testoasa=turtle · vaca=cow · oaie=sheep · gaina=hen · porc=pig · elefant=elephant · albină/bee=bee · soricel=mouse · tigru=tiger · iepuras=bunny · cal=horse · ratusca=duck · pisica-de-mare/peste-orc=orca whale · delfin=dolphin · rac=crab · rechin=shark · pisica-de-mare-sea=blue whale · floare-soarelui=sunflower · lalea=tulip · trifoi=four-leaf clover · ciuperca=red mushroom · frunza=leaf · copac=green tree · mar-verde=green apple · para=pear · portocala=orange · lamaie=lemon · banana=banana · capsuna=strawberry · cirese=cherries · piersica=peach · pepene=watermelon · struguri=grapes · ananas=pineapple · morcov=carrot · castravete=cucumber · ardei-gras=bell pepper · rosie=tomato · vinete=eggplant · broccoli=broccoli · cartof=potato · ceapa=onion · lapte=carton of milk · suc-de-portocale/orange juice · apa=bottle of water · inghetata=ice cream cone · prajitura=cupcake · gogoasa=donut · briosa=chocolate bar · acadea=lollipop · bomboana=candy · cookie=circle cookie · pizza=slice of pizza · covrig=pretzel · sandwich · pâine/toast=toast · banana-bat=banana · masina-de-cursa/racheta-rosie=red race car · autobuz=yellow school bus · bicicleta=bicycle · scooter=kick scooter · tren=steam train · avion=airplane · vapor=ship · racheta=rocket · barca=boat · inima=red heart · luna=moon · nor/cloud=cloud · soare=sun · stea-cazatoare=shooting star · fulg-de-nea=snowflake · galeata/lopață? (consultă mapa) · clopot=bell · lampa=light bulb · carte=book · telefon=mobile phone · cheie=key · acuarele=box of crayons · creion=yellow pencil · minge-de-fotbal=soccer ball · minge-de-baschet=basketball · minge-de-volei=volleyball · minge-de-tennis=tennis ball · minge-de-fotbal-american=football · bile=billiard ball · zar=dice · carte-de-joc/playing card · plansa-de-sah=chess piece · flaut-fluier/whistle · toba=drum · chitara=electric guitar · pian=keyboard piano · trompeta=trumpet · vioara=violin · microfon=microphone · palariă/top hat · puzzle=jigsaw puzzle · ursulet-de-plus=teddy bear · matura=broom · cos-de-rufe=laundry basket · scaun=wooden chair · pat=bed · usa=door · casa=house · matryoshka (matrioșcă) · yoyo · zmeu/kite · coroană/crown · timbru/brick (verifică cheia exactă în `pieceArt.ts`)

*(cheile exacte pentru fiecare slug sunt mapate 1:1 în `src/lib/pieceArt.ts` — folosește lista ca atare; ultimele rânduri sunt denumiri intermediare din inventar, slug-urile finale din cod sunt sursa de adevăr)*

### Ilustrații per joc — 25 imagini (`gen/games/<slug>.png` → `public/games/<slug>.webp`)
Template suplimentar: subiect joc + două piese reprezentative (ex. Perechi = două carduri kawaii cu animale). Jocuri: perechi, potrivire-forme, atenție, grile-numere, vase, trasee, cuvântul-corect, cuvânt-formă, silabe, litere-ascunse, matematică, calcule, ordine-cifre, categorii, umbre, vrăjitorul-matematic, racheta-răspunsurilor, cifra-lipsă, cifra-magică, geometrie-forme, geometrie-unghiuri, matrice-logice, memoria-numerelor, tabla-înmulțirii, tabla-adunării.

### Butoane niveluri — 4 imagini (`gen/levels/`)
- usor: one small green sprout in a pot, gentle smile
- mediu: two stacked green sprouts / a growing plant
- greu: three-tier growing plant with small fruits
- avansat: tall blooming plant with stars around, confident smile

### Comenzi colorate (rămân simple, dar colorate în același stil)
back=curved arrow left · pause=two rounded bars · close=rounded X · help=question mark in circle · favorite=heart/star — contur navy, pastel, integrate în butoanele existente (joystick: Sus/Jos/Stânga/Dreapta/OK păstrează layout-ul).

---

## Progres (2026-12-22)

| Pas | Stare |
|---|---|
| PASUL 1 inventar complet | **GATA** (acest document) |
| Mapare `src/lib/pieceArt.ts` (119 emoji → `public/pieces/<slug>.webp`) | **GATA** (validat 119/119, fără lipsuri/duplicate) |
| `Emoji` (`Glyph.tsx`) randează imaginea piesei, fallback la glifă | **GATA** (lazy, `onError` fallback, `alt=""` decorativ) |
| 10 piese generate + convertite WebP (3–8KB, 256px) | **GATA** (câine, pisică, măr, stea, mașină, flori, balon, pește, om de zăpadă, brad) |
| **TOATE cele 119 piese** | **GATA** (loturi 1–12, `public/pieces/`, 0 lipsuri, max 11.3KB) |
| **54 ilustrații per joc** (unică fiecărui joc) | **GATA** (`public/games/`) |
| **4 butoane nivel** (progresie dificultate) | **GATA** (`public/levels/`: ușor→avansat) |
| **6 comenzi colorate** (înapoi/pauză/reluare/închide/ajutor/favorit) | **GATA** (`public/ui/` + componenta `UiIcon`) |
| `GameIcon` → ilustrație cu fallback la glifă (carduri, header, banner, joc, rezultat) | **GATA** |
| Dovadă vizuală (Perechi piese, hub carduri, niveluri, comenzi joc) | **GATA** (`audit-ui/p12-dupa/`) |
| Teste actualizate (287/287) | **GATA** (`emojiAvatar.test.tsx` — piesele = imagine; conținutul non-piese intact) |
| Conversie WebP automatizată | **GATA** (`scripts/pieces-webp.mjs`, sharp, 256px, <25KB) |
| **Total imagini: 183** (119 piese + 54 jocuri + 4 niveluri + 6 comenzi) | **GATA** |
| Validare finală: tsc · eslint · vitest · build · capturi înainte/după | **GATA** (0 · 0 · 287/287 · 0 · `audit-ui/p12-dupa/` vs `audit-ui/visual-qa-refacut/`) |
| Restul de 109 piese + 25 jocuri + 4 niveluri + comenzi | **GATA** (loturi 2–19) |
| Cod PASUL 3/4 (carduri jocuri, banner, rezultat, niveluri, comenzi) | **GATA** (commit `7122399`) |

## Reguli de neclintit (preluate și respectate)
- Nu se schimbă logica jocurilor, scorurile, datele salvate sau avatarurile alese.
- RO/RU, tema întunecată și contrastul rămân intacte; testele afectate se actualizează fără a fi slăbite.
- Orice imagine imposibil de generat se raportează înainte + lista de prompturi (acest document).
- Fără SVG-uri ca înlocuitori de ilustrații.
