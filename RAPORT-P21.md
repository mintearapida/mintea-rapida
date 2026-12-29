# RAPORT P21 — Direcția artistică (Etapa 1: audit și propuneri)

**Stare:** doar audit și propuneri. Nu s-a modificat niciun fișier al aplicației, nu s-au înlocuit și nu s-au șters ilustrații, nu s-au adăugat dependențe. Nu s-au făcut commit, push, PR, merge sau deploy. **Aștept decizia ta asupra direcției artistice.**

**Notă despre skill:** skill-ul „Art Direction” nu există în `.claude/skills/` (există skill-uri `design-*`, `color-system`, `web-typography` etc., dar niciunul de direcție artistică). Am urmat metoda din brief: inventar → analiză → propuneri → planșă → proveniență.

**Materiale de lucru (necomise, în `audit-ui/p21-direction-artistica/`):** foaia 1 (toy existente), foaia 2 (racheta și candidații), foaia 3 (alte seturi), planșa comparativă, cele trei concepte.

---

## 1. Inventarul materialelor

### 1.1 Racheta — toate variantele existente

| # | Variantă | Fișier / cod | Unde apare | Format |
|---|---|---|---|---|
| R1 | Scena „orbit” (rachetă + planete + stele, fundal indigo) | `public/orbit.jpg`; folosit ca `background` în `.sky` (`src/app/dashboard.css:283`, mască în `:272–279`) | Cardul „Provocarea zilei” din `HomeView` (`src/screens/HomeView.tsx:252`, `<div className="sky">`); ca imagine OG/Twitter (`src/app/layout.tsx:27,33`) | JPEG, 1717×916, sRGB, 96 KB |
| R2 | Glifa `rocket` (contur linie, SVG) | `src/components/Glyph.tsx:106`; emoji „🚀” mapat la ea (`Glyph.tsx:526`) | Butoanele „Începe provocarea!” și „Trimite-i rezultatul” (`ChallengeView.tsx:331,370`) | SVG 24×24, o culoare |
| R3 | Candidat „toy20 — insigna racheta” | `art-candidates/toy20-insigna-racheta.png` | **Nu e folosit în aplicație.** Nu există `public/toy20.webp`. Un comentariu din `scripts/build-livrare.py:66` spune „toy20 — nu există (decizie)”; nu am găsit decizia documentată în altă parte. | PNG, 1024×1024, opac |
| R4 | Emoji „🚀” în text | `BoardGames.tsx:1071`, `LoginView.tsx:234`, `useApp.tsx:752`, `translations.ts:353,376,1035`, `constants.ts:284`, `contentRu.ts:24`, `progress.ts:719` | Mesaje și etichete de text | text |

Notă: `public/icon.png` (512×512, mod paletă) este o pictogramă cu un nor-creier și un fulger, **nu** o rachetă.

### 1.2 Imaginile toy (`public/toy*.webp`) — 24 fișiere

Toate: WebP, **1254×1254**, RGB **opac** (fundal pastel plin), 22–71 KB. Folosite prin componenta partajată `src/components/Art.tsx` (fundal CSS `url(/toy{index}.webp)`, `aria-hidden`), în:

