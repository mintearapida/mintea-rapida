# Audit Learning Design — descriere de card ↔ abilitate exersată ↔ feedback după greșeală

**Etapa:** Audit și strategie · **Ramura:** `arena/f714f306-mintea-rapida` · **Data:** 2026-12-21
**Skill aplicat:** *Learning Design* — nu există un fișier skill local în repo (verificat: fără `.claude/skills`, fără `SKILL.md`, fără fișiere `*learning*`); am aplicat cadrul disciplinei: **aliniere constructivă** (Biggs: obiectiv ↔ activitate ↔ evaluare) + **modelul de feedback Hattie & Timperley** (Feed Up / Feed Back / Feed Forward) + principiul feedbackului **specific, corectiv și non-umilitor**.
**Onestitate:** dovezile sunt din aplicația reală (server de dezvoltare local, același cod sursă cu producția) și din codul sursă. Fiecare afirmație e marcată cu tipul probei. Efectele de învățare reale **nu** sunt măsurabile fără cercetare cu utilizatori — marcate **⚠️ [IPOTEZĂ — VALIDARE CU ADULȚII]**.

**Activități alese** (câte una pe domeniu): **Calcul rapid** (`calc`, gratuit) · **Culorile** (`color`, cu cont) · **Citire rapidă** (`read`, gratuit).

---

## 1. Calcul rapid — domeniul CALCUL

### A. Descrierea de pe card
| RO | RU | Sursă |
|---|---|---|
| „Rezolvă cât mai multe în 30 s" | „Решай как можно больше за 30 с" | `src/lib/constants.ts:49` (`d`), `src/lib/translations.ts:549` |

Dovadă UI: `audit-ui/etapa-5-learning-design/CARD-calc-ro.png`.

### B. Abilitatea exersată (din mecanică)
`src/lib/quizGenerators.tsx:120` — operații `+`/`−`/`×` cu dificultate adaptivă (`m = min(cap, b0 + score·0.4)`), nivel 4 = și doi termeni (`a + b − d`); `src/components/gameModes/quizModes.tsx` (TimedQuizMode) — 4 variante de răspuns, 30 s, punctaj per răspuns corect (+5, +3 bonus de serie ≥3). **Exersează: fluență aritmetică mentală sub presiune de timp.**

### C. Feedbackul după greșeală (dovadă live: `GRESEALA-calc-ro.png`, întrebare reală „4 + 5 = ?", alegere greșită „12")
1. **În rundă** (`src/components/gameModes/shared.tsx` ChoiceView + `SinglePlayerGame.tsx` ctx.miss): ✗ (glyph) + fundal roșu `is-bad` pe alegerea greșită; **✓ + verde `is-ok` pe varianta corectă, revelată**; pauză 580 ms înainte de întrebarea următoare; `sfx.bad()`; **−3 pct** (min. 0); **seria (combo) se resetează**; burst „−3".
2. **La rezultat** (`src/useApp.tsx:740–748`, `ResultView.tsx`): mesaj pe baza de scor — la 0 pct „Nicio problemă, prima încercare e de încălzire. Mai încearcă! 🌈" (dovadă: `REZULTAT-calc-ro.png`), plus „Încă X pct până la ★"; insigna „🎯 Fără greșeală!" apare doar la rundă perfectă. **Nu există recapitularea greșelilor** (nimic de tip „ai greșit 3+5").

