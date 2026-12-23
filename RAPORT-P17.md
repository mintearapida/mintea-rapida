# RAPORT P17 — Ferestre și meniuri (Interaction Design)

**Data:** 2026-12-23 · **Branch:** `arena/f714f306-mintea-rapida` · **Stare:** implementat + verificat local; **fără push / PR / deploy** (așteaptă acordul explicit).

---

## 1. Inventarul inițial („înainte")

### Meniuri (neblocante)
| Suprafață | Starea găsită |
|---|---|
| **Meniul de limbă** (HomeView, butonul „RO ⌄") | `aria-label` + `aria-expanded` corecte; **fără** `aria-haspopup`, `aria-controls`, fără rol pe container; un singur container `.options` randomizat pentru limbă ȘI cont; închidere: pointerdown în exterior + Escape (listener pe document); **zero** gestionare a focusului. |
| **Meniul contului** (HomeView, „👤") | **Fără** `aria-expanded`/`aria-haspopup`; același container comun; „Ieși din cont" direct, fără confirmare. |
| **LangToggle** (RO↔RU, comutator instant) | NU e meniu — rămâne comutator (decizie păstrată). |

### Dialoguri (modale)
| Suprafață | Starea găsită |
|---|---|
| **RulesModal** („Cum se joacă") | `role="dialog"` + `aria-label` + focus buton ✓; **fără** focus-trap (Tab scapă în pagină), **fără** revenirea focusului (focus pierdut pe body la Escape). |
| **ParentGate** („Verificare pentru părinți") | `role="dialog"` ✓; **fără** Escape, **fără** buton de anulare (singura cale: răspuns corect la calcul); focus pe input ✓; TTL 5 min în `localStorage` (`mr_parent_gate_at`). |
| **CopyDialog** („Copiază textul de mai jos", ChallengeView) | **Fără** `role`, `aria-label`, Escape, trap. |
| **Pauza** (SinglePlayerGame) | **Fără** `role="dialog"`, fără mutarea focusului; Escape = comută pauza (comportament documentat, **păstrat**). |

### Pseudo-modale fără ARIA (`fixed inset-0 … z-50`)
- **BoardGames**: un singur dialog cu 6 tipuri de conținut (confirmare „Ieși din joc?", ofertă/promoție, răspuns la remiză etc.).
- **DuelGame**: părăsirea duelului („Ce vrei să faci?").

### Probe reale „înainte" (Playwright pe build-ul P16)
- Meniul de limbă: în viewport la 360/1280 ✓; Escape → închis + focus pe declanșator ✓; **Tab după deschidere sare la „Intră în cont"** ✗; clic exterior + touch → închid ✓.
- RulesModal: **Tab×6 scapă în spatele dialogului** ✗; Escape închide, dar **focusul se pierde** ✗.
- Pauză: **fără role/focus** ✗.
- ParentGate: **niciun buton de închidere** (doar „Deschide"), **Escape ineficient** ✗.

---

## 2. Arhitectura aleasă + justificare

**Un singur model comun, cu două clase de strat** — exact împărțirea cerută:

- **`src/lib/overlay.ts`** — stivă unică de straturi (`kind: 'menu' | 'dialog'`), cu:
  - **un singur listener Escape** pe `document` (atașat 0→1, detașat 1→0 — verificat că nu rămâne nimic după demontare); Escape e consumat cât timp stiva nu e goală și **execută doar stratul superior CARE PERMITE ÎNCHIDEREA** (`onEscape: null` = consumat, fără efect — ex. „Alege piesa", răspunsul la remiză);
  - **`useModalFocus`** (doar dialoge): focus inițial (țintă explicită → primul focusabil → container), **focus-trap** Tab / Shift+Tab, restaurarea focusului la închidere cu lanțul: focusul în **dialogul rămas deschis** (dacă mai există unul — nu mutăm focusul în spatele lui) → **declanșatorul** (dacă mai există, e în DOM și utilizabil — `body`/`html` excluse ca „declanșator valid") → **fallback** explicit (ex. containerul de joc, pentru declanșatori demontați);
  - **`useMenuFocusReturn`** (meniuri): NU mută focusul la deschidere (neblocant!), urmărește `focusin` cât e deschis, iar la închidere restaurează focusul pe declanșator **doar dacă** focusul era în interiorul meniului sau s-a pierdut pe `body` — nu fură focusul când utilizatorul a dat clic în altă parte.
- **`src/components/ModalDialog.tsx`** — dialogul modal comun: `role="dialog"` + `aria-modal` + `aria-label`, `tabIndex={-1}`, focus gestionat; **NU se închide la clic exterior** (decizia aprobată ① — doar buton dedicat sau Escape); clase de overlay/panou personalizabile → **aspectul fiecărui dialog a rămas identic**.

**De ce așa:** un singur mecanism de Escape/straturi elimină conflictele (două dialoge suprapuse, Escape care închide două lucruri deodată); separarea menu/dialog păstrează semantica cerută: meniurile rămân **neblocante** (fără trap, fără `aria-modal`, fără furt de focus), dialogurile rămân **modale** (fundal blocat prin overlay, trap, focus returnat). Fără biblioteci noi; regulile jocelor și fluxurile de autentificare **neatinse**.

**Semantică accesibilă (condiția 1):** NU s-a aplicat `role="menu"/"menuitem"` dropdown-urilor — s-a păstrat **HTML nativ cu butoane** (calea aprobată); în schimb: `aria-haspopup="true"` + `aria-controls` + `aria-expanded` pe declanșatori, opțiuni accesibile prin Tab (ordine DOM: declanșator → opțiunile lui → restul), plus navigare cu săgeți (ArrowDown/ArrowUp/Home/End) pe opțiuni.

---

## 3. Fișiere

**Noi:** `src/lib/overlay.ts`, `src/components/ModalDialog.tsx`, 4 fișiere de teste (+41 teste), capturi în `audit-ui/p17-meniuri/`.

**Modificate:**
| Fișier | Ce s-a schimbant |
|---|---|
| `src/components/RulesModal.tsx` | Rescris pe ModalDialog: trap, focus „Am înțeles", Escape, `trigger?`/`fallbackFocus?`; aspect identic. |
| `src/components/ParentGate.tsx` | Rescris pe ModalDialog: + buton **„Anulează"**, Escape anulează, `onCancel` obligatoriu; **anularea NU atinge cheia `mr_parent_gate_at`** (nu deblochează). |
| `src/screens/ParentReportView.tsx` | `gateOpen` condiționat + `backRef` (focus revine pe „Înapoi la progres"); anularea închide doar poarta — pagina rămâne încuiată. |
| `src/components/ChallengeView.tsx` | `CopyDialog` mutat pe ModalDialog (label, focus pe textarea, Escape, trap); exportat pentru testare. |
| `src/components/BoardGames.tsx` | Dialogul unic → ModalDialog cu `dlgLabel` din chei `tr` existente + **`dlgEscapeNeutral`**: promoție/ofertă NU se închid prin Escape (`onEscape: null`), restul Escape = „continuă" (neutru); butonul „Continuă…" focalizat. |
| `src/components/DuelGame.tsx` | „Ce vrei să faci?" → ModalDialog (Escape = închide, focus „▶️ Continuă duelul"). |
| `src/components/SinglePlayerGame.tsx` | Pauza → ModalDialog `tr('Pauză')` (focus „Continuă"), `gameAreaRef` + `tabIndex={-1}` ca fallback de focus; **comutarea Escape→pauză, existentă, NEATINSĂ**; RulesModal primește același fallback. |
| `src/screens/HomeView.tsx` | Meniuri despărțite `#mr-lang-menu`/`#mr-user-menu`, randate imediat după declanșatori; atribute ARIA complete; `useEscapeLayer` + `useMenuFocusReturn`; săgeți pe opțiuni; „Ieși din cont" → sign-out direct, **fără dialog** (decizia ③); pointerdown-exterior păstrat. |
| `src/screens/PickView.tsx` | `rulesBtnRef` pe butonul „?" + `trigger` explicit pentru RulesModal. |
| `src/app/dashboard.css` | `.options` primește `max-width: calc(100vw - 24px)` (protecție viewport). |
| `src/lib/translations.ts` | +1 cheie: `'Adversarul': 'Соперник'` (folosită în eticheta dialogului de remiză; prinsă de testul de acoperire RU). |

---

## 4. Dovezi vizuale „înainte / după" (360 + 1280)

Toate în `audit-ui/p17-meniuri/` ( Playwright, build real):

| Captură | Observație |
|---|---|
| `meniu-limba-360-inainte.png` vs `meniu-limba-360-dupa.png` | **Identic vizual**; în viewport ([81..209]px). |
| `meniu-limba-1280-inainte.png` vs `meniu-limba-1280-dupa.png` | **Identic vizual**; în viewport ([1096..1210]px). |
| `reguli-360-inainte.png` vs `reguli-360-dupa.png` | **Identic vizual**; acum `role="dialog"` + focus pe „Am înțeles". |
| `pauza-360-inainte.png` vs `pauza-360-dupa.png` | Design identic; **inel de focus vizibil pe „▶ Continuă"** (nou). |
| `poarta-360-inainte.png` vs `poarta-360-dupa.png` | Aspect identic; **+ buton „Anulează"** + inel de focus pe câmpul de răspuns. |
| `poarta-anulata-360-dupa.png` | După anulare: poarta închisă, **pagina rămâne încuiată** (doar „Înapoi la progres" + cod de vizualizare), focus cu inel vizibil pe „Înapoi la progres". |
| `meniu-limba-rus-dupa.png` | RU cu meniul deschis: „Русский" → meniul se închide, pagina „Главная", buton „RU ⌄". |

---

## 5. Teste funcționale (automate + reale în browser)

**Probe reale „după" (Playwright pe build-ul P17, 360 și 1280):**
- Meniu limbă: `aria-expanded/haspopup/controls` ✓, **fără `role=menu`** ✓, focusul rămâne pe declanșator la deschidere ✓; **Tab din declanșator intră direct în „Română"** (înainte: sărea la „Intră în cont") ✓; ArrowDown → „Русский" ✓; Escape → închis + focus pe `.lang` ✓; exterior (touch pe 360, clic pe 1280) → închide ✓; schimbare RO→RU cu meniul deschis ✓; deschideri repetate ✓; în viewport la ambele lățimi ✓.
- RulesModal: `role="dialog"` + label „Cum se joacă" ✓; focus inițial „Am înțeles" ✓; **Tab×6 → focusul rămâne în dialog** ✓ (înainte: scăpa); Escape → închis, **focus revine pe containerul jocului** (`div[tabindex=-1]` cu conținutul jocului — verificat explicit) ✓.
- Pauză: `role="dialog"` „Pauză" ✓, focus pe „Continuă" ✓, Escape închide ✓.
- ParentGate: dialog „Verificare pentru părinți" ✓, focus pe input ✓, buton „Anulează" ✓; **Escape → închis, focus pe „Înapoi la progres", pagina rămâne încuiată** ✓; **butonul „Anulează" → identic, fără deblocare** ✓.

**teste automate — 41 noi, toate verzi:**
- `src/lib/__tests__/overlay.test.tsx` (10): stivă Escape (doar vârful; non-closable consumă), listener unic atașat/detașat (**`__overlayDebug()` — zero listeneri/înregistrări după demontare**), trap Tab+Shift+Tab, focus return, declanșator demontat → fallback, două dialoge → focus în cel rămas, meniuri neblocante fără furt de focus.
- `src/components/__tests__/modalDialog.test.tsx` (9): ARIA completă, focus inițial (explicit / primul focusabil / container), trap, Escape + return, `onEscape:null`, clase personalizate, **clicul exterior NU închide** (decizia ①), curățarea stivei.
- `src/__tests__/p17-overlays.test.tsx` (12): RulesModal (Escape+return+fallback+RU), ParentGate (**anularea nu deblochează + `localStorage` curat** + Escape + răspuns corect intact + RU „Отмена"), CopyDialog, **două dialoge suprapuse** derulate de Escape, SinglePlayerGame (secvența reală Escape: reguli→pauză→înapoi în joc), BoardGames (flow real cu bot, „Ieși din joc?", `dlgEscapeNeutral`), DuelGame („Ce vrei să faci?").
- `src/screens/__tests__/p17-menus.test.tsx` (10): atribute ARIA pe ambele meniuri, fără `role=menu`, ordine DOM, săgeți+Home/End, Escape+focus pe declanșator, pointerdown exterior, **neblocant („Toate jocurile" funcționează cu meniul deschis)**, RU („Главная"/„Язык"), guest fără atribute de meniu, „Ieși din cont" fără `[role=dialog]`.

**Două buguri reale prinse de testele noi și reparate în `overlay.ts`:** (1) la închidere, containerul condiționat e deja demontat → restaurarea focusului eșua silențios (acum: tracking `focusin` cât e deschis + restaurare doar dacă focusul era în interior sau pierdut); (2) `body`/`documentElement` erau tratate ca „declanșator valid" (jsdom/Safari-touch nu focalizează butoanele la clic) → acum excluse, cade pe lanțul de fallback.

---

## 6. Rezultate verificări

| Verificare | Rezultat |
|---|---|
| `npx tsc --noEmit` | **0 erori** |
| `npx eslint src` | **0 erori** |
| `npx vitest run` | **351/351 teste, 50/50 fișiere** (310 existente + 41 noi; zero regresii) |
| `npm run build` | **exit 0** |
| Reguli de joc / fluxuri auth | **neatinse** (verificat prin suita existentă complet verde; `handleSignOut` nemodificat) |

---

## 7. Probleme rămase / limite cunoscute

1. **Capturile QA** sunt făcute cu chromium headless (@sparticuz) care nu are font emoji → „👤/👨‍👩‍👧" se randează □ în capturi; în browserele reale sunt afișate corect (artifact de QA, nu bug).
2. **Header RU la 360px**: „Быстрый Ум" ușor tăiat în capturi — problemă preexistentă (vizibilă și în auditul P13), în afara scopului P17.
3. **Tab în jsdom** nu mișcă focusul nativ → comportamentul Tab real e acoperit de testele de trap (care mută focusul explicit în margini) + probele reale din browser (Tab×6 în RulesModal, Tab din declanșatorul meniului).
4. `role="menu"/"menuitem"` **intenționat neaplicat** dropdown-urilor simple (condiția 1 — calea nativă); dacă pe viitor se dorește modelul ARIA complet „menu" (cu roving tabindex), trebuie implementat integral, nu parțial.
5. **Publicare**: nimic nu a fost împins — commit local pe branch; push/PR/deploy numai cu acordul explicit.

**Opriri cerute de regulă:** nu a apărut nicio problemă care să fi necesitat schimbarea regulilor jocului sau a fluxurilor de autentificare — implementarea s-a putut face integral în limitele aprobate.
