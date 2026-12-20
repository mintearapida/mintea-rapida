# ROADMAP-PRODUS — analiza actuală, priorități P0/P1/P2, validare

**Etapa:** Product Strategy — Child & Parent Experience · **Ramura:** `arena/f714f306-mintea-rapida` · **Bază:** `STRATEGIE-PRODUS.md` (`c542239`)
**Scop document:** analiza tuturor ecranelor existente (§1), strategia de dezvoltare P0/P1/P2 (§2), ipotezele și cercetarea (§3), **ordinea optimă de implementare** (§4).
**Limitele etapei (respectate în tot documentul):** ❌ grupuri/clase/profesori-administratori (direcție **exclusă** — vezi §3, ipoteze retrase); fără modificări de cod/DB acum; **RO/RU integral**; fără date simulate; fără publicare/PR.

---

## 1. Analiza produsului actual (toate ecranele și funcționalitățile)

> Coloanele cerute: rol · problemă rezolvată · ușurință în utilizare · de îmbunătățit · reutilizabil · redundanțe. **Regula: nu eliminăm funcționalități doar pentru simplificare.**

| Ecran / funcționalitate | Rol | Problemă rezolvată | Ușurință | De îmbunătățit | Reutilizabil pentru | Redundanțe / observații |
|---|---|---|---|---|---|---|
| **HomeView** (start, Provocarea zilei, jocuri gratuite) | Punctul de intrare; primul contact | „Ce joc acum?" | ✅ bună (audit UX: 2 acțiuni până la joc) | micro-copy pentru prima vizită; badge Gratuit/Cu cont | sursa de „activități noi" | statusul cardurilor (stele/record) e deja unificat cu `GameCard` — fără redundanță |
| **GamesHubView** (catalog ~30 jocuri) | Descoperire completă | „Ce mai pot juca?" | ✅ | badge-uri de grup vizuale | bază pentru sugestii | — |
| **GroupView** (grupe tematice de jocuri) | Organizare pe tipuri de inteligență/abordare | „Vreau ceva de memorie/litere" | ✅ | — | filtre pentru raportul părintelui | *Atenție: „grupă" = categorie de jocuri, NU grup de utilizatori — se păstrează* |
| **PickView** (alegerea nivelului) | Dificultate | „La ce nivel să joc?" | ✅ | „Înceape aici" la prima vizită; card „Cum se joacă" | — | — |
| **GameView / SinglePlayerGame + gameModes** | Runda propriu-zisă | antrenamentul efectiv | ✅ (protejat la pierderea rundei) | buton „?" reguli; cronometru mai vizibil la 390px | toate jocurile | mecanicile **nu se modifică** |
| **ResultView** (scor, record, acțiuni) | Feedback + continuare | „Ce am făcut și ce urmează?" | ✅ (după UX) | linie „🌟 Record nou" mai vizibilă | raportul părintelui (datele de aici) | — |
| **ProgView / ProgressView** (progres, recorduri, rezultate, insigne, setări) | Progres personal | „Ce am realizat?" | ✅ (după UX: Recordurile mele + Ultimele rezultate) | mini-grafic; badge „Nou"; intrare „Zona părintelui" | **bază pentru raportul de părinte** | secțiunea de setări e locală („se salvează pe dispozitiv") — intenționat |
| **TestsHubView + ReadTestView** (test viteză citire) | Evaluare distractivă a citirii | „Cât de rapid citesc?" | ✅ | — | cardul „Viteza medie de citire" din Progres (deja) | readtest cere cont — regulă comercială păstrată |
| **CoursesHubView** (cursuri — „Revenim curând") | Conținut educațional viitor | — | ✅ (stare goală clară) | — | — | **nu se promite** în experiențe până e gata |
| **ChallengeView** (Provocarea zilei) | Activitate zilnică comună | „Ce să joc azi?" | ✅ | — | motivarea frecvenței (părinte) | — |
| **LbView / LeaderboardView** (clasament săptămânal + per joc) | Motivare socială | „Unde mă situez?" | ✅ (pseudonime — protecția minorilor) | — | compararea cu sine (nu doar cu alții) | **se păstrează anonimizarea**; nu se adaugă profiluri publice |
| **ChessView / DuelGame / BoardGames** (șah, dame, duel — PvP) | Jocuri sociale pentru conturi | competiție prietenoasă | ✅ | — | — | cer cont; `viewPolicy` corect |
| **LoginView** (autentificare) | Accesul la cont | „Intru în contul meu" | ✅ (eroare de rețea vs. credențiale — distinctă) | linie explicativă pentru copil; mesaj blând la joc blocat | poarta către „Zona părintelui" | fără self-registration (decizie legală — păstrată) |
| **LegalPages** (termeni, confidențialitate, raportare) | Conformitate (Legea 133/2011 MD) | „Ce faceți cu datele?" | ✅ | link „Șterge contul" mai vizibil în zona părintelui | notițele de confidențialitate din raport | — |
| **Progres local** (`progress.ts`, localStorage: recorduri, recents, insigne, misiuni, preferințe) | Motorul progresului | salvare instantă, offline | ✅ | transfer invitat→cont | raportul părintelui offline | progresul „bogat" e **doar local** azi — sincronizarea e P0 |
| **Sincronizare server** (`submit_score` → `scores`/`weekly_best`/`all_time_best`) | Recorduri pe cont | „recordurile nu se pierd" | ✅ | apelul `mr_record_round` (existent, nefolosit) | **tot raportul părintelui** | API-ul bogat (`mr_get_progress`, `mr_record_round`, `mr_set_prefs`…) există în DB și **nu e apelat din aplicație** |
| **Sunet/temă/limbă** (`sound.ts`, ThemeToggle, LangToggle) | Personalizare | „îmi place așa" | ✅ | — | — | setări pe dispozitiv — intenționat |
| **Upload server de conținut** (cursuri) | Administrare conținut | — | — | — | — | în afara interfeței copil/părinte; neschimbat |

**Redundanțe identificate (și decizia):** (1) statutul „jucat/record" a fost duplicat Home↔GameCard — **deja unificat** (`gameSummary`); (2) mesajele de blocare a jocurilor premium diferă între `GroupView` și `LoginView` — de **unificat** (o singură voce, nu o funcționalitate de șters); (3) `scores_backup_old` (tabel DB) e arhivă istorică — se păstrează, nu se atinge. Nicio funcționalitate nu se elimină.

---

## 2. Strategia de dezvoltare: P0 / P1 / P2

> Câmpuri per funcționalitate: beneficiu · problemă rezolvată · ecrane · modificări tehnice · complexitate · dependențe · criteriu de succes măsurabil. **Prioritatea maximă au cele ce folosesc infrastructura existentă.**

### P0 — esențiale pentru copil și părinte

| ID | Funcționalitate | Beneficiu | Problemă rezolvată | Ecrane | Modificări tehnice | Complex. | Dependențe | Criteriu de succes măsurabil |
|---|---|---|---|---|---|---|---|---|
| **P0-1** | **Sincronizarea progresului bogat pe cont** (`mr_record_round` la final de rundă + `mr_get_progress` la citire) | progresul complet al copilului e salvat și disponibil oriunde | azi istoricul/detaliile rundelor stau **doar în localStorage** (se pierd la schimbarea dispozitivului) | `GameView` (scriere), `ProgView` (citire) | +1 apel RPC în `handleGameEnd` (datele `correct/mistakes/combo` există în `RoundMeta`); citire în `loadUserProfile`; fără schimbări de schemă | S | — | după 50 runde pe cont, `mr_get_progress` returnează istoricul complet; 0 pierderi la testul „dispozitiv nou" |
| **P0-2** | **Transfer progres invitat → cont** (la prima autentificare) | copilul nu-și pierde recordurile dinaintea contului | „mi-ai pierdut recordurile!" la trecerea pe cont | `LoginView` → `useApp` (migrare la `loadUserProfile`) | fuziune: maxim pe recorduri (`best` local vs. `my_scores`), `recent` cu dată, badge-uri unite; idempotent; **fără** scrieri distructive | M | P0-1 | test: cont nou pe dispozitiv cu ≥ 10 recorduri locale → toate vizibile în cont după login; valorile maxime păstrate |
| **P0-3** | **„Cum se joacă" — reguli per joc** (modal + buton „?") | copilul înțelege jocul fără adult | nu există niciun ecran de reguli (doar descrieri scurte) | `PickView`, `GameView` | câmp `rules` în `GameDef` (date în `constants.ts`, RO/RU); modal reutilizabil; flag „văzut" în localStorage | S | — | ≥ 4/5 copii explică regula unui joc nou după prima deschidere (test observațional) |
| **P0-4** | **„Zona Părintelui"** (poartă de adult + intrare în Progres) | părintele are un spațiu al lui, fără cont nou | părintele navighează prin interfața copilului | `ProgView` → ecran nou `ParentReportView` | `ViewName` + `'parent'`; poartă (întrebare adult / PIN local); fără DB | S | — | 5/5 părinți deschid zona din ≤ 2 apăsări; 100 % testat read-only |
| **P0-5** | **Raportul copilului** (istoric, jocuri, frecvență, rezultate, recorduri, puncte tari, de exersat) | „ce a făcut copilul meu?" răspuns în < 1 min | informația e împrăștiată și pentru copil, nu pentru adult | `ParentReportView` (nou) | consumă `mr_get_progress` (+ date locale pentru invitat); derivate: tari/de exersat (stele, acuratețe); estimare timp **marcată „(estimat)"** | M | P0-1, P0-4 | ≤ 60 s la „ce a jucat ieri și ce record are?" (test cu 5 părinți); 5/5 înțeleg că timpul e estimat |
| **P0-6** | **Etichete Gratuit / Cu cont** pe carduri + mesaj blând la blocare | copilul știe dinainte ce poate juca | surpriza „de ce nu merge?" | `GamesHubView`, `HomeView`, `GroupView`, `LoginView` | badge-uri + unificarea mesajelor de blocare; șiruri RO/RU | S | — | 0 accese „blocate-surpriză" în testul cu 5 copii (observație) |