| Fișier | Subiect (văzut vizual) | Utilizare în cod |
|---|---|---|
| toy0 | controler de joc | `Art` pentru categorii/hub-uri (`HomeView.tsx:393` index=i, secțiunile 0–…) |
| toy1 | clipboard cu bifă | `TestsHubView.tsx:29` (size 128) |
| toy2 | carte cu pălărie de absolvent | categorii |
| toy3 | bare colorate cu stea | `HomeView.tsx:147` (brand), comentariu: singura nefolosită de carduri |
| toy4 | cuburi cu plus | categorii / sugestii |
| toy5 | fulger | categorii |
| toy6 | carte cu ochelari | categorii |
| toy7 | cărți cu stele | categorii |
| toy8 | abac | sugestii grupul `num` (`GamesHubView.tsx:281`, `artIndexForGroup`) |
| toy9 | cuburi A/B | sugestii grupul `let` |
| toy10 | plăci memorie | sugestii grupul `mem` |
| toy11 | țintă cu săgeată | sugestii grupul `att` |
| toy12 | zaruri | sugestii grupul `spec` |
| toy13 | trofeu | `ResultView.tsx:36` (momente de rezultat) |
| toy14 | coroană | `ResultView.tsx:36` |
| toy15 | creier cu pălărie de petrecere | `ResultView.tsx:36` |
| toy16 | ghiveci cu plantă | `ProgressView.tsx:286` (size 56) |
| toy17 | cutie cadou | `ResultView.tsx:36` |
| toy18 | creier cu stea | `ResultView.tsx:36` |
| toy19 | puzzle | `ResultView.tsx:36` |
| toy21 | ceas cu alarmă | sugestii (`artIndexForGame`) |
| toy22 | pungă de cumpărături | sugestii |
| toy23 | calendar | sugestii |
| toy24 | fructe și stea | sugestii |

(Utilizările exacte ale indexurilor 13–24 le-am verificat doar prin `grep` pe `Art index=`; nu am parcurs fiecare ecran.)

### 1.3 Celelalte seturi de ilustrații

| Set | Cale | Nr. | Format | Transparență | Sursă în repo |
|---|---|---|---|---|---|
| Piese | `public/pieces/*.webp` | 119 | WebP | **cu alfa** (~55% pixeli transparenți, mediană) | **lipsă**: `gen/pieces/` nu există în repo, deși `scripts/pieces-webp.mjs` îl citește |
| Jocuri | `public/games/*.webp` | 54 | WebP | **cu alfa** (~66%) | **lipsă**: `gen/games/` nu există |
| Insigne | `public/badges/*.webp` | 19 | WebP | **cu alfa** (~52%) | `gen/badges/*.png` (19, 2048²) |
| Cursuri | `public/courses/*.webp` (+ `.jpg`) | 7 (ch1–6, cover) | WebP + JPEG | **cu alfa** (~59%) | `gen/courses/*.png` (7, 2048²) |
| Misiuni | `public/missions/*.webp` | 3 | WebP | **cu alfa** (~73%) | `gen/missions/*.png` (3) |
| Niveluri | `public/levels/*.webp` | 4 | WebP | **cu alfa** (~73%) | **lipsă**: `gen/levels/` nu există |
| UI | `gen/ui/play.png` | 1 | PNG 2048² | opac, fundal deschis | sursă pentru `Glyph`/buton (neconfirmat în cod) |
| Candidați | `art-candidates/*.png` | 9 (8 toy + planșă) | PNG 1024²/2048², opac | nu | — |
| Pictogramă | `public/icon.png` | 1 | PNG 512² | — | — |

Totalul fișierelor raster din repo (exclus `audit-ui/`, `.claude/`): 278 (230 WebP, 40 PNG, 8 JPEG).

---

## 2. Analiza stilului actual

Observații din foile vizuale (foaia 1 și foaia 3), nu din măsurători pe pixeli.

- **Proporții:** personajele sunt obiecte cu fețe, fără corp separat: capete mari, ochi-punct, obraji roz. Obiectul ocupă ~70% din cadru (`RAPORT-REMEDIERE-VIZUALA.md`, secțiunea 1), 2–3 forme mari per compoziție.
- **Perspectivă:** predominant frontală, cu ușoare înclinări (toy4, toy12). Nu există izometrie reală. Racheta R1 are perspectivă diagonală; R3 este frontală.
- **Lumină:** difuză, umbră moale aruncată sub obiect. Direcția luminii nu e constantă pe toată seria și nu am măsurat-o pe pixeli.
- **Textură:** mată, aplatizată, cu o umbrire discretă pe o latură. Nu există lucios, gradient 3D sau textură de hârtie în seria toy.
- **Contur:** navy închis, gros, uniform, colțuri rotunjite (stil „sticker”). Consecvent în toy0–24 și în piesele cu alfa. Excepții: contur alb-sticker discret pe câteva candidate (`DESIGN-REVIEW-IDENTITATE.md`, §9).
- **Volum:** plat, cu un singur plan de umbră. Nu există relief pronunțat.
- **Paletă:** pastel-bomboană (mentă, lila, bleu, galben soare, coral, piersică) pe fundaluri pastel; navy pentru contur; galben pentru accente (scântei, stele).
- **Expresivitate:** kawaii, jucăuș; fețe pe aproape toate obiectele; accente mici (scântei, linii de mișcare).

