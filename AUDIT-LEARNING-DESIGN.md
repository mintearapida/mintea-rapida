# Audit Learning Design — card ↔ abilitate exersată ↔ feedback după greșeală

**Etapa:** Audit și strategie · **Ramura:** `arena/f714f306-mintea-rapida` · **Data:** 2026-12-21 (v2)
**Skill aplicat:** *Learning Design* — **căutat pe GitHub și instalat**: `revfactory/harness-100` → `en/08-course-builder/.claude/skills/learning-design/skill.md`, instalat local la **`.claude/skills/learning-design/SKILL.md`**. Metodologia folosită din skill: **Backward Design (UbD)**, **Bloom's Taxonomy**, **Gagne's Nine Events of Instruction**, **Cognitive Load Theory**, **formula obiectivelor ABCD**.
**Onestitate:** dovezile sunt din aplicația reală (același cod sursă cu producția) și din cod; capturile sunt cele din runda de audit de astăzi (`audit-ui/etapa-5-learning-design/`). Efectele de învățare reale rămân **⚠️ [IPOTEZĂ — VALIDARE CU ADULȚII]**.

**Activități alese:** **Calcul rapid** (`calc`, gratuit) · **Culorile** (`color`, cu cont) · **Citire rapidă** (`read`, gratuit).

---

## Metoda (cum aplic skill-ul pe fiecare activitate)