### P1 — îmbunătățiri importante

| ID | Funcționalitate | Beneficiu | Problemă | Ecrane | Modificări tehnice | Complex. | Dependențe | Criteriu de succes |
|---|---|---|---|---|---|---|---|---|
| **P1-1** | **Evoluție în timp** (grafic simplu per joc, 14–60 zile) | părintele vede direcția, nu doar momentul | fără istoric vizual | `ParentReportView` | din `daily`/`activeDays` (P0-1); fără DB | S | P0-5 | ≥ 4/5 părinți citesc corect graficul fără explicații |
| **P1-2** | **Comparații** (săptămâna asta vs. trecută; ultimul scor vs. record) | feedback progres | „evoluează sau nu?" | `ParentReportView` | derivat client | S | P0-5 | părinții răspund corect la „a evoluat săptămâna asta?" |
| **P1-3** | **Timp real de activitate** (evenimente sesiune) | măsurare corectă a timpului | estimarea e doar estimare | `useApp` (evenimente) | `session_start/end` local + sincronizare (opțional: coloană — **necesită aprobare DB**) | M | P0-1, aprobare | abatere < 15 % față de cronometrul manual în test |
| **P1-4** | **„Cod de vizualizare pentru părinte"** (read-only, revocabil) | părintele vede raportul fără parola copilului | partajarea parolei = risc de confuzie | `ParentReportView`, pagină nouă de acces cu cod | token (hash, expirare 30 zile, revocare) — **necesită aprobare DB** | M | P0-5, aprobare | 5/5 părinți accesează cu codul; revocarea funcționează instant |
| **P1-5** | **Sugestii „Încearcă și asta"** + badge „Nou" | descoperirea de activități noi, ghidată | copiii repetă același joc | `HomeView`, `ProgView` | derivat din `gamesPlayed`/stele | S | P0-1 | ≥ 30 % din sugestii duc la o rundă nouă (evenimente) |
| **P1-6** | **Protecție la închiderea filei în rundă** | nu se pierde runda | închidere accidentală | `SinglePlayerGame` | `beforeunload` + dialog | S | — | 0 runde pierdute accidental în test |
| **P1-7** | **Mini-grafic copil** (stele pe zile) + insigne cu dată | progres vizibil pentru copil | „nu văd că avansez" | `ProgView` | date din P0-1 | S | P0-1 | copiii descriu ce arată graficul (test) |
| **P1-8** | **Setări parentale**: schimbare parolă copil, „Șterge contul", notă GDPR | control pentru adult | procese greoaie prin WhatsApp | `ParentReportView` | folosește `supabase.auth` admin/user APIs + fluxurile existente; confirmări | M | P0-4 | schimbarea parolei reușește din 3 pași; ștergerea cere confirmare dublă |
| **P1-9** | **„Zona părintelui" din LoginView** (fără cont) | părintele nou-venit vede ce oferă | „de ce să cer cont?" | `LoginView` | link „Sunt părinte — ce oferă platforma?" → sumar + WhatsApp | S | — | părinții descriu corect oferta după 30 s (test) |