**Două familii de ilustrații (constatare):** seria `toy*` este **tile opac** (fundal pastel plin, bun pentru carduri); piesele, jocurile, insignele, cursurile, misiunile și nivelurile sunt **stickere cu alfa**. Stilul de desen este același, dar modul de prezentare diferă. Nu am judecat dacă diferența e intenționată.

**Probleme de consecvență observate:**
- **Racheta R1** este o scenă ilustrată, cu fundal indigo, fără contur navy și fără fețe. Nu respectă regulile seriei `toy` (contur, fețe, pastel).
- **Candidații din `art-candidates/`** au nume care se suprapun cu imaginile existente. Am comparat vizual toy13, toy14 și toy16: au aceleași subiecte (trofeu, coroană, plantă), cu tratament ușor diferit. Pe nume, toy15, toy17, toy18 și toy19 au aceleași subiecte cu cele existente (creier, cutie, creier, puzzle), dar **nu le-am comparat vizual** și nu știu dacă sunt variante sau înlocuiri. Nu există o decizie documentată care să spună ce se întâmplă cu fișierele existente.
- **Diferențe de „mână”** între toy0–7 și toy8–12 sunt documentate ca „comparabile” în `RAPORT-REMEDIERE-VIZUALA.md`.

---

## 3. Trei direcții artistice propuse

Toate trei sunt concepte, nu materiale aprobate. Subiectul e același (o rachetă cu o stea), iar compoziția și scara sunt identice (vezi planșa, §4).

### Direcția A — Sticker kawaii (continuarea seriei actuale)

- **Stil:** același limbaj ca `toy0–24`: contur navy gros, pastel plat, umbrire mată, fețe kawaii.
- **Racheta:** corp lung, cu fereastră cu față, aripioare pastel, flacără aplatizată, stea-accent lângă ea.
- **Obiectele toy:** aceleași reguli ca seria actuală; 2–3 forme mari; fețe pe obiecte.
- **Proporții:** capete/corpuri mari, ~70% din cadru.
- **Perspectivă:** frontală, ușor înclinată.
- **Lumină:** difuză, umbră moale dedesubt.
- **Textură:** mată.
- **Contur:** navy gros, uniform.
- **Lizibilitate la 49–72 px (card de telefon):** bună după judecata vizuală la 400 px; conturul navy ajută. **Nu am testat la dimensiunea reală.**
- **Avantaje:** coerență maximă cu cele 24 de toy și cu piesele; nu schimbă ilustrațiile existente; reguli deja documentate (`DESIGN-REVIEW-IDENTITATE.md` §9).
- **Dezavantaje:** risc de „ilustrație generică” dacă nu se diferențiază; nu rezolvă singură racheta R1 (care rămâne în alt stil).
- **Elemente existente păstrate:** tot setul toy0–24, Art.tsx, regulile de contur și pastel, fețele.

### Direcția B — Ilustrație luminoasă (fără contur)

