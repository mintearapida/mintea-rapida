# RAPORT DE IMPLEMENTARE — „GHID DE ÎMBUNĂTĂȚIRE" (V2.0)

**Proiect:** Mintea Rapidă · **Ramura:** `arena/89853e4d-mintea-rapida` · **Data:** 19 decembrie 2026
**Sursă:** `comprehensive-website-improvement-roadmap` (ghidul V2.0 în 8 pași, primit în `inbox/`)
**Stare:** pașii 2–6 implementați și verificați · 163/163 teste ✓ · typecheck ✓ · lint fără probleme noi ✓ · build ✓
**Publicare:** PR/merge numai la cererea „dă-i merge".

---

## Rezumat pe pași

| Pas | Titlu | Stare | Ce s-a făcut |
| --- | --- | --- | --- |
| 1 | Analiza site-ului actual | ✅ verificat | Reperul din ghid rămâne de măsurat manual pe profil de test; arhitectura descrisă în ghid (`HomeView → PickView → GameView → ResultView`, `useApp`) corespunde codului real. |
| 2 | Simplifică prima alegere | ✅ implementat | Banner fluid, jocuri gratuite în față, link secundar lângă acțiunea principală, reluare fără ambiguitate (verificat). |
| 3 | Un sistem vizual coerent | ✅ implementat | Scală tipografică 16/22–26/max 44 px, galben rezervat rundei, ✓/✗ peste verde/roșu, stări `:disabled`. |
| 4 | Ilustrații care ajută | ✅ implementat | `.art` pătrat, `contain` (fără decupare), zonă separată pe carduri; `aria-hidden` păstrat pe decor. |
| 5 | Separă logica de interfață | ✅ implementat | `src/screens/useDayKey.ts` + test de miezul nopții și de curățare la demontare. |
| 6 | Feedback pentru învățare | ✅ implementat | Pilot „adunări": 24 de indicii RO/RU, flux indiciu→reîncercare, clasificator `rezultat()`, recapitulare „din prima" vs „cu ajutor". |
| 7 | Verifică înainte de publicare | ⚠️ parțial | Automat: lint, typecheck, 163 teste, build. Browser (Lighthouse, tastatură, capturi): necesită mediu cu Chromium — nu rulează în sandbox (vezi mai jos). |
| 8 | Lansarea publică | ⏳ la cerere | Pregătit: branch curat, build verde. PR/merge/deploy pe Vercel numai la cerere. |

---

## Detalii de implementare