### P2 — pentru viitor (doar cu confirmare din cercetare)

| ID | Funcționalitate | Beneficiu | Problemă | Ecrane | Modificări tehnice | Complex. | Dependențe | Criteriu de succes |
|---|---|---|---|---|---|---|---|---|
| **P2-1** | **Cont de părinte separat** cu legătură 1-N (familii, mai mulți copii) | familii complexe | un cont per copil nu acoperă frații | auth nou, `parent_links`, RLS | sistem complet de permisiuni/invitații | **L** | H18/H19 confirmate | utilizat de ≥ 50 % din familiile cu ≥ 2 copii (dacă există) |
| **P2-2** | **Notificări/sumar săptămânal pentru părinte** (email/opțional) | reamintire blândă | părintele uită să verifice | — | proces programat (cron) | M | P0-5, acord GDPR | ≥ 40 % deschideri; dezactivare ușoară |
| **P2-3** | **Export PDF al raportului** | partajare cu bunicii/profesorul (punctual) | — | `ParentReportView` | generare client | S | P0-5 | folosit de ≥ 20 % dintre părinții activi |
| **P2-4** | **Recomandări adaptive de nivel** („mai ușor puțin") | anti-frustrare | nivel prea greu ales din mândrie | `PickView` | reguli simple din acuratețe | M | P0-1 | scade abandonul la niveluri grele (măsurat) |
| **P2-5** | **Mod offline complet** (coadă de sincronizare) | copii fără internet constant | pierderea rundelor offline | `useApp` | coadă locală + reconciliere | L | P0-1 | 0 runde pierdute la 1h offline → reconectare |

---

## 3. Ipoteze și validare

### 3.1 Reiau cele 10 ipoteze din `STRATEGIE-PRODUS.md` (cu statut actualizat)

| ID | Ipoteză (original) | Statut în această etapă |
|---|---|---|
| **H1** | Copilul de 8–11 ani termină prima rundă fără ajutor | ⚠️ **activă** — validabilă cu copii (cu părinte de față) |
| **H2** | Termenii scor/record/progres sunt înțeleși de copii | ⚠️ **activă** |
| **H3** | Ritmul (30 s/rundă, 5 întrebări) e potrivit vârstei | ⚠️ **activă** |
| **H4** | Părinții înțeleg termenii din interfață | ⚠️ **activă** |
| **H5** | Nivelul de detaliu al progresului e suficient părinților | ⚠️ **activă** — direct relevantă pentru P0-5 |
| **H6** | Contul unic „al copilului" administrat de adult e acceptabil | ⚠️ **activă** — direct relevantă pentru `RELATIA-COPIL-PARINTE.md` §3 |
| **H7** | *Profesorii acceptă modelul WhatsApp de conturi pentru grupuri* | ⛔ **RETRASĂ — direcția de grupuri/clase este EXCLUSĂ** în această etapă; nu se propune nicio funcționalitate de grup |
| **H8** | *Clasamentul global e suficient pentru grupuri* | ⛔ **RETRASĂ — idem (context de grup exclus)** |
| **H9** | *„Provocarea zilei" e potrivită ca temă comună de grup* | ⛔ **RETRASĂ — idem**; provocarea rămâne activitate individuală (H9' nouă: „Provocarea zilei" motivează revenirea zilnică — ⚠️ activă pentru copil) |
| **H10** | Vizibilitatea numelor în clasament e acceptabilă pentru părinți | ⚠️ **activă** (contextul e acum copil–părinte, nu grup) |

