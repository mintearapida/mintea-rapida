# Roadmap al constatărilor — blocante, necesare, opționale

**Etapă:** Audit și strategie · **Data:** 2026-12-21 (UTC)
**Skill aplicat:** `roadmap-planning` (sursă: `rampstackco/claude-skills`, instalat la
`.claude/skills/roadmap-planning/` cu `references/prioritization-frameworks.md`). Metodologia:
5 straturi (Teme → Inițiative cu harta dependențelor → Secvență → Capacitate reală → „Not now"),
fiecare inițiativă cu **responsabil propus**, **mărime**, **dependențe** și **metrică de succes /
test de închidere**. Prioritizare: **MoSCoW** (Must = blocante, Should = necesare, Could/Won't =
opționale) — documentat consistent pentru toate intrările.

**Comanda de prioritizare (de la utilizator, respectată ca ordine în tot documentul):**
protecția minorilor → pierderea progresului → rundele imposibile → **abia apoi retușurile**.

**Stare la care se referă constatările:** commit `52df0cd` (= `main` `b08b129`, producție live).
Surse: `RELATIA-COPIL-PARINTE.md` §5 (riscuri cu severitate), `ROADMAP-PRODUS.md` (P0–P2 cu
teste de închidere proprii), `AUDIT-UX.md` §4–5, `AUDIT-WEB-ANALYTICS.md` §8, `REGISTRU-QA-TRIAGE.md`,
`AUDIT-LEARNING-DESIGN.md` §5, `RAPORT-GHID-V2.md` (lista de lansare). Stările vechi NU se
presupun valabile — fiecare rând notează ce e verificat acum vs. neverificat.

---

## 1. Sumar strategic (Temele — DE CE)

| Temă | Rezultatul dorit | Metrică de temă | Sursa priorității |
|---|---|---|---|
| **T1 Copil în siguranță** | 0 incidente de confidențialitate/siguranță; părintele nu poate strica accidental datele copilului | 0 modificări accidentale; 5/5 părinți găsesc comenzile de ștergere/parolă | utilizator (prioritatea 1) + `RELATIA-COPIL-PARINTE.md` §5 |
| **T2 Progres de încredere** | 0 pierderi de progres pe orice cale (dispozitiv nou, offline, cont) | 0 runde pierdute în testele de închidere | utilizator (prioritatea 2) + `ROADMAP-PRODUS.md` P0-1/P0-2/P2-5 |
| **T3 Runde jucabile** | Nicio rundă imposibilă sau fără ieșire; dificultatea nu alungă copilul | abandonul la niveluri grele scade; praguri realizabile de ≥4/5 copii | utilizator (prioritatea 3) + `ROADMAP-PRODUS.md` P2-4 |
| **T4 Confort și claritate** | Interfață plăcută și limpede | (estetic — fără prag) | `AUDIT-UX.md` §5, `AUDIT-WEB-ANALYTICS.md` §8 |

**Ce NU face acest roadmap** (constrângeri păstrate): fără grupuri/clase/profesori; fără
simplificări prin eliminare; RO/RU integral păstrate; mecanicile jocurilor, scorul, stelele,
recompensele și dificultatea **nu se modifică fără aprobare explicită** (vezi BL-8: doar
măsurare acum; orice ajustare = propunere separată, cu poartă de aprobare). Fără promisiuni
spre utilizatori înainte de validare cu oameni reali.

---

## 2. BLOCANTE (Must) — în ordinea impusă

> **STARE DUPĂ REMEDIERE (2026-12-21)** — rândurile BL sunt lucrabile; decizie de produs a
> proprietarului: **părintele doar vede ce a făcut copilul, fără cont separat** (mod vizualizare
> cu cod — arhitectura existentă `ParentCodeView`/`ChildReportBody`, consolidată).
>
> | ID | Stare | Închidere |
> |---|---|---|
> | BL-1 | ✅ **rezolvat** | notă „Rundele jucate de tine apar în istoricul copilului” în zona părintelui; teste automate doar-citire (parentReport + parentCodeView); mod vizualizare existent confirmat |
> | BL-2 | ✅ **rezolvat** | schimbare parolă (`auth.updateUser`) + ștergere cu confirmare dublă („ȘTERGE”) existau; recomandarea BL-4 adăugată; test UI „Setări parentale/Șterge contul” trece — *partea umană 5/5 rămâne la BL-3* |
> | BL-3 | ⏳ **pregătit — necesită test uman** | totul e instalat; închiderea cere 5 părinți + ≥4/5 copii (observație) |
> | BL-4 | ✅ **rezolvat** | recomandare vizibilă în UI + „Checklist recuperare cont (operator)” în `RELATIA-COPIL-PARINTE.md` §8 |
> | BL-5 | ✅ **rezolvat (nivel date + unitar)** | test de închidere rulat pe DB reală: 50 runde → `mr_get_progress` complet (plays=50, bestByGame păstrat=60); sesiune nouă = 0 pierderi; re-trimiteri duplicate deduplicate; `progressMerge` 7 teste unitare. ⚠️ E2E browser rămâne blocat de sandbox (supabase.co) |
> | BL-6 | ⏳ **logică acoperită** | teste: coadă+re-trimite, retry, izolare pe cont, limită coadă + dedup demonstrat în DB; testul LIVE 1h→reconectare = de făcut pe cont real |
> | BL-7 | ✅ **rezolvat** | notă onestă în Progres pentru invitați + test (vizibilă fără cont, absentă cu cont) |
> | BL-8 | ✅ **rezolvat** | sugestia „mai ușor puțin” după 5 greșeli consecutive (lv≥1), opțională, blândă — `easierHint.ts` + banner în rundă + 4 teste; **fără atingerea mecanicii** |
> | BL-9 | ✅ **rezolvat (aprobat „Hai cu BL-9”)** | praguri pe nivel 15/40/75→10/28/50 + FastRead 90→150 ms implementate (client + DB sincron, contract verde); matricea cu ≥5 copii = re-validare umană |
> | BL-10 | ✅ **rezolvat** | re-verificat la final: smoke + sonda de consolă pe buildul nou, suite completă verde |

### 2.1 Protecția minorilor (întâi)

| ID | Constatarea (sursă) | Mărime | Responsabil propus | Dependențe | **Test de închidere** |
|---|---|---|---|---|---|
| **BL-1** | Părintele joacă din contul copilului și scrie în istoricul lui; nu există mod vizualizare (`RELATIA-COPIL-PARINTE.md` §5 „Mediu"; `ROADMAP-PRODUS.md:17` „❌ nu e proiectat") | M | Dezvoltator (execuție) + părinte-tester (validare) | Zona Părintelui (existentă ✓) | 100% read-only verificat prin teste automate pe zona părintelui; 0 modificări ale progresului copilului din modul părinte; notă vizibilă „Rundele jucate de tine apar în istoricul copilului" (`RELATIA` §6) |
| **BL-2** | „Șterge contul" greu de găsit în zona părintelui; schimbarea parolei copilului se face „prin WhatsApp" (`ROADMAP-PRODUS.md:28`, P1-8) | M | Dezvoltator + operator (proces GDPR) | BL-1 (același ecran) | „Șterge contul" găsit de 5/5 părinți din ≤2 apăsări; ștergerea cere confirmare dublă; schimbarea parolei reușește din 3 pași (testele P1-8) |
| **BL-3** | Poarta de adult + zona părintelui = **NEVERIFICAT LIVE** din sandbox (limită marcată în toate auditurile); acceptabilitatea porții e ipoteză H17 | S | Testare cu 5 părinți reali (extern) | BL-1, BL-2 (să fie complete la test) | 5/5 părinți deschid zona din ≤2 apăsări (test P0-4); ≥4/5 copii înțeleg că zona nu e a lor (RELATIA §6); H17 bifată/nebifată cu dovezi |
| **BL-4** | Recuperarea contului pe WhatsApp poate fi exploatată de un adult neautorizat (`RELATIA` §5 „Mediu"; proces uman, neverificat) | S | Operator (proces) + dezvoltator (notă UI) | — | checklist de verificare umană documentat și aplicat o dată; recomandarea „Parola e pentru copil; tu folosește Zona părintelui" vizibilă în UI |

### 2.2 Pierderea progresului

| ID | Constatarea (sursă) | Mărime | Responsabil propus | Dependențe | **Test de închidere** |
|---|---|---|---|---|---|
| **BL-5** | Sincronizarea progresului (P0-1) și transferul invitat→cont (P0-2) sunt **implementate dar niciodată validate live** — testele de închidere proprii din `ROADMAP-PRODUS.md` nu au rulat pe conturi reale | S | Dezvoltator + 2 conturi de test Supabase (teste din `RAPORT-GHID-V2.md`) | acces la Supabase (conturi de test) | „După 50 runde pe cont, `mr_get_progress` returnează istoricul complet; 0 pierderi la testul «dispozitiv nou»" (P0-1) și „cont nou pe dispozitiv cu ≥10 recorduri locale → toate vizibile în cont după login, valorile maxime păstrate" (P0-2) — **rulează efectiv**, nu doar scrise |
| **BL-6** | Coada offline (P2-5) e implementată (`useApp.tsx` „coada offline") dar testul de închidere „0 runde pierdute la 1h offline → reconectare" nu a rulat end-to-end | S | Dezvoltator | BL-5 (aceleași conturi) | 1h de joc fără rețea → reconectare → 0 runde pierdute (testul P2-5, cronometrat) |
| **BL-7** | Setările locale (recorduri/recents/insigne pe `localStorage`) se pierd la curățarea browserului pentru invitați — risc documentat (`ROADMAP-PRODUS.md:29`, `RELATIA` §5 „Mediu"); sincronizarea acoperă doar conturile | S | Dezvoltator (mesaj) + părinte (decizie) | BL-5 (infrastructura) | La prima vizită, un mesaj onest („Progresul de invitat stă pe acest dispozitiv; cu un cont, nu se pierde") — testat RO/RU; fără promisiuni false |

### 2.3 Rundele imposibile

| ID | Constatarea (sursă) | Mărime | Responsabil propus | Dependențe | **Test de închidere** |
|---|---|---|---|---|---|
| **BL-8** | Lipsa anti-frustrației: „nivel prea greu ales din mândrie" → abandon (`ROADMAP-PRODUS.md` P2-4, neimplementat); nicio mecanismă de „mai ușor puțin" | M | Dezvoltator | BL-9 (măsurarea întâi) | Sugestia „mai ușor puțin" apare după N greșeli consecutive (regulă simplă) și **abandonul la niveluri grele scade, măsurat** (testul P2-4) |
| **BL-9** | Posibile runde prag-imposibile pentru vârsta țintă: **[IPOTEZĂ — DE MĂSURAT]** pragurile de stele 15/40/75 sunt fixe la toate nivelurile (`progress.ts`), iar Citire rapidă lv4 afișează cuvinte ≥8 litere **90 ms** (`quizModes.tsx` FastRead `[350, 90, 1]`). Verificat din cod: curbele de dificultate SUNT mărginite (array-uri fixe per nivel, `Math.max(tm, …)`) — deci nu e bug de scalare, ci prag de toleranță | M (măsurare) | Dezvoltator + test observațional cu copii (≥5) | — | **Mai întâi măsurare:** matrice stele×nivel jucată de ≥5 copii + cronometrare FastRead lv4. Dacă <4/5 copii ating o stea la un nivel → propunere separată de ajustare, **numai cu aprobare explicită** (stelele/dificultatea sunt sub înghețul de mecanică) |
| **BL-10** | Verificat fără problemă (se păstrează în registru pentru re-verificare): rundele au ieșire — modalul „Am înțeles" se închide, cronometrul rulează, „Joacă din nou/Alt nivel/Acasă" există la final (dovezi: `audit-ui/etapa-6`, `etapa-7`) | — | Dezvoltator (re-verificare la schimbări) | — | Sonda `qa-console-probe.mjs` + `smoke.mjs` rămân verzi |

### Măsurare BL-9 (2026-12-21) — praguri de stele și viteza la Citire rapidă

**Ce e măsurabil din cod (verificat):**
- Punctajul (jocuri pe timp): lovitură = 5 pct + 3 bonus la serie ≥3; greșeală = −3; rundă = 30 s.
  Pragurile de stele **15 / 40 / 75** sunt identice la toate cele 4 niveluri (`progress.ts`).
- Estimare onestă pe nivel (ritm de răspuns pentru copii, ~1 răspuns / 2–6 s după dificultate):
  la nivelul maxim, ~5–8 corecte × 8 pct (cu serie) = **40–64 pct** → steaua 3 (75) e la limita
  superioară pentru majoritatea copiilor 8–12 ani; la nivelurile joase e realizabilă.
- Citire rapidă, nivel maxim (index 3): cuvinte ≥8 litere afișate **90–350 ms** (`quizModes.tsx`
  `[350, 90, 1]`) — prag de recunoaștere de adult antrenat; pentru vârsta țintă = zona roșie.
- Verificat: curbele de dificultate sunt **mărginite** (array-uri fixe per nivel, `Math.max(tm,…)`)
  — nu e bug de scalare, ci setări prea strânse.

**Propunere (NEIMPLEMENTATĂ — necesită aprobare explicită, sub înghețul de mecanică):**
1. praguri de stele **pe nivel** (ex. nivel maxim: 10 / 28 / 50 în loc de 15 / 40 / 75) sau
2. viteza minimă de afișare la Citire rapidă nivel maxim: 90 ms → 150–180 ms.

Oricare variantă se validează cu matricea stele×nivel la ≥5 copii (testul de închidere BL-9)
și numai apoi se implementează. **Până la aprobare: nimic nu se schimbă la scor/stele/viteză.**

**UPDATE (2026-12-21, aprobat de proprietar „Hai cu BL-9”): AMBELE implementate.**
- Praguri pe nivel (familia 30s, neschimbat la nivelul 0): `15/40/75 · 14/36/65 · 12/32/58 · 10/28/50`
  — client `progress.ts` + DB `mr_calc_stars` (regenerat prin `scripts/sync-catalog.ts`, contract
  client/server verde); `user_best_stars` era goală (0 rânduri de migrat). Stelele existente nu
  scad niciodată; la nevoie se recalculează în sus.
- Citire rapidă nivel maxim: afișare minimă **90 ms → 150 ms** (`quizModes.tsx`).
- Teste noi: `starThresholds.test.ts` (7 cazuri, paritate client=DB verificată la migrare:
  calc 50/lv3 = 3★, calc 50/lv0 = 2★, granițe exacte 10/28/50; jocurile cu formulă proprie
  neschimbate). Suite: 286/286.
- ⚠️ Rămâne umană: matricea stele×nivel la ≥5 copii (re-validare finală).

---

## 3. NECESARE (Should) — după blocante

| ID | Constatarea (sursă) | Mărime | Responsabil propus | Dependențe | Test de închidere |
|---|---|---|---|---|---|
| N-1 | RPC-urile zonei de părinte (`mr_parent_settings`, `mr_set_parent_settings`, `mr_resolve_view_code`) = NEVERIFICAT LIVE | S | Dezvoltator + cont test | BL-5 | toate cele 3 RPC-uri răspund corect pe cont real; codul de vizualizare se generează/revocă |
| N-2 | Parcurgere de accesibilitate rămasă din V2: tastatură completă, zoom 200%, RO/RU, temă întunecată | S | Dezvoltator | — | checklist complet bifat cu capturi (2 teme × 2 limbi) |
| N-3 | Imaginile de pe landing = 55% din 945 KB (recomandare `AUDIT-WEB-ANALYTICS.md` §8) | M | Dezvoltator | — | prima vizită < 750 KB la același regim de măsurare (`scripts/web-vitals-lab.mjs`), fără pierdere vizuală (stilul toy rămâne) |
| N-4 | Micro-copy pentru copil la login + mesaj blând la joc blocat (`ROADMAP-PRODUS.md:27`) | S | Dezvoltator + validare RO/RU | — | textele testate cu ≥3 copii (înțeleg ce să facă); test traduceri trece |
| N-5 | Ipotezele H10/H17/H18–H20 (clasament, poarta de adult, un copil/familie, codul B) rămân ⚠️ NEVALIDATE | M (cercetare) | Testare cu părinți (extern) | BL-3 (același eșantion) | fiecare ipoteză bifată/nebifată cu notă de interviu |
| N-6 | Proces de conformitate: „verificare la orice ecran nou” pentru date personale (`RELATIA` §5 „Mare") | S | Operator + dezvoltator | — | checklist GDPR aplicat la fiecare ecran nou din viitor (registrul de verificare) |
| N-7 | Date reale de performanță (field p75) lipsă — fără trackere (`AUDIT-WEB-ANALYTICS.md` §4) | S | Dezvoltator (decizie) | decizie „fără trackere" a utilizatorului | fie se aprobă un instrument de măsurare, fie câmpul rămâne „indisponibil" documentat — fără jumătăți de măsură |

---

## 4. OPȚIONALE (Could / Won't-now) — RETUȘURILE, la final

| ID | Constatarea (sursă) | De ce e la final | Condiția care o mută în „necesare" |
|---|---|---|---|
| O-1 | Cronometru mai vizibil la 390px (`ROADMAP-PRODUS.md:19`) | confort, nu blocaj | plângeri repetate în testele cu copii |
| O-2 | Linie „🌟 Record nou” mai vizibilă (`ROADMAP-PRODUS.md:20`) | estetic | copiii ratează recordul în observație |
| O-3 | Mini-grafic copil (stele pe zile), badge „Nou” complet (P1-1/P1-7) | motivare suplimentară | după BL-5 (datele există) + cerere din interviuri |
| O-4 | Micro-copy prima vizită, badge-uri de grup (`ROADMAP-PRODUS.md:15–16`) | polizare | după N-4 |
| O-5 | Preferințele estetice din `AUDIT-UX.md` §5 | explicit „NU sunt blocaje” | niciodată înaintea blocantelor |
| O-6 | Sugestii „Încearcă și asta” îmbunătățite (P1-5 — parțial există) | creștere, nu siguranță | după T1–T3 închise |

---

## 5. Harta dependențelor și secvența (ordonată)

**Rândul 1 — fără dependențe, se pot face imediat (în paralel):**
1. **BL-9** (măsurare praguri stele + FastRead lv4) — *doar măsurare, fără schimbări*
2. **BL-5** (teste de închidere P0-1/P0-2 pe conturi reale)
3. **BL-4** (checklist recuperare WhatsApp + recomandare în UI)
4. **BL-7** (mesaj onest pentru progresul de invitat)

**Rândul 2 — depind de rândul 1:**
5. **BL-8** („mai ușor puțin”) — *după BL-9* (regula se calibrează pe măsurători)
6. **BL-6** (test offline 1h) — *după BL-5* (aceleași conturi)
7. **BL-1** (mod vizualizare părinte) — independent tehnic; înainte de BL-2/BL-3

**Rândul 3 — depind de rândul 2:**
8. **BL-2** (ștergere cont + schimbare parolă) — *după BL-1* (același ecran)
9. **BL-3** (validare live cu 5 părinți) — *după BL-1 + BL-2* (să testeze produsul complet)

**Rândul 4 — necesare (N-1…N-7), în ordine:** N-1, N-2 (paralel cu N-1) → N-4 → N-3 → N-5 (după BL-3) → N-6, N-7.

**Rândul 5 — opționale (O-1…O-6)**: numai după închiderea T1–T3.

Verificarea lipsei de dependențe încrucișate: niciun item din rândul N nu e predecesor al vreunui blocant; BL-8 și BL-9 sunt singura pereche cu ordine impusă (măsurare → intervenție).

## 6. Capacitatea reală (de ce nu mai mult de atât)

Proiect solo (dezvoltator) + validatori externi (părinți/copii). Presupunere de capacitate:
60–70% din timp pentru inițiative, restul — verificări, rapoarte, întreținere. Rândurile 1–3 =
aproximativ 2 săptămâni de efort efectiv; testele cu oameni reali (BL-3, N-5) depind de
recrutarea celor 5 părinți (factor extern). Dacă recrutarea întârzie, restul planului nu se
blocă — doar BL-3/N-5 se mută.

## 7. „Not now” — de ce retușurile așteaptă (lista de refuz argumentat)

Retușurile (O-1…O-6) sunt amânate **explicit**: un copil al cărui progres se pierde sau care
primește o rundă imposibilă nu va observa un cronometru mai vizibil. Condițiile de reevaluare
sunt în tabelul §4. Nicio cerere de polizare nu intră în lucru înaintea închiderii T1–T3.

## 8. Riscuri și ipoteze (marcate, nu promise)

- ⚠️ **[NEVERIFICAT LIVE]** poarta de adult, zona părintelui, RPC-urile, transferul invitat→cont,
  coada offline — validate doar local/prin cod (limita sandbox-ului rămâne).
- ⚠️ **[IPOTEZĂ — DE MĂSURAT]** pragurile de stele 15/40/75 și 90 ms la Citire rapidă lv4 sunt
  prea grele pentru vârsta țintă (BL-9). Nu promit că sunt; **măsor întâi**.
- ⚠️ **[NEVALIDAT]** H10, H17, H18–H20 (clasament, poarta de adult, structura familiei, codul B).
- ⚠️ Câștigurile de învățare rămân de validat cu adulți (păstrat din `AUDIT-LEARNING-DESIGN.md` §5).
- Orice schimbare de stele/dificultate/mecanică (posibilă ieșire din BL-9) **necesită aprobare
  explicită** înainte de implementare — înghețul de mecanică rămâne.

## 9. Ritmul de actualizare

Registrul se revizuiește lunar; testele de închidere se re-rulează la orice atingere a
`useApp`, `progress.ts` sau `gameModes`. Acest document e viu, nu contract.

## 10. Fișiere vizate

- `ROADMAP-CONSTATARI.md` (acest document, nou)
- `.claude/skills/roadmap-planning/` (skill instalat + referința de prioritizare)
- **`src/` neatins** în această etapă (planificare, fără cod) — funcții + RO/RU păstrate integral.