### D. Corelare
| Față | Concluzie | Acoperire |
|---|---|---|
| Card ↔ abilitate | **ALINIAT** — descrierea promite cantitate în 30 s; jocul măsoară exact cantitatea de răspunsuri corecte în 30 s | dovezile A+B |
| Card ↔ mecanică de penalizare | **DECALAJ MINOR** — viteza e promisă, dar greșeala costă puncte (−3) și rupe seria; acuratețea contează și nu e menționată | `shared.tsx` ctx.miss |
| Feedback ↔ învățare | **Parțial corectiv** — răspunsul corect e vizibil 580 ms (revelație vizuală), dar nu se verbalizează relația („4 + 5 = 9"); feedbackul e mai degrabă evaluativ (puncte/sunet) decât descriptiv | ChoiceView |
| Mesaj de rezultat ↔ realitate | **DECALAJ** — „prima încercare e de încălzire" apare la **orice** scor 0 (`score === 0`), nu doar la prima încercare | `useApp.tsx:745` + `REZULTAT-calc-ro.png` |

---

## 2. Culorile — domeniul ATENȚIE

### A. Descrierea de pe card
| RO | RU | Sursă |
|---|---|---|
| „Alege culoarea literelor, nu cuvântul" | „Выбирай цвет букв, а не слово!" | `src/lib/constants.ts:53`, `src/lib/translations.ts:76` |

Dovadă UI: `CARD-color-ro.png` (card cu eticheta „🔒 Cu cont" — grupul Atenție).

### B. Abilitatea exersată (din mecanică)
`src/lib/quizGenerators.tsx:245` — cuvânt din paletă scris cu **altă cerneală** decât sensul lui (Stroop); întrebarea „Care e **culoarea literelor**?" (subliniată în prompt); palete de 3→6 culori pe nivel; răspuns corect = numele cernelei. **Exersează: atenție selectivă + inhibiția răspunsului dominant (citirea cuvântului).**

### C. Feedbackul după greșeală
**Componentă partajată** cu Calcul rapid: `ChoiceView` (aceleași clase `is-ok`/`is-bad`, aceleași glyphuri ✓/✗, aceleași 580 ms, `ctx.miss(3)` identic — `quizModes.tsx` TimedQuizMode). Revelația corectă = numele culorii-ernel marcat cu ✓ verde.
**⚠️ Momentul greșelii NU a putut fi capturat live pentru acest joc** — vezi §5.

### D. Corelare
| Față | Concluzie | Acoperire |
|---|---|---|
| Card ↔ abilitate | **CEL MAI BINE ALINIAT** — descrierea este chiar instrucțiunea sarcinii și anticipează capcana („nu cuvântul") | A+B |
| Prompt ↔ card | **Consistent** — instrucțiunea se repetă în joc, subliniată (scaffold pentru nivel mic) | `quizGenerators.tsx:258` |
| Feedback ↔ specificitate Stroop | **DECALAJ** — după greșeală nu se spune *ce* a fost ales greșit („ai ales cuvântul, nu culoarea") — exact feedbackul care ar face distincția vizibilă | ChoiceView (generic) |

---

## 3. Citire rapidă — domeniul CITIRE

### A. Descrierea de pe card
| RO | RU | Sursă |
|---|---|---|
| „Citește cuvântul într-o clipă" | „Прочитай слово одним взглядом" | `src/lib/constants.ts:51`, `src/lib/translations.ts:194` |

Dovadă UI: `CARD-read-ro.png`.

### B. Abilitatea exersată (din mecanică)
`quizModes.tsx:241` FastReadMode — cuvânt expus **1000→350 ms** (pe nivel), apoi alegere din 4 variante ortografic apropiate (`sim(w, k)` — 3/2/1/1 greșeli tipografice pe nivel); 10 cuvinte/rundă. **Exersează: recunoașterea vizuală a formei cuvântului + discriminare ortografică** („memorie vizuală a cuvântului") — **NU** viteza de citire în wpm și **NU** comprehensiunea (acelea le măsoară testul de citire din Teste — `ReadingTest.tsx`, „Cât de repede citești?").

### C. Feedbackul după greșeală (dovadă live: `GRESEALA-read-ro.png`, cuvânt real „creion", alegere greșită „csetdn")
ChoiceView: ✗ roșu pe varianta greșită, **✓ verde pe „creion" (cuvântul corect revelat)**, 580 ms; `sfx.bad()`; **fără penalizare de puncte** (`quizModes.tsx`: `if (ok) +10; else sfx.bad()` — diferit de Calcul rapid!) — doar `ctx.noteResult` (greseală contorizată pentru insigna „Fără greșeală"). La rezultat: „Un început grozav!…" + „Record nou!" (`REZULTAT-read-ro.png`).

### D. Corelare
| Față | Concluzie | Acoperire |
|---|---|---|
| Card ↔ abilitate | **DECALAJ DE ÎNȚELES** — „citește într-o clipă" descrie faza de expunere; sarcina reală e *recunoașterea* dintre confuzabile, nu citirea propriu-zisă | A+B |
| Denumire ↔ celălalt „Citire rapidă" | **DECALAJ** — în Teste există un test cu denumire înrudită care măsoară cu adevărat viteza de citire; două activități diferite sub același acoperiș de „citire rapidă" poate induce confuzie | `ReadingTest.tsx`, `TestsHubView.tsx` |
| Feedback ↔ învățare | **Parțial corectiv** — cuvântul corect e revelat (dovada „creion"), dar distincția ortografică nu e evidențiată („diferă la literele …") | ChoiceView |
| Penalizare ↔ celelalte jocuri | **Inconsistent** — aici greșeala nu costă puncte; la calc costă −3. Copilul primește semnale diferite despre ce înseamnă o greșeală | `quizModes.tsx` vs `shared.tsx` |

---

## 4. Tabel sinoptic (corelarea celor trei fațete)

| Activitate | Promisiunea cardului | Abilitatea reală | Feedback imediat după greșeală | Aliniere |
|---|---|---|---|---|
| Calcul rapid | cantitate în 30 s | fluență aritmetică + viteză | ✗/✓ revelat, −3 pct, serie resetată, 580 ms | bună (minus penalizarea nemenționată) |
| Culorile | alege cerneala, nu cuvântul | atenție selectivă / inhibiție (Stroop) | ✗/✓ revelat (nume-culoare), −3 pct, serie resetată | foarte bună (minus feedbackul nespecific) |
| Citire rapidă | „citește cuvântul într-o clipă" | recunoaștere vizuală + discriminare ortografică | ✗/✓ revelat, fără penalizare | medie (denumirea acoperă doar expunerea) |

**Feedback la nivel de rundă (toate):** mesaj pe baza de scor/record + „Încă X pct până la ★" + cipuri „Fără greșeală!"/„Serie max" — **Feed Up** prezent (obiectiv = scorul), **Feed Back** prezent (evaluativ), **Feed Forward** slab (nu se spune ce să exerseze mai departe; singura excepție = modelul din `CourseMath.tsx:641` „Răspunsul corect este: …" din modulul Cursuri, care NU e folosit în jocuri).

---

## 5. Ce NU am putut verifica (raportat onest)

1. **Runda live la „Culorile" (inclusiv momentul greșelii) și orice joc cu cont** — jocurile de atenție cer cont; login-ul real e imposibil din sandbox: rețeaua nu poate atinge `supabase.co` (verificat: `curl` → 000; din Chromium la fel) și Chromium nu poate atinge `mintea-rapida.vercel.app`. Un cont de test (`audit-ld@mintea.example`) a fost creat în baza de date pentru această încercare și **șters după aceea** (cascade complet; verificat `returning`). Pentru „Culorile" mă bazez pe: card live ✓, comportamentul de blocare live ✓ (`STAT-blocat-color-guest.png`), generatorul din cod ✓ și **același ChoiceView verificat live** prin celelalte două activități.
2. **Bug de UX descoperit pe drum** (`src/useApp.tsx:533–537`): la o cădere de rețea, supabase-js întoarce `AuthRetryableFetchError` **cu `status` numeric (500)**, deci mesajul afișat e „Nume sau parolă greșite." în loc de „Conexiunea a eșuat…" — intenția din comentariu („Eroare de rețea ≠ credențiale greșite") nu se respectă. Reprodus live în sandbox.
3. **Efectele de învățare** (retenție, transfer, „copilul învață mai bine cu feedbackul X") — **⚠️ [IPOTEZĂ — VALIDARE CU ADULȚII]**; necesită studiu cu utilizatori (copiii nu pot da consimțământ validabil; validarea cu minori se face cu părinte/profesor de față).
4. **Comportamentul RU în rundă** — verificat live doar la nivel de card (`CARD-jocuri-ru.png`, `CARD-att-ru.png`).
5. **Zona de părinte: NEVERIFICAT LIVE** (flux server-side, ca și până acum).

---

## 6. Propuneri de strategie (fără promisiuni fără dovezi)

> Regula aplicată: fiecare propunere indică **dovada decalajului** și **limita a ceea ce se poate afirma**. Nu prezic efecte de învățare. Pentru referință: documentele de strategie existente (`STRATEGIE-PRODUS.md` etc.) au fost căutate după tipare de promisiuni („va crește", „garantat", „studii arată", „vor învăța", „rezultate rapide" — 0 rezultate); ele marchează deja fiecare ipoteză cu ⚠️. Convenția se păstrează.

**P1 — Feedback corectiv specific la greșeală (cele 3 moduri).** Pe lângă revelația vizuală existentă, un rând contextual: calc „{a} {op} {b} = {rezultat}"; color „Ai ales ce scrie — răspunsul e culoarea {x}"; read „Cuvântul era «{w}»".
*Dovada decalajului:* ChoiceView arată corectul doar 580 ms și generic (§1–3); modelul există deja în aplicație (`CourseMath.tsx:641` „Răspunsul corect este:").
*Nu promit:* niciun câștig de scor/învățare — impactul se testează cu utilizatori.

**P2 — Corectarea mesajului „prima încercare".** `useApp.tsx:745`: condiția `score === 0` nu implică „prima încercare" — fie se verifică e prima rundă a nivelului, fie textul se generalizează („Rundă grea — mai încearcă!").
*Dovada decalajului:* cod + `REZULTAT-calc-ro.png` (mesajul apare la orice scor 0).
*Nu promit:* nimic dincolo de acuratețea textuală.

**P3 — Transparența penalizării pe cardul „Calcul rapid".** Descrierea menționează doar viteza; mecanica aplică −3 pct și resetarea seriei. O frază RO/RU care reflectă ambele (sau renunțarea la discrepanță).
*Dovada decalajului:* `constants.ts:49` vs `shared.tsx` ctx.miss.
*Nu promit:* modificarea performanței — propunerea e despre acuratețea promisiunii.

**P4 — Diferențierea celor două „citiri".** Clarificare în descrieri: jocul = „recunoaște cuvântul văzut în fugă"; testul din Teste = viteza de citire. Sau redenumirea unuia.
*Dovada decalajului:* mecanici diferite (FastReadMode vs ReadingTest) sub denumiri înrudite (§3).
*Nu promit:* impact asupra alegerii jocului.

**P5 — Feed-forward pentru Stroop („Culorile").** După greșeală, micro-text „Ai ales cuvântul — privește culoarea" (legat de P1).
*Dovada decalajului:* §2D — feedbackul generic nu face distincția Stroop vizibilă.
*Nu promit:* îmbunătățirea scorului Stroop.

---

## 7. Fișiere vizate (dacă propunerile se implementează ulterior — doar la aprobare)

| Fișier | Modificare propusă |
|---|---|
| `src/components/gameModes/shared.tsx` | P1/P5 — rând corectiv în ChoiceView după greșeală (textual, nu doar culoare — accesibilitate) |
| `src/components/gameModes/quizModes.tsx` | P1 — textul corectiv per mod (calc/color/read) |
| `src/useApp.tsx:740–748` | P2 — condiția/textul mesajului de scor 0 |
| `src/lib/constants.ts` (`d` la `calc`) | P3 — descrierea cardului |
| `src/lib/translations.ts` | P1–P5 — traducerile RU ale textelor noi |
| `src/components/ReadingTest.tsx` / `TestsHubView.tsx` | P4 — clarificarea denumirii |

**Păstrat intact:** mecanicile de punctaj, stele, recompense, dificultate, navigația, suportul RO/RU, testele existente. Nicio schimbare de structură sau dependențe.

---

## 8. Dovezi (toate în `audit-ui/etapa-5-learning-design/`)

| Fișier | Ce arată | Tip |
|---|---|---|
| `FISA-LEARNING-DESIGN.png` | planșa celor 3 activități | sinteză |
| `CARD-calc-ro.png` / `CARD-color-ro.png` / `CARD-read-ro.png` | descrierea de pe card (RO) | UI live |
| `GRESEALA-calc-ro.png` | „4 + 5 = ?" → alegere greșită „12" (✗ roșu) + „9" revelat (✓ verde) | UI live |
| `GRESEALA-read-ro.png` | „Ce cuvânt ai văzut?" („creion") → „csetdn" (✗) + „creion" revelat (✓) | UI live |
| `REZULTAT-calc-ro.png` / `REZULTAT-read-ro.png` | feedbackul final (mesaj, stele, „Încă X pct") | UI live |
| `STAT-blocat-color-guest.png` | „Culorile" ca oaspete → redirect la login | UI live |
| `CARD-jocuri-ru.png` / `CARD-att-ru.png` | cardurile în rusă (suport RU păstrat) | UI live |
| `scripts/learning-design-audit.cjs`, `ld-card-fix.cjs`, `ld-read-ru.cjs` | scripturile de captură (reproductibile) | cod |