Urmez **Backward Design** în sensul skill-ului, pentru fiecare activitate:
1. **Rezultate dorite** — promisiunea cardului tradusă în obiectiv, analizat cu **formula ABCD** (Audience/Behavior/Condition/Degree);
2. **Dovezi de evaluare** — ce colectează jocul cu adevărat (scor, stele, penalizări, ce arată feedbackul);
3. **Experiența de învățare** — mecanica propriu-zisă, nivelul **Bloom** exersat și acoperirea **celor 9 evenimente Gagne** (în special #2 „State Objectives" = descrierea de pe card și #7 „Provide Feedback" = feedbackul după greșeală), plus **Cognitive Load** al momentului de greșeală.

---

## 1. Calcul rapid — CALCUL

### A. Descrierea de pe card (dovadă: `CARD-calc-ro.png`)
| RO | RU | Sursă |
|---|---|---|
| „Rezolvă cât mai multe în 30 s" | „Решай как можно больше за 30 с" | `src/lib/constants.ts:49`, `src/lib/translations.ts:549` |

### 1.1 Rezultate dorite — analiză ABCD (formula din skill)
| Literă | Conținut în card | Verdict |
|---|---|---|
| A (Audience) | copilul (implied, clasele 1–4) | implicit |
| B (Behavior) | „rezolvă" (calcule) | prezent |
| C (Condition) | „în 30 s" | prezent |
| D (Degree / criteriu de succes) | „cât mai multe" — **vag** | **absent ca măsură** |

Jocul are însă criterii numerice ascunse: **stele la 15/40/75 pct** (`src/lib/progress.ts`, pragurile `getStarThresholds`) și penalizare −3 pct/greșeală. Deci *există* un „Degree" în sistem, dar **nu e comunicat** — prima nealiniere Backward Design: evaluarea (stadiul 2) cere ceva ce obiectivul (stadiul 1) nu spune.

### 1.2 Dovezi de evaluare (ce măsoară jocul)
`quizGenerators.tsx:120` — `+`/`−`/`×`, dificultate adaptivă (`m = min(cap, b0 + score·0.4)`), nivel 4 = doi termeni; `quizModes.tsx` TimedQuizMode — 4 variante, 30 s; `shared.tsx` ctx.hit/miss — +5 (+3 la serie ≥3), **−3 la greșeală + resetarea seriei**. **Măsoară: fluență aritmetică sub presiune de timp, cu acuratețe implicită.**

### 1.3 Feedback după greșeală (dovadă live: `GRESEALA-calc-ro.png` — „4 + 5 = ?", alegere greșită „12")
- **Gagne #7 (Provide Feedback): parțial prezent** — ChoiceView: ✗ + roșu `is-bad` pe alegerea greșită, **✓ + verde `is-ok` pe „9" (corectul revelat)**; pauză 580 ms; `sfx.bad()`; burst „−3"; seria resetată.
- **Cognitive Load (din skill): efectul informației tranzitorii** — revelația corectă dispare în **580 ms**, în timp ce pe ecran concurează simultan 4 semnale tranzitorii (✗, ✓, „−3", sunet). Pentru publicul-țintă (copii care citesc încet) corecția poate dispărea înainte de a fi procesată — feedbackul e **corectiv prin revelație, dar nu prin înțelegere**. Nu se verbalizează relația („4 + 5 = 9").
- **La nivel de rundă (Gagne #8/#9):** mesaj pe baza de scor + „Încă X pct până la ★" (`REZULTAT-calc-ro.png`); **#9 (Enhance Retention & Transfer) absent** — nicio recapitulare a greșelilor.
- **Problemă de acuratețe (dovadă: cod + `REZULTAT-calc-ro.png`):** „Nicio problemă, prima încercare e de încălzire" apare la **orice** scor 0 (`useApp.tsx:745` — `score === 0`), nu doar la prima încercare.

### 1.4 Verdict de aliniere (Backward Design)
| Stadiu UbD | Stare | Observație |
|---|---|---|
| 1. Rezultate dorite | **parțial** | ABCD fără D; viteza promisă, acuratețea pedepsită tăcut |
| 2. Dovezi de evaluare | **parțial** | scorul combină viteza + acuratețea (stele ascunse) |
| 3. Experiența | **aliniat** | mecanică = exact „rezolvă cât mai multe în 30 s" |
| Bloom | **Apply** (calcul) + Remember (comenzi aritmetice) | evaluare MC potrivită nivelului |
| Gagne | #2 ✓ (card), #4 ✓, #5 —, #6 ✓, #7 **parțial**, #8 ✓, #9 ✗ | |

---

## 2. Culorile — ATENȚIE

### A. Descrierea de pe card (dovadă: `CARD-color-ro.png`)
| RO | RU | Sursă |
|---|---|---|
| „Alege culoarea literelor, nu cuvântul" | „Выбирай цвет букв, а не слово!" | `src/lib/constants.ts:53`, `src/lib/translations.ts:76` |

### 2.1 Analiză ABCD
| Literă | Conținut | Verdict |
|---|---|---|
| A | copilul (implied) | implicit |
| B | „alege culoarea literelor" | **foarte precis** (chiar distincția Stroop) |
| C | „nu cuvântul" — capcana e comunicată | **prezent și valoros** |
| D | lipsă (fără criteriu de succes) | absent |

Cea mai bună descriere dintre cele trei: **Gagne #2 (State Objectives) e făcut corect** — descrierea anticipează conflictul atențional. Promptul repetă instrucțiunea în joc, subliniată (`quizGenerators.tsx:258`) = **Gagne #5 (Provide Guidance)**, scaffold potrivit vârstei.

### 2.2 Abilitate exersată + dovezi de evaluare
`quizGenerators.tsx:245` — cuvânt din paletă scris cu **altă cerneală** (Stroop), palete 3→6 culori/nivel, corect = cerneala. **Bloom: Analyze (distinge între două dimensiuni concurente) + inhibiție executivă** — cel mai înalt nivel Bloom din cele trei. Evaluare MC = potrivită.

### 2.3 Feedback după greșeală
Componentă **identică** cu §1 (ChoiceView + `ctx.miss(3)`): ✗/✓ revelat, 580 ms, −3 pct, serie resetată. **Specific pentru Stroop lipsește**: nu se spune *ce* dimensiune a fost aleasă greșit („ai ales ce scrie, nu culoarea") — exact feed-back-ul care ar face distincția vizibilă (Gagne #7 „confirm performance" nu se califică integral: confirmă *ce* e corect, nu *de ce* alegerea a fost greșită).
**⚠️ Momentul greșelii nu a putut fi capturat live** (jocul cere cont; sandbox → `supabase.co` și `vercel.app` blocate) — verificat pe componenta partajată (live la calc/read) + cod; vezi §5.

### 2.4 Verdict de aliniere
| Stadiu UbD | Stare | Observație |
|---|---|---|
| 1. Rezultate dorite | **bine** | ABCD aproape complet (B+C clare, D absent) |
| 2. Dovezi | **bine** | scorul măsoară exact alegerea cernelei |
| 3. Experiența | **bine** | Stroop clasic + scaffold în prompt |
| Gagne | #2 ✓✓ (card + prompt), #5 ✓, #7 **parțial** (lipsă specificitatea), #9 ✗ | |

---

## 3. Citire rapidă — CITIRE

### A. Descrierea de pe card (dovadă: `CARD-read-ro.png`)
| RO | RU | Sursă |
|---|---|---|
| „Citește cuvântul într-o clipă" | „Прочитай слово одним взглядом" | `src/lib/constants.ts:51`, `src/lib/translations.ts:194` |

### 3.1 Analiză ABCD
| Literă | Conținut | Verdict |
|---|---|---|
| A | copilul (implied) | implicit |
| B | „citește" | **nealiniat** — mecanica cere *recunoașterea* cuvântului dintre confuzabile, nu citirea |
| C | „într-o clipă" (expunere scurtă) | prezent |
| D | lipsă | absent |

### 3.2 Abilitate + dovezi de evaluare
`quizModes.tsx:241` FastReadMode — expunere **1000→350 ms**, 4 variante ortografic apropiate (`sim(w, k)` — 3/2/1/1 confuzii/nivel), 10 cuvinte. **Bloom: Remember/Recognize (recunoașterea formei cuvântului) + discriminare ortografică** — nivelul 1–2 Bloom. NU viteza de citire (wpm) și NU comprehensiunea — acelea le măsoară **testul din Teste** (`ReadingTest.tsx`, „Cât de repede citești?").

### 3.3 Feedback după greșeală (dovadă live: `GRESEALA-read-ro.png` — „creion", alegere greșită „csetdn")
✗ roșu + **✓ verde pe „creion" (revelat)**, 580 ms; `sfx.bad()`; **fără penalizare de puncte** (diferit de calc și color!) — doar contorizare pentru insigna „Fără greșeală". La rezultat: „Un început grozav!…" (`REZULTAT-read-ro.png`). Același efect tranzitoriu ca la §1 (Cognitive Load); distincția ortografică nu e evidențiată („diferă la «t»").

### 3.4 Verdict de aliniere
| Stadiu UbD | Stare | Observație |
|---|---|---|
| 1. Rezultate dorite | **nealiniat** | B („citește") ≠ comportamentul măsurat (recunoaștere) |
| 2. Dovezi | **bine** | scorul = recunoașterea corectă |
| 3. Experiența | **bine pentru recunoaștere** | dar promisiunea „citire" nu e acoperită |
| Gagne | #2 ✗ (obiectivul greșit formulat), #7 **parțial**, #9 ✗ | |
| + confuzie de denumire | două activități „citire rapidă" (joc vs. test) cu mecanici diferite | §3.2 |

---

## 4. Tabel sinoptic (Backward Design + Gagne #7)

| Activitate | Obiectiv card (ABCD) | Nivel Bloom real | Feedback după greșeală (Gagne #7) | Aliniere |
|---|---|---|---|---|
| Calcul rapid | B✓ C✓ D✗ (viteza promisă, acuratețea pedepsită) | Apply | revelație 580 ms (✗/✓), −3 pct, serie resetată | **bună, cu decalaje** |
| Culorile | B✓✓ C✓ D✗ (capcana comunicată!) | **Analyze** | revelație 580 ms, −3 pct; **lipsă specificul Stroop** | **cea mai bună** |
| Citire rapidă | B✗ („citește" ≠ „recunoaște") C✓ D✗ | Remember/Recognize | revelație 580 ms, **fără** penalizare (inconsistent!) | **medie** |

**Gagne — comun tuturor:** #2 (obiective) = cardul ✓; #4 (conținut) ✓; #6 (performanță) ✓; #7 (feedback) **parțial**; #8 (evaluare = scor/stele) ✓; **#9 (retenție/transfer) absent** — nicio recapitulare a greșelilor; #3 (cunoștințe anterioare) absent (acceptabil la drill-uri).
**Cognitive Load — comun:** efectul informației tranzitorii la revelația de 580 ms, amplificat de cele 4 semnale simultane (reducere propusă: P1).

---

## 5. Ce NU am putut verifica (onest)

1. **Runda live la „Culorile"** — jocurile de atenție cer cont; login-ul real e imposibil din sandbox (`curl` → 000 la `supabase.co`; Chromium blocat la `supabase.co`/`vercel.app`). Contul de test creat pentru încercare a fost **șters** (cascade verificat). Dovezile pentru acest joc: card live ✓, blocare live ✓ (`STAT-blocat-color-guest.png`), generator din cod ✓, **același ChoiceView verificat live** la calc/read ✓.
2. **Bug de UX (descoperit în timpul auditului)** — `src/useApp.tsx:533–537`: `AuthRetryableFetchError` poartă `status` numeric (500), deci o cădere de rețea afișează „Nume sau parolă greșite." în loc de „Conexiunea a eșuat…" (reprodus live).
3. **Efectele de învățare** (retenție, transfer, câștiguri de scor) — **⚠️ [IPOTEZĂ — VALIDARE CU ADULȚII]**; skill-ul cere evaluare prin dovezi — acestea nu pot fi obținute fără studiu cu utilizatori (minori doar cu părinte/profesor de față).
4. **RU în rundă** — verificat doar la nivel de card (`CARD-jocuri-ru.png`, `CARD-att-ru.png`).
5. **Zona de părinte: NEVERIFICAT LIVE** (flux server-side).

---

## 6. Propuneri (fără promisiuni fără dovezi)

> **Status (2026-12-21):** P1–P6 sunt **implementate** pe branch-ul de lucru (feedback corectiv
> specific + fereastră prelungită, condiția „prima încercare", descrieri oneste, explicația
> Stroop, recapitularea „De repetat"). Dovada: `audit-ui/etapa-5-learning-design/` (stare
> post-corecție) + `pre-fix/` (starea anterioară). Nu promit câștiguri de învățare măsurate —
> acestea rămân de validat cu adulți (§5).

> Fiecare propunere = **dovada decalajului** + **limita afirmației**. Scanarea documentelor de strategie existente după tipare de promisiuni („va crește", „garantat", „studii arată", „rezultate rapide" — 0 rezultate) confirmă convenția ⚠️[IPOTEZĂ] păstrată.

**P1 — Feedback corectiv specific + durabil (toate cele 3 moduri).** Pe lângă revelație: un rând contextual (calc „4 + 5 = 9"; color „Ai ales ce scrie — răspunsul e culoarea X"; read „Cuvântul era «creion» — diferă la litera t") și prelungirea ferestrei de afișare (ex. până la următoarea întrebare) — remediere pentru *efectul informației tranzitorii* (Cognitive Load Theory, skill).
*Dovada decalajului:* ChoiceView 580 ms, generic (§1–3); modelul corectiv există deja (`CourseMath.tsx:641` „Răspunsul corect este:").
*Nu promit:* câștiguri de învățare/scor — impactul se testează cu utilizatori.

**P2 — Corectarea mesajului „prima încercare"** (`useApp.tsx:745`): condiția `score === 0` nu implică „prima încercare" — se verifică e prima rundă sau se generalizează textul.
*Dovada:* cod + `REZULTAT-calc-ro.png`. *Nu promit:* nimic dincolo de acuratețea textuală.

**P3 — Card = obiectiv ABCD complet.** Adăugarea criteriului de succes comunicat („steaua = 15 pct" sau „cât mai multe, cât mai puține greșeli") pentru a alinia stadiul 1 UbD cu evaluarea reală; la fel, menționarea penalizării la calc.
*Dovada:* ABCD fără D (§1.1) vs praguri ascunse (`progress.ts`); card `calc` vs `ctx.miss`. *Nu promit:* efecte asupra jocului.

**P4 — Diferențierea celor două „citiri".** Jocul = „recunoaște cuvântul văzut în fugă"; testul = viteza de citire. Sau redenumire.
*Dovada:* FastReadMode vs `ReadingTest.tsx` (§3.2). *Nu promit:* impact asupra alegerii.

**P5 — Feed-forward Stroop.** După greșeală în „Culorile": „Ai ales cuvântul — privește culoarea" (legate de P1).
*Dovada:* §2.3. *Nu promit:* îmbunătățirea scorului Stroop.

**P6 — Gagne #9 la nivel de rundă (opțional).** Recapitularea scurtă a greșelilor pe ecranul de rezultat („De repetat: …") — ar completa evenimentul #9 (Enhance Retention & Transfer) absent la toate cele 3.
*Dovada:* §4 (absența comună); necesită jurnalizarea itemilor greșiți (modificare mai largă — vezi §7). *Nu promit:* retenție măsurabilă.

---

## 7. Fișiere vizate (implementare doar la aprobare explicită)

| Fișier | Modificare propusă |
|---|---|
| `src/components/gameModes/shared.tsx` | P1/P5 — text corectiv + durată mărită în ChoiceView |
| `src/components/gameModes/quizModes.tsx` | P1 — textul corectiv per mod |
| `src/useApp.tsx:740–748` | P2 — condiția/textul mesajului de scor 0 |
| `src/lib/constants.ts` (card `calc`) | P3 — descrierea ABCD |
| `src/lib/translations.ts` | P1–P5 — traducerile RU |
| `src/components/ReadingTest.tsx` / `TestsHubView.tsx` | P4 — clarificarea denumirii |
| `src/screens/ResultView.tsx` | P6 (opțional) — recapitularea greșelilor |

**Păstrat intact:** mecanicile de punctaj/stele/recompense/dificultate, navigația, suportul RO/RU, testele existente, structura, dependențele.

---

## 8. Dovezi (`audit-ui/etapa-5-learning-design/` — capturate astăzi din aplicația reală)

| Fișier | Ce arată | Tip |
|---|---|---|
| `FISA-LEARNING-DESIGN.png` | planșa celor 3 activități (card │ greșeală │ rezultat) | sinteză |
| `CARD-calc-ro.png` / `CARD-color-ro.png` / `CARD-read-ro.png` | descrierile de pe card (RO) | UI live |
| `GRESEALA-calc-ro.png` | „4 + 5 = ?" → ✗ pe „12", ✓ pe „9" revelat (580 ms) | UI live |
| `GRESEALA-read-ro.png` | „Ce cuvânt ai văzut?" → ✗ pe „csetdn", ✓ pe „creion" revelat | UI live |
| `REZULTAT-calc-ro.png` / `REZULTAT-read-ro.png` | feedbackul final (mesaj, stele, „Încă X pct") | UI live |
| `STAT-blocat-color-guest.png` | „Culorile" ca oaspete → login | UI live |
| `CARD-jocuri-ru.png` / `CARD-att-ru.png` | carduri în rusă (suport RU păstrat) | UI live |
| `.claude/skills/learning-design/SKILL.md` | skill-ul instalat (sursa metodologiei) | skill |
| `scripts/learning-design-audit.cjs`, `ld-card-fix.cjs`, `ld-read-ru.cjs` | capturile sunt reproductibile | cod |