- **Stil:** pictat-digital, fără contur negru, gradienți moi, lumină caldă din stânga sus, halou discret.
- **Racheta:** corp lilac-mentă cu hublou, perspectivă ¾, flacără cu strălucire, stea-glow în lateral.
- **Obiectele toy:** aceeași paletă, dar fără contur; volum prin gradienți.
- **Proporții:** păstrează capete mari, dar mai puțin „sticker”.
- **Perspectivă:** ¾, ușor înclinată.
- **Lumină:** caldă, din stânga sus, cu halouri.
- **Textură:** netedă cu gradienți, puțin granulată.
- **Contur:** absent sau foarte fin.
- **Lizibilitate la 49–72 px:** **probabil slabă** pe fundal pastel: fără contur, formele se topesc. Judecată vizuală, nu testată.
- **Avantaje:** mai „premium”, apropiată de R1 (scena pictată), ar putea uni racheta hero cu seria.
- **Dezavantaje:** rupe consecvența cu contur navy a celor 24 de toy și a pieselor; cere refacerea sau reinterpretarea a multe ilustrații; risc mare de incoerență.
- **Elemente existente păstrate:** doar paleta și subiectele; seria toy nu se păstrează ca atare.

### Direcția C — Plastic 3D ușor

- **Stil:** jucărie din plastic lucios, volume rotunjite, lumină de studio, umbră de contact, contur navy subțire.
- **Racheta:** corp lilac cu reflexii, hublou-bulă, aripioare mentă-plastic, stea-jucărie.
- **Obiectele toy:** volume 3D ușoare, reflexii; fețe kawaii păstrate.
- **Proporții:** capete mari, volume rotunjite.
- **Perspectivă:** frontală-¾, cu umbră de contact.
- **Lumină:** studio, din stânga sus, reflexii moi.
- **Textură:** lucioasă (plastic). Contravine regulii „umbrire mată” din `DESIGN-REVIEW-IDENTITATE.md` §9.
- **Contur:** navy subțire.
- **Lizibilitate la 49–72 px:** bună pe volum, dar reflexiile pot deveni zgomot mic. Judecată vizuală, nu testată.
- **Avantaje:** volum, senzație de jucărie reală; ar apropia racheta de obiectele 3D ale jocurilor.
- **Dezavantaje:** contravine regulii de textură mată; nu se potrivește cu seria 2D; costul de refacere e mare.
- **Elemente existente păstrate:** subiectele, fețele, paleta.

### Comparație

| Criteriu | A — Sticker kawaii | B — Ilustrație luminoasă | C — Plastic 3D ușor |
|---|---|---|---|
| Stil | 2D, contur navy, pastel mat | pictat, fără contur, gradienți | 3D ușor, lucios |
| Racheta | sticker, cu contur | scenă pictată, ¾ | jucărie 3D |
| Obiectele toy | aceleași ca acum | refăcute fără contur | volume 3D |
| Proporții | capete mari, 70% cadru | la fel, mai moi | la fel, volume |
| Perspectivă | frontală, ușor înclinată | ¾ | frontală-¾ |
| Lumină | difuză, umbră moale | caldă, halouri | studio, reflexii |
| Textură | mată | netedă, granulată | lucioasă |
| Contur | navy gros | absent/fin | navy subțire |
| Lizibilitate 49–72 px (judecată) | bună | slabă | bună, cu zgomot |
| Coerență cu seria actuală | **maximă** | slabă | slabă |
| Cost de refacere | minim | mare | mare |
| Păstrează ilustrații existente | **da, toate** | nu | nu |
| Conflict cu reguli documentate | nu | da (contur) | da (textură mată) |

---

## 4. Planșa comparativă

Fișier: `audit-ui/p21-direction-artistica/planșă-comparativa-P21.png` (aceeași scară, 400 px, același subiect).

- Referința: `art-candidates/toy20-insigna-racheta.png` (stilul actual al seriei toy).
- Conceptele A, B, C: `concept-A-sticker-kawaii.png`, `concept-B-ilustratie-luminoasa.png`, `concept-C-plastic-3d-usor.png`.

**Acestea sunt concepte generate din prompt, nu materiale aprobate și nu înlocuiesc nimic din repo.** Au fost generate fără imagine de referință, deci stilul lor e doar aproximativ egal cu referința.

---