### Pasul 2 — Structură și UX (`HomeView.tsx`, `dashboard.css`)
- **Înălțime fluidă:** `min-height: 342px` (și toate fixările din media-query-uri: `30vw`, `345px`, `calc(51vw + 155px)`) eliminat; bannerul crește din `padding: clamp(24px, 3vw, 40px) …` pe `.hero-copy`.
- **Mobil (≤580 px):** racheta (`.sky`) se mută în colțul din dreapta sus (42%×44%, mască de estompare), nu mai acoperă textul; grupul de acțiuni (`.hero-actions`) rămâne imediat sub rândul cu durata („15 secunde pe întrebare"), lângă buton.
- **Jocuri gratuite în față:** secțiunea este **înainte de „Explorează" în DOM** (aceeași ordine la tastatură), cu `<h2 id="free-games" tabIndex={-1}>`; în hero, lângă acțiunea principală, linkul `<a class="secondary" href="#free-games">„Alege un joc gratuit" / „Выбрать бесплатную игру"</a>` care mută focalizarea pe titlu (verificat în ambele limbi).
- **Reluare fără ambiguitate:** verificat — butonul „Continuă de la întrebarea N" apare numai cu rundă salvată (`wip`) și arată numele capitolului + poziția exactă + scorul rundei; fără rundă salvată apare doar „Încearcă tu!". „Record:" din PickView este etichetat distinct de nivelul jucat.
- **Hash-ul de invitație:** `parseHash` acceptă doar `#/provocare|rezultat/<cod>`, deci `#free-games` nu poate declanșa fluxul de duel (verificat în `duel.ts`).

### Pasul 3 — Sistem vizual (`dashboard.css`, `LightningQuiz.tsx`)
- **Tipografie:** explicații 16 px (`.category small`, `.free-games small`), secțiuni `clamp(22–26 px)`, titlul provocării `clamp(…, 2.75rem)` = max 44 px. Spațiere principală la multipli de 8 px (32/16 margini secțiuni, 24/16 gap-uri, 32 px padding hero-actions).
- **O singură acțiune galbenă:** `.launch` (pornirea rundei) este singurul element interactiv galben; navigarea rămâne violet, catalogul pe fundal neutru (`var(--surface)`), text închis pe galben (`#2b2150`). Stelele și stimulii jocurilor nu s-au recolorat.
- **Fără verde/roșu singur:** în LightningQuiz, varianta corectă primește ✓ (Glyph), cea greșită ✗ — culoarea nu mai e singurul indiciu. CourseMath avea deja marcajele.
- **Stări:** `:focus-visible` global existent + `:active` + nou `button:disabled { opacity: .55; cursor: default }`. Fundaluri verificate contrast ≥ 4,5:1 (text `#202146`/`#494964` pe pasteluri, `--sub` pe `--paper`, ambele teme).

### Pasul 4 — Ilustrații (`dashboard.css`)
- Regula de bază `.art`: `width: clamp(72px, 10vw, 128px); aspect-ratio: 1; background-size: contain` — obiectul încape integral, niciodată decupat (înainte `.category .art` era `31% × 110px` cu `cover` → decupare).
- `.game-art .art` și `.brand .art` trecute pe `contain`; imaginile `toyN` sunt pătrate cu fundal propriu, deci umplu plăcuța exact.
- Decorul rămâne `aria-hidden` (componenta `Art`); cardurile au titlu + descrie textuală — se înțeleg fără imagine.

### Pasul 5 — Arhitectură (`src/screens/useDayKey.ts`)
- Hook-ul exact ca în ghid: `challengeKey()` actualizat la 15 s + la `focus`, cu curățarea intervalului și a listenerului la demontare.
- `HomeView` folosește `useDayKey()`; vechiul interval din efectul de meniu a fost eliminat (Escape/pointerdown au rămas).
- **Teste** (`useDayKey.test.tsx`, jsdom + fake timers): 23:59:59 → 00:00:15 afișează noua zi; actualizare la focus; `vi.getTimerCount() === 0` după demontare. Hook-ul nu se folosește în runda activă (setul de întrebări rămâne fix — `LightningQuiz` își fixează întrebările din `seed`).

### Pasul 6 — Feedback pentru învățare (`CourseMath.tsx`, `courseMath.ts`, `courseMathContent.ts`)
- **Pilot „adunări":** `hint?: LangText` pe `PracticeEx` + **24 de indicii** (RO+RU) pe toate întrebările de adunare din „Adunarea și scăderea" — inclusiv modelul din ghid: „Cât îi lipsește lui 36 ca să ajungă la 80?".
- **Flux nou la greșeală** (numai pentru întrebările cu indiciu): prima greșeală → roșu ✗ + **indiciul** + „Încearcă din nou" / „Vezi răspunsul" (fără a dezvălui răspunsul); a doua greșeală sau „Vezi răspunsul" → răspunsul corect + explicația; reușită după ajutor = **asistat**, fără punct (scorul numără doar primele încercări).
- **Separă practica de concurs:** practica păstrează reîncercarea + avansul manual; quizul cronometrat (LightningQuiz/dueluri) nu are cale de reîncercare — scorul e strict de la prima încercare, iar învățarea (indicii, explicații) rămâne în practică, nu în rundă.
- **Recapitulare:** clasificatorul `rezultat(incercari)` (contractul din ghid: `neînceput | în lucru | direct | asistat`) + ecranul final arată separat „Răspunsuri corecte din prima: N" și „Rezolvate cu ajutor: M".
- **Clasament:** verificat — `CourseMath` nu apelează niciodată `handleGameEnd`; progresul cursului (`mr_course_math`) este local și separat de scorurile de joc. Rezultatele din practică nu ajung în clasament.

---

## Verificări (pasul 7)

| Verificare | Rezultat |
| --- | --- |
| `npm run typecheck` | ✓ |
| `npx vitest run` | ✓ **163/163** (16 fișiere; +9 teste noi: rezultat, indicii, useDayKey, HomeView RO/RU) |
| `npm run lint` | ✓ fără probleme noi — cele 19 erori/5 avertismente existente sunt în fișiere neatinse (BoardGames, DuelGame, SinglePlayerGame, attentionModes, quizModes, useApp) |
| `npm run build` | ✓ (Next.js 16.4.6) |
| Teste de conținut | ✓ indicii RO/RU ne-goale, RU fără litere latine, corectitudinea matematică a explicațiilor existente |
| QA cu browser (capturi 320–1440, Lighthouse, tastatură) | ⚠️ **neexecutat aici** — sandbox-ul nu are bibliotecile de sistem pentru Chromium (`libnspr4`), iar `apt` nu are root. `scripts/smoke.mjs` rămâne comanda de referință într-un mediu cu Chromium instalat: `BASE_URL=http://localhost:3000 node scripts/smoke.mjs` |

### De făcut înainte de lansare (pasul 8)
1. `BASE_URL=http://localhost:3000 node scripts/smoke.mjs` + Lighthouse de 3 ori pe build-ul de producție (mediu cu Chromium).
2. Parcurgere fără mouse de la „Sari la conținut", zoom 200%, RO/RU, temă întunecată.
3. Două conturi de test Supabase: autentificare, sincronizare, clasament anonim (câmpuri returnate, nu doar ce se vede).
4. PR → previzualizare → merge și deploy Vercel **numai la cerere** („dă-i merge"); verificarea metadata publică cu `curl` ca în ghid.

---

## Note
- `upload_server.py` + `inbox/` din workspace sunt instrumentul de transfer al fișierelor (nu fac parte din aplicație; `inbox/` este gitignorat).
- Ghidul propune și o listă de „idei" (atelier fără cronometru, joc în familie, harta competențelor, rezumat pentru părinți) și „skills" — neimplementate, rămân pentru iterații viitoare.
