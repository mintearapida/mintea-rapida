# Raport P51–P75

Stare de pornire: `main` la `6457228` (PR #77 merged). Nu s-a publicat nimic fără acord.
Skill-uri: instalate în `.claude/skills/` (mapare la cele mai apropiate, a se vedea fiecare prompt).

## P51 — Grila pentru telefoane (Responsive CSS)
- **Măsurat** (`/tmp/p51.mjs`, Chromium headless, 320/375/430 px, rutele `/`, `/jocuri`, `/cursuri`, `/teste`, `/progres`): `scrollWidth == clientWidth` pe toate; zero derulare orizontală.
- **Constatat**: pe `/jocuri` cercul decorativ `-top-5 -right-5` (`aria-hidden`, `pointer-events-none`) iese din card, dar nu produce derulare și nu acoperă comenzile.
- **Reparat**: titlul misiunii zilei era tăiat cu „…” la 320 px (`hub-sub truncate`). Acum `hub-sub break-words`, cu text complet pe mai multe rânduri. Capturi: `audit-ui/p51-telefon/jocuri-320-before.png` și `jocuri-320-after.png`.
- **Fișiere**: `src/screens/GamesHubView.tsx`.
- **Teste**: `src/screens` 55/55.
- **Neverificat**: dispozitive reale, Safari iOS, 200% zoom (P58), grila `TestsHubView` la înălțimi mari de text.

## P52 — Tablete și orientare (Adaptive Layout)
- **Test** (`/tmp/p52.mjs`, Chromium, mobil 768×1024 → 1024×768 → 568×320, joc „Calcul rapid” nivel Ușor pornit): întrebarea, butoanele (9) și nodul DOM al jocului rămân identice după rotire (`sameDomAfterRotate: true`). Nu există JS care să remonteze jocul la redimensionare; `key` e doar pe joc, nivel și `playNonce` (`GameView.tsx`).
- **Constatat** la 568×320 (ecran împărțit): modalul „Cum se joacă” ocupa toată înălțimea, iar titlul și iconul ieșeau din ecran fără posibilitate de derulare.
- **Reparat**: `src/components/RulesModal.tsx` — overlay cu `overflow-y-auto`, panou cu `my-auto`. Captura după: `audit-ui/p51-telefon/rotatie-split-568x320.png` (titlul vizibil, butonul derulabil).
- **Teste**: `p41-demonstratie`, `p17-overlays` 18/18.
- **Neverificat**: timpul rundei nu a fost măsurat în timpul rotirii (doar textul „30s” și DOM-ul); tableta reală și modul de ecran împărțit nativ (Android/iPadOS).

## P53 — Zone sigure pe mobil (Mobile Web)
- **Starea**: pagina nu are `viewport-fit=cover`, deci browserele țin conținutul în zona sigură; `env(safe-area-inset-*)` era folosit doar în `globals.css` pentru antet/subsol.
- **Test** (`/tmp/p53.mjs`, `/cont`, 360×640 și 360×360 ca tastatură deschisă): câmpul de parolă rămâne vizibil după focus (y=364 și y=154); butonul de jos are spațiu sub el.
- **Schimbare**: `src/screens/LoginView.tsx`, containerul principal primește `pb-[max(1.5rem,env(safe-area-inset-bottom))]`. Măsurat: 24 px spațiu sub acțiuni (`bottomPadding: 24px`), butonul de jos la y=612 din 640.
- **Teste**: `src/screens` 55/55.
- **Neverificat**: bara dinamică Safari/Chrome reală, tastatura virtuală nativă (simulată prin înălțime redusă), decupaje reale. Browserul Chromium de test nu le emulează.

## P54 — Ținte tactile (Touch UX)
- **Măsurat** (`/tmp/p54.mjs`, 375×740, `/`, `/cont`, `/progres`) înainte: RO/RU 38×20, „Arată parola” 28×28, rânduri sunet/temă/vibrații 42 px.
- **Schimbări**:
  - `src/components/ProgressView.tsx`: pastilele RO/RU și rândurile „Efecte sonore”, „Temă întunecată”, „Vibrații” au `min-h/min-w 44px`.
  - `src/screens/LoginView.tsx`: „Arată parola” are 44×44 (`right-1`); câmpul are `pr-12` ca să nu se suprapună textul cu butonul.
- **Deja la 44 px**: butoanele „Înapoi” și de limbă din antet (`toy-icon-btn`, `min 44px`), `LangToggle`.
- **Rămas sub 44 px (nu e în lista cerută)**: linkurile text din subsol (16–20 px, linkuri inline), „Toate jocurile”/„Clasament” (31 px), „Joacă” pe progres (24 px). Le-am lăsat ca să nu schimb nav-ul fără verificare pe dispozitiv.
- **Hover-only**: nu am găsit acțiuni care să existe doar la hover; ochiul de la parolă are și focus vizibil.
- **Neverificat**: atingerea pe telefon real, dimensiunea simbolului vs. zona (simbolul rămâne la 20 px).

## P55 — Parcurs cu tastatura (Keyboard Accessibility)
- **Test** (`/tmp/p55.mjs`, 1366×768, 45 de Tab-uri de la `/`): ordinea: linkul „Sari la conținut”, logo, Acasă, Jocuri, Cursuri, Teste, Progres, setările (sunet, temă, limbă), „Intră în cont”, „Începe provocarea”… 26 de opriri distincte, apoi ciclul se reia. Nu există capcană de tastatură. Fiecare element focalizat are contur vizibil.
- **Constatat 1**: după Enter pe „Jocuri” din navigare, focusul cădea pe `BODY` (elementul apăsat dispărea). Tab-ul următor pornea de la începutul paginii.
  - **Reparat**: `src/App.tsx` — la schimbarea `view` focusul se mută pe `<main id="continut">` (are deja `tabIndex=-1`), doar dacă focusul s-a pierdut (`BODY` sau element eliminat). Verificat: după Enter focusul e pe `MAIN`, iar Tab-ul următor intră în „Înapoi”.
- **Constatat 2**: elementul focalizat putea sta cu marginea de jos chiar la marginea ecranului.
  - **Reparat**: `src/app/globals.css` — `scroll-padding-bottom: 24px` pe `html`. Măsurat: elementul focalizat are acum `bottom=745` la înălțime 768.
- **Teste**: suita completă 78 fișiere / 551 teste verde; eslint fără erori pe fișierele modificate.
- **Neverificat**: traseul complet până la rezultat cu tastatura (necesită joc complet) și VoiceOver/NVDA (P56).

## P56 — Cititoare de ecran (ARIA Review)
- **Scanare** (`/tmp/p56.mjs`, `/`, `/jocuri`, `/progres`, `/cont`): zero butoane/linkuri fără nume accesibil, zero imagini fără `alt`, zero SVG-uri decorative neascunse. Nu s-a modificat nimic pentru aceste pagini.
- **Constatat**: jocurile nu anunțau rezultatul alegerii; regiunile live lipseau complet. Feedbackul era doar vizual (`+5`, contur verde/roșu).
- **Reparat**:
  - `src/components/gameModes/shared.tsx` (opțiunile pentru „Calcul rapid” și modurile cu alegere): regiune `role="status" aria-live="polite"` (sr-only). După alegere anunță „Corect” sau „Greșit. Răspunsul corect era: X”. Răspunsul nu apare înainte de alegere.
  - `src/components/LightningQuiz.tsx` (cronometrat, `ChallengeView`): același anunț după alegere; mesajul „Timpul a expirat!” primește `role="status"` și se anunță o singură dată.
  - `src/lib/translations.ts`: cheia RU „Răspunsul corect era” → „Правильный ответ был”. („Corect”, „Greșit” existau deja.)
- **Decizie**: cronometrul nu are regiune live (nu se citește la fiecare secundă). Am încercat și un anunț în `SinglePlayerGame`, dar a dublat anunțul din opțiuni; l-am scos (`git checkout` pe acel fișier, după ce am verificat că nu avea alte modificări).
- **Verificare**: `/tmp/p56b.mjs`, trei răspunsuri la „Calcul rapid”: fiecare dă exact un anunț (`Greșit. Răspunsul corect era: 9`, `…: 7`, `…: 0`). Suita completă: 551/551.
- **Neverificat**: VoiceOver și NVDA (nu sunt disponibile în sandbox); modul de anunț (volum, întreruperi) pe dispozitiv real. Descrierea desenelor decorative din joc nu a fost auditată pe toate modurile.

## P57 — Contrast în toate stările (WCAG Audit)
- **Metodă** (`audit-ui/p57-contrast-measure.mjs`, Chromium, 1366×768, `/`, `/jocuri`, `/progres`, `/cont`, `/teste`, teme luminoasă și întunecată): pentru fiecare nod cu text, culoarea efectivă a textului și fundalul compus din elementele părinte (cu opacități). Nodurile cu gradient sau imagine de fundal sunt numărate separat („nemăsurate”).
- **Înainte**: 7 perechi de text sub prag pe `/`, 11 pe `/jocuri`, 20 pe `/progres`, 6 pe `/cont` (temă luminoasă) și eșecuri și în temă întunecată (`/cont` violet 3.07:1).
- **Corectat în tokenuri** (`src/app/globals.css`, `src/app/dashboard.css`), nu în selectori locali:
  - `--h-5b6a91` → `#3f4d70` (lumină), `--h-71819f` → `#4a5878`, `--h-8397bb` → `#4a5878`, `--sub` → `#343e5c`.
  - `--h-19a352` → `#137a3d` (text verde), `--h-e23b48` → `#d02f3d` (lumină), `--h-3478c9` → `#2f6fbf` (lumină) și `#3a6fc4` (întunecată).
  - Token nou `--h-link`: `#5a3fd6` (lumină), `#a58bff` (întunecată), folosit pentru linkurile din `LoginView` și `LegalPages` (6 locuri) și butonul „Sunt părinte”.
- **Schimbare de componentă**: `ProgressView.tsx` — pastilele active verzi au text `#052e16` în loc de alb (alb pe `#26cc6b` avea 2.1:1).
- **Rezultat după** (text plat măsurat): luminoasă 0 eșecuri pe `/jocuri`, `/progres`, `/teste`; 2 eșecuri pe `/` și `/cont` (separatorul „·”, decorativ, 2.39:1). Întunecată: 0 pe `/`, `/jocuri`, `/cont`, `/teste`.
- **Rămas și justificat**:
  - „·” (separatoare) — text incidental, exceptat de WCAG.
  - „Joacă” alb pe `#f2496b` în temă întunecată, 3.53:1 — este un control; criteriul din prompt cere 3:1 pentru controale esențiale. Nu l-am schimbat, ca să nu slăbesc accentul întunecat (textul roșu pe fundal întunecat ar scădea sub 4.5).
  - Textele pe gradient/imagine (≈12 pe `/`, 5 pe `/jocuri`) nu au fost măsurate; aici e nevoie de captură și test pixel.
- **Teste**: suita completă 78/551 verde.
- **Neverificat**: focus ring pe toate stările (doar `:focus-visible` existent, nemăsurat ca raport), starea de eroare și de succes din formulare (nu s-au declanșat), temă întunecată pe `/progres` text gradient.

## P58 — Zoom și text mărit (Inclusive Design)
- **Zoom**: nu există `maximum-scale` sau `user-scalable=no` în `src/app` și `src/components` (zoomul utilizatorului rămâne activ).
- **Metodă**: nu am putut apăsa zoom 200% în Chromium headless. Am folosit echivalentul de reflow WCAG: lățime de 320 CSS px (≈ 200% pe un ecran de 640 px), în română și rusă. Script: `audit-ui/p58-zoom-text-clip.mjs`.
- **Constatat și reparat**:
  - `/` (hero): titlul „Provocarea zilei” stătea lipit de marginea de sus a bannerului; glifele păreau tăiate. `src/app/dashboard.css` (`.hero-copy`, mobil): `padding: 22px 8px 24px` în loc de `0 8px 24px`.
  - `/progres` (RO și RU): trei texte cu `truncate` tăiau misiuni și nume de joc („Набери 30 очков в игре «Быстрый счёт»…”). `src/components/ProgressView.tsx`: `truncate` → `break-words` (linii 494, 573, 660). După: 0 texte trunchiate pe `/progres`.
- **Măsurat după**: `/cursuri`, `/teste`, `/progres`, `/cont` în RO și RU: 0 texte tăiate. `/` în RU: 0. Verificarea precisă (`/tmp/p58b.mjs`) pe `/` și `/jocuri`: 0 texte cu adevărat tăiate.
- **Fals pozitiv**: pe `/jocuri`, containerele cu `overflow:hidden` au decorațiuni care ies din card; textul nu e tăiat.
- **Rămas**: cardul „Cursuri” de pe `/` (RO) are înălțime 110 px și conținut 115 px. Doar marginea de jos (≈7 px) e tăiată; textul e întreg. Nu am schimbat grila.
- **Teste**: `src/components`, `src/screens`, `src/__tests__` 216/216.
- **Neverificat**: zoom real 200% al browserului, text mărit din setările sistemului (Android/iOS), modul RU al regulilor jocului la 200% pe toate jocurile.

## P59 — Sunet și mișcare reduse (Sensory Accessibility)
- **Starea**: sunetul e salvat în `mr_sound` (`src/lib/sound.ts`) și se schimbă doar din comutatorul din progres. `prefers-reduced-motion` e tratat în `globals.css` (3 blocuri) și `html.mr-reduced-motion` din prefs.
- **Verificat în browser** (`/tmp/p59.mjs`, `reducedMotion: 'reduce'`): cu `mr_sound=false`, după pornirea și terminarea unei runde „Calcul rapid”, valoarea rămâne `false`. Modul de mișcare redus e activ.
- **Constatat**: `.anim-score-rise` (punctajul „+5”, „−2”) se termina cu `opacity: 0`, iar regula globală pentru mișcare redusă (`animation-duration: 0.01ms`) îl făcea invizibil. Efect esențial care depindea de animație.
- **Reparat**:
  - `src/app/globals.css`: `.anim-score-rise { animation: none }` doar sub `prefers-reduced-motion` și `html.mr-reduced-motion`. Animația normală rămâne.
  - `src/components/SinglePlayerGame.tsx`: burst-ul se șterge după 900 ms (înainte rămânea în DOM). Cleanup la fiecare eveniment nou.
- **Echivalent vizual pentru sunete**: la jocurile cu alegere, răspunsul corect/greșit e marcat prin culoare **și** prin pictogramă (✓ / ✕) și text (anunțul din P56). Numărătoarea e text vizibil.
- **Ce nu am putut verifica**: burst-ul „+5” în browser (jocul „Calcul rapid” nu creează punctaj animat; modurile care apelează `hit()` nu au fost parcurse). Verificarea e prin CSS și testele existente (551/551).
- **Neverificat**: sunetele reale (nu se pot asculta în sandbox), efectul de sărbătoare la final (`confetti`, eliminat în P27), vibrațiile pe telefon.

## P60 — Alternative la presiunea timpului (Accessible Learning)
- **Starea**: „Antrenament rapid” (`src/screens/GamesHubView.tsx`) exista, dar folosea jocuri cu cronometru de 30 s (`calc`, `odd`, `green`) și nu excludea scorul din clasament. Textul spunea „nu ai nevoie de record”, dar scorul intra în record și în progres.
- **Decizie**: antrenamentul folosește doar jocuri care se termină prin runde, fără cronometru: `flash`, `read`, `pairs` (`src/useApp.tsx`, `startQuickWorkout`). Jocurile cu cronometru nu au o încheiere fără timp (`SinglePlayerGame` se termină doar când expiră cronometrul), deci nu le-am scos din competiție.
- **Scorul competitiv e protejat**: în `handleGameEnd` (`src/useApp.tsx`), dacă `quickWorkout` e activ, funcția iese devreme. Nu scrie în `best`, `wk`, progres, insigne, baza de date (`score`, `round`). Afișează rezultatul cu `stars: 0`, `isRecord: false`.
- **Anunț înainte de start**: textul din hub spune „3 jocuri fără cronometru … Antrenamentul nu schimbă recordurile.” (RO și RU în `src/lib/translations.ts`).
- **Verificat**: în browser (390 px, RO), „Începe” pornește jocul; textul de pe hub e cel nou; nu apare cronometrul cu secunde (bara din `timebar-track` e indicator de progres pentru jocurile fără timp). Vitest 78/551; `tsc` OK.
- **Neverificat**: încheierea completă a unei runde de antrenament în browser (nu am jucat până la final), deci că nu s-a scris nimic în `mr_best` și în baza de date. Verificarea e prin codul din `handleGameEnd`. Jocurile `calc`/`odd`/`green` fără cronometru (nu sunt implementate, ar necesita limită de runde în motoarele de joc).

## P61–P75 — rezumat (detalii în rapoartele din subfoldere)

| Prompt | Rezultat | Raport |
|---|---|---|
| P61 Vocea Mintea Rapidă | Ghid de voce, 10 mesaje rescrise (RO și RU) | `p61-voce/GHID-VOCE.md` |
| P62 Română | Plural corect după 20 („de zile”), test 1/2/19/20/101 | `p62-romana/RAPORT-P62.md` |
| P63 Paritate RO/RU | Script de paritate; 0 chei RU lipsă, 0 variabile nepotrivite | `p63-paritate/RAPORT-P63.md` |
| P64 Rusă | Corectată „звёзды”; lista pentru revizor nativ; nu e aprobată | `p64-rusa/RAPORT-P64.md` |
| P65 Schimbarea limbii | Verificată pe build curent; text românesc în RU eliminat din rutele verificate; textul cuvintelor din jocul de citire rămâne în română (de decis de produs) | `p65-limba/RAPORT-P65.md` |
| P66 Mesaje de eroare | Mesaje fără detalii interne; sesiune expirată anunțată; un caz (șah) fără buton dedicat | `p66-erori/RAPORT-P66.md` |
| P67 Părinți | Afirmații verificate în cod; e-mailul exclus; contact WhatsApp | `p67-parinti/SECTIUNE-PARINTI.md` |
| P68 Calitatea întrebărilor | 300 exerciții, 9648 de eșantioane; 2 corecturi; 0 probleme după corecturi | `p68-curriculum/RAPORT-P68.md` |
| P69 Terminologie | Glosar bilingv; 3 etichete RU aliniate; chei RO neschimbate | `p69-glosar/GLOSAR.md` |
| P70 Revizie finală | Blocaj: date reale ale operatorului lipsă în paginile legale; texte legale RU neterminate | `p70-revizie/RAPORT-P70.md` |
| P71 Buget | Măsurători reci pe mobil; bugete propuse; 654 → 575 KB pe `/` după P72 | `p71-buget/` (`inainte.json`, `dupa-p72.json`) |
| P72 Imagini | Variante WebP ale rachetei (720/1100/1600) și ilustrației testului (448); −58 % până la −84 %; margini verificate | `p72-imagini/RAPORT-P72.md` |
| P73 LCP | Racheta se descarcă devreme (3,2 s → 0,2 s); LCP 3,99 s în laborator: încă peste 2,5 s, cauza e bootul JS | `p73-lcp/RAPORT-P73.md` |
| P74 Stabilitate | CLS ≤ 0,02 pe toate rutele; niciun buton nu se mută după apariție; restaurarea sesiunii neverificată | `p74-stabilitate/RAPORT-P74.md` |
| P75 Module de joc | 9 ecrane la cerere; JS inițial −16 KB transfer; revenirea în joc 0 KB | `p75-jocuri-lazy/RAPORT-P75.md` |

Nimic din P51–P75 nu e publicat. Ținta LCP 2,5 s nu e atinsă în laborator. Datele reale p75 lipsesc.

## Actualizare — implementare finală (după acordul „implementează totul”)
- **P65**: decizia despre cuvintele din jocul de citire e documentată (rămân în română, intenționat).
- **P66**: șahul nu are buton dedicat, fiindcă resincronizarea automată există. Mesajul e corect.
- **P70**: titluri și descrieri RU implementate (49 de jocuri, 0 lipsuri). Placeholderele legale rămân blocate: au nevoie de datele operatorului. Textul juridic RU necesită un jurist.
- **P73**: `Client.tsx` nu mai încarcă aplicația într-un al doilea val. LCP 830 ms fără throttling; 3,6 s sub Slow 4G + CPU 4x. Ținta 2,5 s e atinsă doar fără throttling. Fără date de teren nu o declar atinsă.
- **P74 și P71/P75 (cont autentificat)**: restaurarea sesiunii și intrarea în ProgView, LbView, ChessView, ParentReportView din cont real nu pot fi verificate: sandbox-ul nu are cont. Nu le declar verificate.
- **Publicare**: nimic nu e combinat în `main` și nu e publicat. Așteaptă aprobarea explicită.