### 3.2 Ipoteze noi (din această etapă) — toate ⚠️ [NEVALIDATE]

H11 (modalul de reguli e suficient pentru autonomie) · H12 (badge-urile Gratuit/Cu cont se înțeleg vizual) · H13 (copiii preferă reluarea vs. explorarea — ghidează sugestiile) · H14 (părinții preferă raport în aplicație, nu PDF) · H15 (estimarea timpului e acceptată ca „estimat") · H16 (secțiunea „de exersat" motivează, nu stresează) · H17 (poarta de adult e suficientă) · H18 (părinții nu cer cont propriu separat) · H19 (familiile actuale = un copil pe platformă) · H20 (codul de vizualizare e preferat partajării parolei).

### 3.3 Întrebări pentru cercetarea REALĂ (fără rezultate inventate)

**Pentru părinți** (interviu 15–20 min, cu acord informat):
1. Cum aflați azi ce face copilul în aplicație? Ce vă lipsește?
2. Ce înseamnă pentru dumneavoastră „un scor mai mare"? (test de limbaj — H4/H16)
3. Ce ați vrea să vedeți în primul ecran de raport? (ordonați: istoric, frecvență, recorduri, evoluție, timp)
4. Timpul petrecut: cât de important e? V-ar deranja o valoare „estimată"? (H15)
5. Cum vă simțiți că parola copilului e la dumneavoastră? Ați vrea un mod doar-citire? (H6, H20)
6. Aveți mai mulți copii care ar folosi platforma? (H19)
7. Clasamentul anonim: e în regulă pentru copilul dumneavoastră? (H10)
8. Ce v-ar face să reveniți săptămânal în raport?