## 5. Recomandarea mea

**Recomand Direcția A — Sticker kawaii.** Argumente:

1. **Coerență:** toate cele 24 de imagini `toy*` și piesele, jocurile și insignele au același limbaj (contur navy, pastel mat, fețe). A nu schimbă nimic din ce există.
2. **Regulile documentate:** `DESIGN-REVIEW-IDENTITATE.md` §9 și `RAPORT-P20.md` cer contur navy, umbrire mată și fețe kawaii. B și C încalcă cel puțin una.
3. **Lizibilitate la card:** conturul navy păstrează forma la dimensiuni mici; B riscă să se topească pe fundal pastel.
4. **Cost:** A se poate face incremental; B și C cer refacerea seriei.

**Ce rămâne deschis în recomandarea A:** racheta hero R1 (`orbit.jpg`) nu respectă seria. Dacă vrei să rămână coerent, racheta hero trebuie refăcută în stilul A — dar asta e o etapă separată și cere aprobarea ta.

**Recomandarea nu presupune nicio modificare încă.**

---

## 6. Proveniență și drepturi

### 6.1 Ce s-a putut stabili din repo

| Material | Sursă stabilită | Dovadă | Drepturi |
|---|---|---|---|
| `toy0–7` | Adăugate în PR #41 (merge `4a94827`, 2026-12-20) | `git log`; `RAPORT-REMEDIERE-VIZUALA.md` §1: „fișierele-sursă nu există în repo — doar webp-urile finale” | **necunoscute**: generator și termeni nedocumentați |
| `toy8–12` | „Generate” (raport de remediere) | `RAPORT-REMEDIERE-VIZUALA.md` §2 și §5: generare cu referință de stil | **necunoscute**: termenii generatorului nu sunt verificați; promptul nu e păstrat |
| `toy13–24` | Candidați și lot de generare (P12, `art-candidates/`, `gen/`) | `P12-ILUSTRATII-INVENTAR.md`; commit `b345aad` (toy24) | **necunoscute**, aceeași observație |
| `gen/badges`, `gen/courses`, `gen/missions`, `gen/ui` | Surse PNG 2048² în repo | fișiere prezente | **necunoscute** |
| `gen/pieces`, `gen/games`, `gen/levels` | **Lipsesc din repo** | `scripts/pieces-webp.mjs` le citește, dar directoarele nu există | nu se pot verifica |
| `public/orbit.jpg` | Adăugată în PR #41 (`4a94827`) | `git log` | **necunoscute**; nu e documentată nicăieri |
| `public/icon.png` | necunoscută | — | necunoscute |
| `art-candidates/*` | Generate pentru revizuire (`RAPORT-REMEDIERE-VIZUALA.md`) | documentat în repo | **necunoscute** |

### 6.2 Ce nu există în repo

- Nu există fișier `LICENSE` sau `CREDITS` în repo.
- Nu există nicio declarație despre licența sau drepturile ilustrațiilor.
- Nu am găsit termenii de utilizare ai generatorului de imagini. Nu le-am verificat, deci nu pot spune dacă rezultatele generate sunt utilizabile comercial.

**Concluzie:** nicio ilustrație din repo nu are proveniență și drepturi **confirmate**. Nu atribui licențe sau drepturi fără dovezi.

### 6.3 Propunere de documentare pentru ilustrațiile viitoare

Un fișier `public/ILUSTRATII-REGISTRU.md` (sau un JSON lângă `public/`) cu o intrare per fișier:

- **fișier** (cale) și **dimensiuni/format**;
- **proveniență:** `generat` / `creat manual` / `achiziționat` / `licență externă`;
- **instrument și versiune** (dacă e generat), **data**, **promptul** sau referința către el;
- **sursă editabilă** (cale în repo), obligatorie pentru ilustrațiile noi;
- **drepturi:** termenii instrumentului sau ai licenței, cu link și data verificării;
- **autor/persoană responsabilă** și **decizia de aprobare** (data, cine).

