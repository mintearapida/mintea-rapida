# AUDIT P09 — Prioritizarea intervențiilor: constatări grupate blocante / necesare / opționale

**Campanie:** 100 promturi · **PROMPT:** P09 (pas 1 — AUDIT, fără reparat) · **Data:** 2026-12-21
**Branch:** `arena/f714f306-mintea-rapida` · **Skill aplicat:** `roadmap-planning` (instalat la
`.claude/skills/roadmap-planning/`, sursă `rampstackco/claude-skills`) — teme → inițiative cu
responsabil/mărime/dependențe/test de închidere → secvență → capacitate → „Not now”.
**Prioritatea impusă (respectată ca ordine):** protecția minorilor → pierderea progresului →
rundele imposibile → abia apoi retușurile.

---

## 1. Starea verificată întâi (2026-12-21, `main` = `efe6305b`)

| Reper | Stare | Dovadă |
|---|---|---|
| Cod pe `main` | `efe6305b` (PR #51, „BL-9: praguri pe nivel + Citire rapidă 150 ms”) | `gh api commits/main` |
| Producție Vercel | `dpl_36N1YAY12UvQJdNouGUzmoR5DTxf` **READY + PROMOTED**, alias `mintea-rapida.vercel.app`, sha = `efe6305b` — **fără decalaj Vercel ↔ main** | Vercel `get_deployment` + pagina live răspunde cu buildul curent |
| Suite de validare (ultima rulare completă, 2026-12-21) | typecheck 0 · eslint 0 · vitest **286/286 (42 fișiere)** · build 0 erori · smoke exit 0 · sondă consolă 0 mesaje | rapoartele PR #50 / PR #51 |
| Contract client ↔ server stele | `progress.ts` ↔ `mr_calc_stars` sincron (regenerat `scripts/sync-catalog.ts`), paritate verificată direct în DB | PR #51 + verificări SQL (calc 50/lv3=3★, calc 50/lv0=2★) |
| Zona părintelui | mod vizualizare doar-citire + parolă + ștergere cu confirmare dublă + note BL-1/BL-4 | PR #50 (teste `parentReport`, `parentCodeView`) |
| Anti-frustrare | sugestia „mai ușor puțin” (5 greșeli consecutive, lv≥1) | PR #50 (`easierHint.ts`, 4 teste) |
| Praguri stele / Citire rapidă | per nivel 15/40/75→10/28/50 (max) · FastRead max 90→150 ms | PR #51 (7 teste noi `starThresholds`) |

**Ce am găsit (istoric complet):** auditul inițial (`ROADMAP-CONSTATARI.md`, PR #49) a produs 10
constatări-blocant (BL-1..BL-10) + 7 necesare (N-1..N-7) + 6 opționale (O-1..O-6). Între timp
**8 din 10 blocante au fost remediate și validate** (PR #50 — BL-1/2/4/5(date)/6(logică)/7/8/10;
PR #51 — BL-9 implementare). Ce rămâne deschis = exclusiv verificări care cer **oameni reali sau
conturi live** (sandbox-ul nu poate ajunge la supabase.co/producție din browser).

## 2. BLOCANTE deschise (ce NU e bine + ce AR TREBUI) — în ordinea impusă

### 2.1 Protecția minorilor

**P09-B1 — Validarea umană a zonei părintelui și a porții de adult** (fost BL-3, ipoteze H17–H20)
- *Ce nu e bine:* poarta de adult, modul vizualizare, „Șterge contul” și schimbarea parolei sunt
  implementate și testate automat, dar **niciodată văzute de un părinte real**; H17 (poarta e
  suficientă), H18 (fără cont părinte e acceptabil — decis de produs, de confirmat), H19 (un
  copil/familie), H20 (codul de vizualizare preferat partajării parolei) rămân ⚠️ NEVALIDATE.
- *Ce ar trebui:* sesiune de test moderat cu 5 părinți + observație cu ≥4/5 copii.
- **Responsabil propus:** operator (recrutare) + dezvoltator (moderare) + 5 părinți-tester (extern).
- **Test de închidere:** 5/5 părinți deschid Zona Părintelui din ≤2 apăsări; 5/5 găsesc
  „Șterge contul” și „Schimbă parola” fără ajutor; ≥4/5 copii înțeleg că zona nu e a lor
  (RELATIA-COPIL-PARINTE §6); H17–H20 bifate/nebifate cu notă de interviu.
- **Dependențe:** niciuna (totul e instalat).

### 2.2 Pierderea progresului

**P09-B2 — Testul live „1h offline → reconectare → 0 pierderi”** (fost BL-6)
- *Ce nu e bine:* coada offline e acoperită de teste unitare (coadă+re-trimite, retry, izolare pe
  cont, limită) și deduplicarea re-trimiterilor a fost demonstrată pe DB reală, dar **testul de
  închidere end-to-end, cronometrat, pe cont real, nu a rulat niciodată**.
- *Ce ar trebui:* o oră de joc fără rețea pe un cont de test, reconectare, numărătoare de runde.
- **Responsabil propus:** dezvoltator + cont de test real.
- **Test de închidere:** 1h offline → reconectare → **0 runde pierdute** (testul P2-5 din
  `ROADMAP-PRODUS.md`, cronometrat).
- **Dependențe:** P09-B3 (aceleași conturi de test).

**P09-B3 — Rularea live a testelor de sincronizare/transfer pe conturi reale** (rest din BL-5)
- *Ce nu e bine:* la nivel de date testul a trecut (50 runde → `mr_get_progress` complet,
  „dispozitiv nou” = 0 pierderi, maxime păstrate, re-trimiteri deduplicate) și `progressMerge`
  are 7 teste unitare, dar **calea E2E în browser real cu login real** (transfer invitat→cont,
  de pe al doilea dispozitiv) e blocată în sandbox (rețeaua nu ajunge la supabase.co).
- *Ce ar trebui:* rularea testelor de închidere P0-1/P0-2 din `ROADMAP-PRODUS.md` pe 2 conturi.
- **Responsabil propus:** dezvoltator + 2 conturi de test Supabase.
- **Test de închidere:** „cont nou cu ≥10 recorduri locale → toate vizibile după login, valorile
  maxime păstrate” + „după 50 runde, 0 pierderi la testul «dispozitiv nou»” — rulate live.
- **Dependențe:** niciuna (conturile se creează).

### 2.3 Rundele imposibile

**P09-B4 — Re-validarea pragurilor de stele cu copii reali** (rest din BL-9)
- *Ce nu e bine:* pragurile au fost corectate pe nivel (max 10/28/50) și Citire rapidă max
  90→150 ms, pe baza măsurării din cod, dar **matricea stele×nivel cu copii reali nu a rulat**;
  rămâne riscul ca nivelul maxim să fie tot prea greu (sau, acum, prea ușor).
- *Ce ar trebui:* sesiune observațională cu ≥5 copii, nivel maxim, jocuri-fulger.
- **Responsabil propus:** dezvoltator (protocol) + test observațional cu ≥5 copii (extern).
- **Test de închidere:** ≥4/5 copii realizează ≥1 stea la nivelul maxim la orice joc din familia
  30 s; dacă nu → propunere de ajustare **numai cu aprobare explicită** (înghețul de mecanică
  rămâne: fără aprobare nu se schimbă nimic la scor/stele/viteză).
- **Dependențe:** P09-B1 (aceeași sesiune de testare poate include și copiii — eficiență).

## 3. NECESARE (Should) — după blocante

| ID | Ce nu e bine / ce ar trebui | Responsabil propus | Test de închidere | Dep. |
|---|---|---|---|---|
| N-1 | RPC-urile zonei de părinte (`mr_parent_settings`, `mr_set_parent_settings`, `mr_resolve_view_code`) nu au fost apelate live niciodată (testul BL-5 a acoperit `mr_record_round`/`mr_get_progress`) | dezvoltator + cont test | toate 3 răspund corect pe cont real; codul se generează/revocă | P09-B3 |
| N-2 | Rămășițe accesibilitate: parcurgere tastatură completă, zoom 200%, RO/RU, temă întunecată — nefăcute ca sweep unitar | dezvoltator | checklist complet cu capturi (2 teme × 2 limbi) | — |
| N-3 | Imaginile de pe landing = 55% din 945 KB la prima vizită (lab, Slow4G) | dezvoltator | prima vizită < 750 KB la același regim (`web-vitals-lab.mjs`), fără pierdere vizuală | — |
| N-4 | Micro-copy: linie pentru copil la login + mesaj blând la joc blocat | dezvoltator + validare RO/RU | ≥3 copii înțeleg ce să facă; test traduceri trece | — |
| N-5 | Câștigurile de învățare rămân ⚠️[IPOTEZĂ — VALIDARE CU ADULȚII] (`AUDIT-LEARNING-DESIGN.md`) | validare externă | studiu scurt cu adulți; ipoteză bifată/nebifată | P09-B1 |
| N-6 | Proces GDPR: verificare de date personale la orice ecran nou | operator + dezvoltator | checklist aplicat la fiecare ecran nou (registrul de verificări) | — |
| N-7 | Datele reale de performanță (field p75) lipsesc — decizia „fără trackere” rămâne de luat explicit | dezvoltator (decizie cu utilizatorul) | fie se aprobă un instrument, fie câmpul rămâne „indisponibil” documentat | — |

## 4. OPȚIONALE (Could / Won't-now) — RETUȘURILE, la final

| ID | Ce ar trebui | De ce la final | Condiția de reevaluare |
|---|---|---|---|
| O-1 | Cronometru mai vizibil la 390 px | confort, nu blocaj | plângeri repetate în testele cu copii |
| O-2 | Linie „🌟 Record nou” mai vizibilă | estetic | copiii ratează recordul în observație |
| O-3 | Mini-grafic copil, badge „Nou” complet (P1-1/P1-7) | motivare extra | după N-5 + cerere din interviuri |
| O-4 | Micro-copy prima vizită, badge-uri de grup | polizare | după N-4 |
| O-5 | Preferințele estetice din `AUDIT-UX.md` §5 | explicit „nu sunt blocaje” | niciodată înaintea blocantelor |
| O-6 | Sugestii „Încearcă și asta” îmbunătățite (P1-5) | creștere | după T1–T3 închise |
| O-7 | Decizia privind `art-candidates/cover-cursuri-propus.png` (copertă cursuri) | așteaptă acordul utilizatorului | răspunsul utilizatorului |

## 5. Secvența pe dependențe

1. **Rândul 1 (paralel):** P09-B1 (sesiune părinți+copii) · P09-B3 (conturi test + E2E live).
2. **Rândul 2:** P09-B2 (după conturile din B3) · P09-B4 (după sesiunea din B1 — aceeași logistică).
3. **Rândul 3:** N-1 (după B3) · N-2, N-3, N-4, N-6, N-7 (independente) · N-5 (după B1).
4. **Rândul 4:** O-1..O-7 — numai după închiderea temelor T1–T3 (protecție, progres, runde).

**Capacitate reală:** proiect solo (dezvoltator) + validatori externi. Rândurile 1–2 depind de
recrutarea a 5 părinți și a ≥5 copii — factorul extern critic; restul planului nu se blochează.

## 6. Confirmat vs. neverificat · fișiere · dovezi

**Confirmat (dovezi în repo/producție):** stările din §1; remediile BL-1/2/4/5/6(logică)/7/8/9/10
cu teste (PR #50, PR #51); testul de date BL-5 pe DB reală (50 runde, 0 pierderi la sesiune nouă,
dedup); paritatea client/DB pentru stele.

**Neverificat (marcat ⚠️, nu se promite):** tot ce înseamnă test uman (P09-B1, P09-B4, N-5) și
test live pe conturi reale (P09-B2, P09-B3, N-1) — sandbox-ul nu ajunge la supabase.co sau la
utilizatori reali; H17–H20; câmpul de performanță real (N-7).

**Fișiere vizate (în pasul AUDIT: doar acest document):** `AUDIT-P09-ROADMAP.md` (nou). Surse
consultate: `ROADMAP-CONSTATARI.md`, `RELATIA-COPIL-PARINTE.md`, `ROADMAP-PRODUS.md`,
`REGISTRU-QA-TRIAGE.md`, `AUDIT-LEARNING-DESIGN.md`, `AUDIT-WEB-ANALYTICS.md`, `RAPORT-GHID-V2.md`,
`src/lib/progress.ts`, `src/components/gameModes/quizModes.tsx`, `supabase/functions-core.sql`.
Pasul 2 (REPAIR) va atinge numai ce indică REVIEW-ul + ce rămâne necesar — **nimic reparat în
acest PR**; RO/RU și funcțiile existente sunt păstrate integral (nu s-a modificat niciun cod).