**Pentru copii** (8–11 ani, doar cu părintele de față și acordul lui):
1. Arată-mi cum ai începe un joc. (observație — H1)
2. Ce înseamnă „record"? Dar „stele"? (H2)
3. La jocul ăsta nou: ce crezi că ai de făcut? (după/înainte de modal — H11)
4. De ce crezi că jocul ăsta are lacăt? Ce ai face? (H12)
5. Ai juca din nou același joc sau ai încerca altul? De ce? (H13)
6. Ți s-a părut prea repede/prea greu? (H3)

## 4. Recomandarea privind ordinea optimă de implementare

**Rândul 1 — Fundația de date (fără ea, părintele vede gol):**
1. **P0-1** Sincronizarea `mr_record_round`/`mr_get_progress` (S; infrastructură existentă, zero DB) — **oricum merită făcută prima**: previne pierderea progresului și alimentează totul.
2. **P0-2** Transfer invitat→cont (M; stă pe P0-1; rezolvă „nu pierdem recorduri").

**Rândul 2 — Cea mai ieftină autonomie a copilului + prima valoare pentru părinte:**
3. **P0-3** Regulile „Cum se joacă" (S; independent — se poate face chiar în paralel cu rândul 1).
4. **P0-6** Etichetele Gratuit/Cu cont + mesajul blând (S; independent).
5. **P0-4** Zona Părintelui (poartă) (S) → imediat **P0-5** Raportul (M) — **cuplate în același sprint**, pentru că unul fără altul nu livrează valoare.

**Rândul 3 — validarea (în paralel cu rândul 2, nu blochează):** testele cu 5 părinți + 5 copii (H1–H6, H10–H13) — rezultatele decid P1/P2.

**Rândul 4 — P1 în ordinea dată de cercetare:** P1-1/P1-2 (ieftine, pe datele din P0-5) → P1-4 (codul de vizualizare — doar dacă H20 confirmă nevoia; **cere aprobare pentru DB**) → P1-3 (timpul real — doar dacă H15 confirmă; cere aprobare) → P1-5…P1-9.

**Rândul 5 — P2:** exclusiv pe confirmări; **P2-1 (contul de părinte) nu se începe** fără H18/H19 pozitive.

**De ce această ordine:** P0-1 și P0-3/P0-6 sunt mici și folosesc infrastructura existentă (maxim valoare, minim risc); P0-2/P0-5 au sens doar după P0-1; testele cu oameni reali rulează devreme și decid ce P1 merită banii; niciun pas nu atinge mecanica jocurilor, regulile comerciale sau baza de date (P1-3/P1-4 cer aprobare explicită înainte de orice schimbare de schemă).

---

## 5. Checklist de acceptare a etapei

- ✅ Experiența copilului definită integral (13 pași, `EXPERIENTA-COPIL.md`)
- ✅ Experiența părintelui definită integral (toate cele 10 cerințe analizate, `EXPERIENTA-PARINTE.md`)
- ✅ Relația copil–părinte proiectată (opțiuni A/B/C, permisiuni, riscuri, `RELATIA-COPIL-PARINTE.md`)
- ✅ Funcționalități existente vs. noi diferențiate (§1 + tabelele „implementat/dezvoltat")
- ✅ Cerințe tehnice clare (RPC-uri existente, fără schimbări de schemă în P0)
- ✅ Priorități P0/P1/P2 cu criterii de succes măsurabile (§2)
- ✅ **Zero propuneri de grupuri/clase/administrare profesori** (H7–H9 retrase explicit)
- ✅ Ordinea optimă de implementare prezentată (§4)
- ✅ RO/RU menținut; nimic publicat; nimic modificat în cod/DB