Regula: nicio ilustrație nouă nu intră în `public/` fără intrare în registru. Pentru ilustrațiile existente fără proveniență, registrul le marchează „necunoscut” până la verificare.

---

## 7. Fișierele care ar putea fi afectate într-o etapă ulterioară

Doar listă, nu modificări. Fiecare fișier se schimbă numai după aprobare.

- **Imagini:** `public/toy0–24.webp` (și `toy20` dacă se decide), `public/orbit.jpg`, `public/icon.png`, `public/pieces/*`, `public/games/*`, `public/badges/*`, `public/courses/*`, `public/missions/*`, `public/levels/*`, `art-candidates/*`, `gen/*`.
- **Cod care le referă:** `src/components/Art.tsx` (un singur punct de randare pentru toy); `src/app/dashboard.css` (`.sky`, `.orbit`, media queries la `:733`, `:821`); `src/app/layout.tsx` (OG/Twitter la `:27,33`); `src/components/Glyph.tsx` (glifa `rocket` la `:106`, maparea emoji la `:526`, maparea jocurilor la `:271–333`); `src/screens/HomeView.tsx` (`Art` la `:147`, `:393`); `src/screens/GamesHubView.tsx:281`; `src/screens/ResultView.tsx:36`; `src/screens/TestsHubView.tsx:29`; `src/components/ProgressView.tsx:286,396,599`; `src/lib/courseMathContent.ts` (căile `img` la `:71–2124`); `src/lib/constants.ts` (`artIndexForGame` / `artIndexForGroup`, dacă există în acel fișier).
- **Scripturi:** `scripts/pieces-webp.mjs`, `scripts/pieces-transparent.mjs`, `scripts/build-livrare.py` (comentariul „toy20 — nu există”).
- **Teste:** cele care verifică indexuri sau căi de imagini (de căutat înainte de modificare).
- **Documentație:** `DESIGN-REVIEW-IDENTITATE.md`, `RAPORT-REMEDIERE-VIZUALA.md`, `RAPORT-P20.md` (galeria menționează regulile de ilustrație).

---

## 8. Ce nu am putut verifica

- **Skill-ul „Art Direction”** nu există în `.claude/skills/`; am folosit metoda din brief.
- **Măsurători pe pixeli:** lumina, proporțiile și umbrele sunt descrieri vizuale, nu măsurători.
- **Lizibilitatea la 49–72 px** pe telefon: am judecat vizual la 400 px, nu am randat cardurile reale la dimensiunea finală.
- **Candidații toy15, toy17, toy18, toy19:** nu i-am comparat vizual cu cele existente.
- **Utilizarea exactă** a indexurilor toy21–24 și a tuturor imaginilor de cursuri, misiuni și niveluri: doar prin `grep`, nu prin parcurgerea ecranelor.
- **Decizia „toy20 — nu există”:** am găsit doar comentariul din `scripts/build-livrare.py`. Nu am găsit o decizie formală.
- **Drepturile și termenii generatorului** de imagini: neverificate.
- **Surse lipsă:** `gen/pieces`, `gen/games`, `gen/levels` nu există în repo, deci nu pot verifica sursele celor 177 de imagini din `public/pieces`, `public/games`, `public/levels`.
- **Concepte A, B, C:** generate fără imagine de referință; stilul lor e doar aproximativ egal cu referința.
- **Randare în aplicație:** nu am rulat aplicația pentru această etapă; nu s-a verificat cum arată ilustrațiile în cardurile reale, în RO și RU, în light și dark.

---

## Decizia așteptată de la tine

1. Direcția: **A** (recomandată), **B** sau **C**?
2. Racheta hero (`orbit.jpg`): păstrăm, refacem în direcția aleasă sau o înlocuim? (cere etapă separată)
3. Candidații `art-candidates/toy13–20`: sunt înlocuiri ale seriei existente sau variante? (decizie de nume)
4. Regula de proveniență: aprobi registrul din §6.3?
