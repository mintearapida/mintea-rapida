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
