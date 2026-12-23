# Raport final — P14: Familia de butoane

Data: 2026-12-23 · Skill aplicat: `component-design` (vneseyoungster/ChocoVine, instalat în `.claude/skills/component-design/`) + disciplina celor 8 stări din `variant-component` (yuqingnicole/variant-design-skill, referință).

## 1. Inventarul butoanelor existente + duplicate

### Familii găsite (analizate înainte de orice modificare)

| Familie | Unde | Stări acoperite înainte | Note |
|---|---|---|---|
| **`.launch`** (start galben) | `dashboard.css` + HomeView (1 utilizare) | normal, hover (ridicare -3px), focus (#ff9824), apăsat (scale .97), disabled (opacity .55) | CTA-ul principal de start; sursa de stil cerută de temă |
| **`.toy-*`** (globals.css) | `toy-pri` (22), `toy-sec` (31), `toy-start` (9), `toy-wa` (3), `toy-icon-btn` (26), `toy-btn` total 128 utilizări în ~20 componente | normal, apăsat (push-down 3px + prăbușire umbră), disabled = doar cursor | **fără hover, fără loading, disabled slab** |
| **`.landing button`** (dashboard.css) | utilities, options, nav, footer, account | normal, hover, focus, apăsat, disabled | contextul landing (butoane de navigare/comenzi) |
| **Rețete inline (duplicate)** | `BTN` CourseMath (12×), CTA Teste (`bg-[#6942e7]` plat — **duplicat de primary**), butoane misiuni/antrenament (px-4 py-2 + umbre lip) | apăsat parțial | rețete copiate între componente |
| **Controale de joc** (`opt-btn`, `tile-btn`, `level-btn`, `game-card`) | gameModes, BoardGames | normal, apăsat, feedback is-ok/is-bad | **diferență justificată**: sunt piese de joc, nu butoane de acțiune — păstrate |

### Diferențe justificate păstrate
- **Galbenul** = rezervat pornirii rundei (comentariu în globals.css) — rămâne `tone="start"`.
- **Verdele WhatsApp** = al linkului `<a class="toy-wa">` — rămâne LINK (regula 5, semnătură HTML).
- **Mecanica de apăsare** per context: push-down (familia toy) vs scale .97 (landing) — ambele = feedback clar; unificarea lor ar fi schimbat identitatea P11 (regula 3).
- **Controalele de joc** (opțiuni, piese, nivele) = familie separată, cu stările lor (is-ok/is-bad).

## 2. Arhitectura comună propusă → implementată

**Atom: `src/components/ToyButton.tsx`** (conform skill-ului `component-design`, ButtonProps):

```
variant: 'primary' | 'secondary' | 'discrete'      — nivelul de accent
tone:    'violet' (implicit) | 'start' | 'wa'      — culorile rezervate P11 (neatinse)
loading: boolean                                    — „în așteptare" controlată
oneShot: boolean                                    — blochează după prima activare (runde/navigări)
classes: string                                     — clasa de bază explicită (contexte cu identitate proprie, ex. „launch")
onClick: (e) => void | Promise                      — Promise → loading automat până se termină
```

**Ierarhia (ușor de diferențiat):**
- **Principală** = `toy-pri`/`toy-start` (plin, gradient + umbră-lip, 54px, 800/18px) — o singură acțiune principală pe grup.
- **Secundară** = `toy-sec` (card + chenar 2px + umbră-lip, 50px, 700/16px).
- **Discretă** = `toy-ghost` (NOU, fără container până la hover, 44px, 700/15px).

**Cele 6 stări (derivate, unice pentru toate variantele — globals.css):**

| Stare | Implementare |
|---|---|
| Normală | clasele familiei (nemodificate ca aspect) |
| Hover | `translateY(-3px) + brightness(1.015)` în `@media (hover: hover)` — același limbaj ca `.launch`; **excluse** controalele de joc (`opt-btn`/`tile-btn`/`level-btn`/`game-card`) |
| Focus | inelul global `:focus-visible` (3px `--focus-ring`, violet) — exista deja, verificat + demonstrat |
| Apăsată | push-down `translateY(3px)` + prăbușirea umbrei (identitatea P11, nemodificată) |
| În așteptare | spinner în buton (`aria-busy`, `data-loading`), **lățime păstrată**, reactivare blocată DOAR cât durează acțiunea (regula 6) |
| Indisponibilă | `disabled` + `opacity .55` (aliniat cu `.landing button:disabled`) + `cursor: not-allowed` + fără efecte hover/active |

**Protecția la dublu clic (acceptarea):**
- `oneShot` → prima activare blochează butonul (porniri de rundă, navigări): **un dublu clic nu poate iniția două runde**.
- `onClick` async (Promise) → loading până la finalizare; apăsările din timpul acțiunii sunt ignorate, apoi butonul se re-eliberează (fără blocaj inutil — regula 6).
- `loading`/`disabled` controlate → blocare totală.

## 3. Pagina de test (mediu izolat)

**`/test-buttons`** (`src/app/test-buttons/page.tsx`) — instrument QA, în afara fluxurilor aplicației:
1. **Variantele** (principală violet / pornire galben / secundară / discretă) + nota „linkurile rămân linkuri".
2. **Matricea stărilor**: fiecare variantă × 6 stări; cele forțate (`data-state`) sunt **marcate „forțat"** (conform bunelor practici: butoane vii + stări forțate etichetate, fără butoane false).
3. **Interactiv**: demo async (1,2 s) cu numărătoare `aria-live` — hover/click/Tab reale.
4. **Dublu clic**: demo `oneShot` cu numărătoare — dovada vizibilă.
5. RO/RU complet (comutator de limbă al aplicației) + notă pentru indicatorul de focus la Tab.

## 4. Capturi comparative înainte/după (`audit-ui/p14-butonare/`, în afara git-ului)

| Pereche | Ce se vede |
|---|---|
| `home-{360,1280}-inainte.png` / `home-360-dupa.png` | butonul launch — **vizual identic** (neschimbat intenționat), acum cu gard |
| `teste-{360,1280}-inainte.png` / `teste-360-dupa.png` | CTA Teste: plat `#6942e7` → **familia primary** (gradient + umbră-lip) = unificarea duplicatului |
| `testpage-{360,1280}-1-var.png` | variantele, ușor de diferențiat |
| `testpage-{360,1280}-2-stari.png` | toate cele 6 stări × 3 variante (cele forțate etichetate) |
| `testpage-{360,1280}-3-demo.png` | demo-urile interactive + dublu clic |
| `testpage-hover-live.png` | hover real (ridicarea -3px) |
| `home-duplu-clic.png` | provocarea se deschide o singură dată la dublu clic |
| `testpage-ru-360.png` | pagina de test în RU |

## 5. Dovada dublu clic / activare repetată (măsurată în aplicația reală)

| Test | Rezultat |
|---|---|
| **6 clicuri rapide** pe butonul `oneShot` (pagină de test) | „Porniri: **1**" — butonul rămâne blocat |
| **5 clicuri rapide** pe butonul async (în timpul rundei) | „Runde pornite: **1**" — apăsările din cursul acțiunii sunt ignorate |
| **Dublu clic pe `launch`** (HomeView, aplicație reală) | provocarea se deschide o dată (`home-duplu-clic.png`) |
| Unitare (`toyButton.test.tsx`) | `oneShot` ×3 clicuri = 1 chemare; async: 1 chemare în timpul acțiunii + re-elibereare după finalizare; disabled/loading blochează |

## 6. Rezultate testare

- **Automat**: tsc 0 · eslint 0 · **vitest 296/296** (290 existente + 6 noi `toyButton.test.tsx`) · build 0.
- **Manual (Chromium, real)**: pagina de test la 360/1280, hover/focus/apăsare reale, dublu clic pe `launch` și pe demo-uri, RO/RU (chirilic verificat), comutator de limbă funcțional pe pagina de test.
- **Funcții păstrate**: toate handler-ele migrate sunt identice (doar wrapper-ul s-a schimbat); `sfx`, login-gating (`!me` → login, **fără** oneShot — regula 6), navigarea internă — neschimbate.

## 7. Fișiere analizate / modificate

**Analizate**: `globals.css` (familia toy completă + focus global + reduced-motion), `dashboard.css` (.launch, .landing button, a.secondary, utilities/nav), toate cele ~20 componente cu butoane, `courseMathContent`/`courseMath` (logica rundelor), skill-urile.

**Modificate (7)**:
- `src/components/ToyButton.tsx` — NOU (atomul + spinner).
- `src/app/globals.css` — stările familiei (hover/disabled/loading) + `.toy-ghost` (discret) + stări forțate pentru demo.
- `src/app/test-buttons/page.tsx` — NOU (pagina de test).
- `src/screens/HomeView.tsx` — launch → ToyButton (`classes="launch"`, oneShot) — vizual identic.
- `src/screens/TestsHubView.tsx` — CTA duplicat → ToyButton primary (unificat vizual); oneShot doar când navighează.
- `src/screens/GamesHubView.tsx` — „Joacă" + „Începe" → ToyButton oneShot (vizual identic).
- `src/components/CourseMath.tsx` — 6 butoane de intrare în lecții/runde → ToyButton oneShot (vizual identic).
- `src/components/__tests__/toyButton.test.tsx` — NOU (6 teste).

## 8. Probleme rămase / neverificate

- **Ținte de atingere sub 44px**: butoanele compacte „Joacă"/„Începe" (px-4 py-2 ≈ 32px înălțime) rămân sub pragul de 44px pentru touch — mărirea ar schimba layout-ul cardurilor validat în P13; recomand decizie separată (padding mai mare sau zonă de atingere extinsă).
- **Mecanica de apăsare** diferă între contexte (push-down toy vs scale landing) — păstrată ca diferență justificată; dacă vrei UN singur mecanism peste tot, e o schimbare de identitate de confirmat separat.
- **Linkurile-buton** (`a.secondary`, `toy-wa`, linkurile footer) = rămân linkuri (regula 5); nu au primit stările de loading (nu inițiază acțiuni asincrone).
- Focusul pe fundaluri colorate saturate: inelul violet `--focus-ring` e vizibil verificat pe galben/violet/card; pe verdele WA rămâne de confirmat vizual la nevoie.

## 9. Verificare finală (2026-12-23) — constatări + corecții

### 9.1 Dimensiuni pentru mobil (măsurat real la 360px, cutia DOM = suprafața reală de atingere; fără pseudo-elemente care să extindă hit-area)

| Control | Cutie reală | WCAG 2.2 AA (2.5.8, ≥24px) | 44px (HIG/AAA) | Vecini | Corecție |
|---|---|---|---|---|---|
| „Joacă" (misiuni) | 32×81px | ✓ | ✗ | fără probleme (≥8px) | opțională — vezi mai jos |
| „Începe" (antrenament rapid) | 32×69px | ✓ | ✗ | fără probleme | opțională |
| „Toate jocurile"/„Clasament" (section-title) | 31×96/99px | ✓ | ✗ | departe | — |
| Linkuri footer ×3 (butoane-text) | 20×110–156px | ✓ — **excepția de spațiere** (cercurile de 24px centrate pe ținte nu se intersectează) | ✗ | — | — |
| Link brand (logo) | 38×148px | ✓ | ✗ | — | — |
| Teste: totul ≥44px | ✓ | ✓ | ✓ | — | — |

- **Zero suprapuneri și zero distanțe <8px** între controale mici pe toate ecranele (home/jocuri/cursuri/teste).
- **Concluzie**: nicio problemă demonstrabilă (AA trecut peste tot). Singura propunere (NEaplicată, necesită acord fiindcă atinge layout-ul validat P13): `min-h-[44px]` pe „Joacă"/„Începe" — singurele CTA-uri de start sub pragul HIG, într-o aplicație touch-first pentru copii.

### 9.2 Butoanele nemigrate (DuelGame + ChallengeView) → **migrate** (3 butoane)

| Buton | Înainte | După | Comportament |
|---|---|---|---|
| DuelGame „🌐 Caută adversar online" (startSearch) | `button.toy-btn.toy-start` | `<ToyButton variant="primary" tone="start" oneShot={!!sb}>` | identic; **oneShot condiționat de `sb`** — dacă baza de date nu e conectată se deschide modalul și butonul rămâne activ (regula 6) |
| DuelGame „⚔️ Pornește duelul de antrenament" (startBotDuel) | idem | `<ToyButton … oneShot>` | identic (`setScreen('play')` → butonul se demontează) |
| ChallengeView „Joacă provocarea" (startDaily) | idem | `<ToyButton … oneShot>` | identic — **verificat live**: dublu clic → o singură pornire |

Clasele randate sunt identice (`toy-btn toy-start w-full`), handler-ele neschimbate — zero pierdere de comportament. **Notă**: ecranul de duel este accesibil doar cu cont (paravan de login preexistent, politica de vizualizare neatinsă) — butonul nu a putut fi verificat live fără cont; compensat de patternul identic verificat la ChallengeView + cele 6 teste unitare.

### 9.3 Pagina `/test-buttons` — izolată ✓
- Zero referințe în sursă către `/test-buttons` în afara propriei rute: **absentă din meniuri, footer, navigare și `routeData`** (nici măcar ca rută cunoscută a aplicației).
- Disponibilă doar prin URL direct (verificări interne) — arhitectura (rută App Router separată de catch-all-ul de vizualizări) permite păstrarea ei fără impact.
- Observație (fără modificare): proiectul nu are `sitemap`/`robots` — dacă vrei excluderea din căutare, se adaugă `robots: { index: false }` în metadata paginii (la cerere).

### 9.4 Regresii ✓
- **RO/RU**: acoperirea traducerilor în suite (296 teste, inclusiv `translations.coverage`), duel + provocare + pagină de test verificate live cu chirilic (true).
- **Focus tastatură** (`--focus-ring` 3px), **loading** (spinner + `aria-busy`), **disabled** (opacity .55, fără activare), **prevenirea activării repetate** (oneShot/async) — 6 teste unitare verzi + probe live: 6 clicuri → 1 pornire; 5 clicuri în timpul rundei → 1 rundă; dublu clic pe `launch` și pe „Joacă provocarea" → o singură pornire.
- **tsc 0 · eslint 0 · vitest 296/296 · build 0**.
- Familia `ToyButton` nu a fost refăcută; elementele validate nu au fost modificate (singurele editări = cele 3 migrări de la 9.2 + acest raport).

## 10. Închidere (2026-12-23) — resturile implementate

| Item | Rezultat |
|---|---|
| Pragul 44px pe „Joacă"/„Începe" | **implementat** (`min-h-[44px]` + centrare verticală): măsurat real **44×81 / 44×69** (erau 32px); cardurile au absorbit +12px fără impact asupra restului (`audit-ui/p14-butonare/jocuri-360-44px.png`) |
| `/test-buttons` în căutare | **`robots: noindex, nofollow`** adăugat prin layout de segment (`src/app/test-buttons/layout.tsx`) — pagina rămâne disponibilă la URL direct; verificat în `<head>` |
| Focus pe fundalul verde WA | **confirmat vizual**: `:focus-visible` = `3px solid rgb(124, 92, 245)` (`--focus-ring`) pe linkul `toy-wa` — §8 se închide |
| Verificare finală | tsc 0 · eslint 0 · vitest 296/296 · build 0 |

**P14 = închis.**
