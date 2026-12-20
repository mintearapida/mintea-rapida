# EXPERIENȚA COPILULUI — specificație de produs

**Etapa:** Product Strategy — Child & Parent Experience · **Ramura:** `arena/f714f306-mintea-rapida` · **Bază:** `STRATEGIE-PRODUS.md` (`c542239`)
**Scop:** experiența completă a copilului care utilizează platforma **independent** (fără ajutor permanent de la adult).
**Limitele etapei:** fără grupuri/clase/profesori-administratori (direcție exclusă); fără modificări de cod sau de bază de date în această etapă; **RO/RU păstrate integral** în orice specificație.
**Onestitate:** tot ce e marcat **⚠️ [IPOTEZĂ]** nu a fost validat cu copii reali. Dovedirea se face prin cercetare cu părinte de față (vezi `ROADMAP-PRODUS.md` §6).

---

## 1. Principii de design (păstrate din produsul existent)

| Principiu | Sursă în cod | Regulă pentru orice dezvoltare |
|---|---|---|
| Prietenos, colorat, „de jucărie" | `dashboard.css` (`toy-btn`, `toy-start`, carduri rotunjite, palete pastel) | Fără interfețe „de birou"; butoane mari, forme moi, mascote (`Mascot.tsx`, emoji-uri de stare) |
| Educativ, fără presiune | mesaje „Bravo, campionule!", stele, fără penalizări dure | Scorurile = antrenament, NU inteligență |
| Modern, accesibil | WCAG: „Sari la conținut", focus vizibil, `min-h-[42px]`, `prefers-reduced-motion` | Menținut în toate ecranele noi |
| Funcționează fără cont | `viewPolicy.ts`: jocurile gratuite (`calc`, `flash`, `read`, `pairs`) sunt complet publice | Copilul se poate juca imediat; contul adaugă, nu blochează |
| RO/RU complet | `i18n.tsx` (`tr`), `translations.ts`, `contentRu.ts` | Fiecare șir nou = cheie `tr()` + traducere RU |

---

## 2. Călătoria copilului — cei 13 pași: stare curentă → specificație

> **Convenție:** ✅ = implementat și funcțional · 🔧 = necesită îmbunătățire · 🆕 = de dezvoltat (nu există).

### 2.1 Prima vizită — 🔧
**Stare:** `HomeView` deschide direct cu brandul, „Provocarea zilei" și lista „Jocuri gratuite". Nu există nicio orientare explicită pentru un copil care ajunge prima dată (audit UX: fluxul principal e totuși descoperibil — 2 acțiuni până la joc).
**Specificație:**
- **Hero clarificat** (micro-copy RO/RU): sub brand, o linie de valoare pentru copil — „Joacă, învață și bate-ți recordurile! 🚀" (șir nou `tr()`).
- **Un singur CTA dominant** pe prima vizită: „Încearcă un joc gratuit" (sare la `#free-games`) — există deja linkul „Alege un joc gratuit"; devine buton principal când nu există date (`gamesPlayed` gol).
- **Indiciu vizual de pornire** pe primul card gratuit (inel/puls discreta „Start aici"), eliminat după prima rundă completată (`gamesPlayed.length > 0`).
- Fără tur ghidat forțat (⚠️ [IPOTEZĂ] copiii sar peste tururi; un indicator contextual e mai puțin intruziv).
**Succes măsurabil:** la test cu 5 copii, ≥ 4 pornesc prima rundă în ≤ 20 s fără întrebări (parcursul automat actual: ~4 s până la joc — `audit-ui/ux-after/jurnal.txt`).

### 2.2 Înregistrarea și autentificarea — ✅ (flux intenționat) + 🔧 (claritate)
**Stare:** NU există înregistrare self-service. `LoginView` = doar „Nume utilizator + Parola" (username → email sintetic `MAIL_DOMAIN`, `signInWithPassword`). Conturile se creează la cererea adultului, pe WhatsApp (`WA_ACCESS_URL`) — conform Legii 133/2011 (conturi sub 14 ani la cererea părintelui). Oaspetele joacă gratuit fără cont.
**Specificație:**
- **Păstrat:** fără formular de self-registration pentru copii (decizie legală de produs, nu o lipsă).
- **Îmbunătățire:** pe `LoginView`, o linie simplă pentru copil: „Contul tău a fost făcut de mami/tati/profesor — scrie numele și parola pe care le-ai primit." (șir nou RO/RU).
- **Blocare blândă:** când copilul apasă un joc premium fără cont (`viewPolicy` returnează fals → `LoginView`), mesajul explică **de ce** și **ce să facă**: „Acest joc e pentru conturi. Joacă unul din jocurile gratuite sau cere contul de la un adult." (existent în esență la `GroupView`; de unificat tonul).
- **Vizitator → cont:** transferul progresului local la crearea contului este **nerealizat** azi (datele `mr_prog_guest`/`mr_guest` rămân pe dispozitiv) → vezi §2.10 și `RELATIA-COPIL-PARINTE.md`. 🆕 P0.

### 2.3 Descoperirea jocurilor — ✅ + 🔧
**Stare:** `HomeView` (4 gratuite + „Toate jocurile"), `GamesHubView` (catalog complet, ~30 jocuri), `GroupView` (grupe tematice: „Jocuri cu cifre/litere/memorie/online" cu descrieri). Status pe carduri („⭐ stele · Record" / „✓ Jucat" / „Joacă din nou") — implementat în etapa UX.
**Specificație:**
- Păstrat integral (funcționează, verificat în parcurgeri).
- **Îmbunătățire mică:** pe card, pe lângă stele/record, un badge de grup colorat (iconița grupei) pentru recunoaștere vizuală rapidă la 390px.
- **Căutare/filtru NU** pentru copii mici (prea abstract) — rămâne pentru P2 doar dacă se cere.

### 2.4 Diferențierea gratuit / premium — ✅ + 🔧
**Stare:** `FREE_IDS = ['calc','flash','read','pairs']`; restul cer cont (`isFreeGame` în `viewPolicy`). Accesul e aplicat corect și la clic, și la URL (testat: `viewPolicy.test.ts`).
**Specificație:**
- **Etichetă vizuală explicită:** pe cardurile premium — badge „🔒 Cu cont" (RO) / «🔒 С аккаунтом» (RU); pe cele gratuite — badge „✨ Gratuit". Azi diferențierea se deduce din lock-ul de la acces; copilul trebuie să **vadă** înainte să apese.
- **La blocare:** fereastră-poveste blândă (vezi 2.2) + buton „Jocuri gratuite" care duce înapoi la listă (evită fundătura).
- Regula comercială `FREE_IDS` **nu se schimbă** (constrângere de produs).

### 2.5 Alegerea jocului — ✅
**Stare:** carduri mari, iconiță/emoji, nume, subtitlu; clic → `PickView`. Statusul de activitate pe card ajută alegerea.
**Specificație:** nicio schimbare structurală. Adăugare: descrierea de grup e deja vizibilă în hub; păstrată.

### 2.6 Selectarea nivelului de dificultate — ✅ + 🔧
**Stare:** `PickView` cu butoane de nivel (Ușor/Mediu/Greu/Avansat), recordul per nivel vizibil.
**Specificație:**
- **Recomandare pentru prima oară:** evidențiere discretă a nivelului sugerat („Începe aici") = cel mai jucat nivel sau Ușor dacă `gamesPlayed` nu conține jocul (derivat din date, fără date inventate).
- ⚠️ [IPOTEZĂ] copiii aleg adesea „Greu" din prima și se frustrează — de validat; recomandarea rămâne non-blocantă (copilul alege orice).

### 2.7 Înțelegerea regulilor — 🆕 (cea mai mare lipsă pentru autonomie)
**Stare:** NU există ecran/strat de reguli. Fiecare joc are `desc` scurt (card/grup); restul se învață jucând (prima întrebare servește drept model).
**Specificație (P0):**
- **Card „Cum se joacă"** pe `PickView` și buton „?" în `GameView` (header): deschide un **modal de reguli per joc** (există datele în `constants.ts`: `GameDef.desc` + textul de reguli per joc de adăugat în `GameDef` ca `rules: { ro: string; ru: string }` — un câmp nou în date, nu în schemă DB).
- Conținut: 2–4 propoziții + o mini-demonstrație statică (ilustrație/fie „exemplu de întrebare"). Traduse RO/RU.
- **Prima pornire a unui joc nou:** modalul se afișează o dată per joc (`localStorage` flag per `gameId`), apoi doar butonul „?".
- Nivel de citire: propoziții scurte, verbe la imperativ („Alege răspunsul corect", „Ai 30 de secunde").
**Succes măsurabil:** la test cu 5 copii pe un joc nou, ≥ 4 explică regula cu vorbele lor după prima deschidere a modalului.

### 2.8 Începerea și desfășurarea jocului — ✅
**Stare:** `SinglePlayerGame` — rundă cronometrată, feedback imediat, sunet (`sound.ts`), pauză (Esc + buton) cu „Continuă / Reîncepe / Renunță la rundă" (protecție la pierderea rundei — etapa UX), progres vizibil al întrebărilor.
**Specificație:** păstrat integral (mecanica jocurilor nu se modifică fără justificare). Adăugare opțională P1: contor vizibil de timp rămas mai mare la 390px (⚠️ [IPOTEZĂ] copiii nu observă cronometrul).

### 2.9 Rezultatul final — ✅ (după etapa UX)
**Stare:** `ResultView` — scor, recordul personal la nivel („Recordul tău la acest nivel"), stele, „🔄 Joacă din nou", „🏆 Vezi progresul", next-level dacă ≥ 2 stele, „Alt nivel"/„Acasă".
**Specificație:** păstrat. Mică adăugare: când e **record nou**, o linie de sărbătoare consecventă („🌟 Record nou!") înaintea butoanelor (acum e în mesaje); îmbunătățire cosmetică P1.

### 2.10 Salvarea recordurilor — ✅ (local/cont) + 🆕 (transfer invitat→cont)
**Stare:** fără cont — `mr_guest.best` + `mr_prog_guest` (localStorage, `progress.ts`); cu cont — `submit_score` RPC → `scores`/`weekly_best`/`all_time_best` + progres local per user (`mr_prog_<userId>`). **Rundele încheiate se salvează automat** (fără pas manual).
**Specificație (P0, vezi `RELATIA-COPIL-PARINTE.md`):** la prima autentificare pe un dispozitiv cu date de invitat, **migrarea progresului local în cont** (maxim pe recorduri, fără a suprascrie recordurile mai mari existente pe server; `recent` concatenat, dată păstrată). Fără aceasta, copilul își „pierde" recordurile dinaintea contului — contrar regulii „nu se pierd recorduri".
**Succes măsurabil:** test de migrare: cont nou pe un dispozitiv cu 10 recorduri locale → după login, toate 10 vizibile în cont, valorile maxime păstrate.

### 2.11 Urmărirea progresului personal — ✅ (după etapa UX)
**Stare:** `ProgView` — „📈 Progresul tău" (serie, runde, recorduri, serie maximă, viteza de citire), „Misiunile zilei", „🏆 Rezultatele tale" („Recordurile mele" + „Ultimele rezultate" cu dată + reluare), album de insigne, setări.
**Specificație:** păstrat integral. Îmbunătățiri P1: mini-grafic de stele pe ultimele zile (datele `activeDays`/`daily` există în `mr_get_progress` după sincronizare — vezi `EXPERIENTA-PARINTE.md` §4 tehnic); insigne cu dată de deblocare.

### 2.12 Reluarea jocurilor — ✅
**Stare:** „Joacă din nou" pe `ResultView`; „Joacă" pe rândurile de record/„Ultimele rezultate" din `ProgView`; „Joacă din nou" pe cardurile jocurilor jucate din `HomeView`.
**Specificație:** păstrat (fluxurile sunt măsurate: reluare din Progres în 2 acțiuni).

### 2.13 Descoperirea de activități noi — ✅ + 🔧
**Stare:** „Provocarea zilei" (`ChallengeView`), „Misiunile zilei" (cu buton „Joacă"), insigne, jocuri neverificate (status „Joacă" vs „Joacă din nou"), `CoursesHubView` („Revenim curând").
**Specificație:**
- **P1 — „Încearcă și asta"** pe `ProgView`/`HomeView`: 2–3 sugestii derivate din date (un joc neverificat + un joc cu cele mai puține stele) — fără personalizare grea, fără date inventate.
- **P1:** badge „Nou" pe jocurile niciodată jucate (`gamesPlayed` nu le conține).
- Cursurile rămân în afara promisiunilor (contextul nu e gata).

---

## 3. Autonomia copilului — checklist de acceptare UX

Copilul (8–11 ani) trebuie să poată, **fără adult**:
1. ✅ ajunge la un joc gratuit din prima vizită (verificat automat);
2. 🆕 înțelege regula jocului înainte de prima rundă (spec 2.7);
3. ✅ finalizează o rundă și își vede scorul/recordul;
4. ✅ reia jocul sau alege altul fără să se piardă;
5. ✅ își găsește progresul („Progres" e în bara de sus, cu etichetă);
6. 🔧 înțelege de ce un joc e blocat și ce să facă (spec 2.4);
7. 🔧 nu pierde runda din greșeală (rezolvat pentru ieșirea din joc; rămas: închiderea accidentală a filei — mitigare P1 „Ești sigur?" la închidere în timpul rundei, `beforeunload`).
**⚠️ [IPOTEZĂ]** (H1, H3): autonomia reală și ritmul potrivit se confirmă doar observând copii.

---

## 4. Ce e implementat vs. ce e de dezvoltat (copil)

| Capabilitate | Stare | Notă |
|---|---|---|
| Joacă fără cont (4 jocuri gratuite) | ✅ implementat | `viewPolicy.ts`, `FREE_IDS` |
| Diferențiere vizuală gratuit/premium **înainte** de clic | 🆕 | badge-uri pe carduri (spec 2.4) |
| Reguli per joc + buton „?" | 🆕 | P0 (spec 2.7) |
| Rundă protejată (pauză, „Renunță la rundă") | ✅ implementat | etapa UX |
| Rezultat cu record + acțiuni clare | ✅ implementat | etapa UX |
| Progres, recorduri, rezultate cu dată | ✅ implementat | etapa UX |
| Reluare din 2 acțiuni | ✅ implementat | măsurat |
| Transfer progres invitat → cont | 🆕 | P0 (spec 2.10) |
| Sugestii „Încearcă și asta" | 🆕 | P1 |
| Protecție la închiderea filei în rundă | 🆕 | P1 |
| RO/RU complet | ✅ obligatoriu | și pentru toate șirurile noi |

## 5. Criterii de succes măsurabile (copil)

| Zonă | Criteriu | Cum se măsoară |
|---|---|---|
| Prima vizită | ≥ 4/5 copii pornesc prima rundă în ≤ 20 s, fără ajutor | test observațional (cu acordul părintelui) |
| Reguli | ≥ 4/5 copii explică regula unui joc nou după modal | test observațional |
| Finalizare | ≥ 60 % din sesiuni cu ≥ 2 runde consecutive | `user_recent_plays` (după sincronizare) / date locale |
| Rezultat | ≥ 80 % dintre runde duc la o acțiune continuă (rejoacă/alt joc/progres) în ≤ 30 s | evenimente de ecran (P1) |
| Autonomie | 0 situații în care copilul rămâne blocat > 60 s într-un test de 5 copii | observație |

## 6. Ipoteze (copil) — toate ⚠️ [NEVALIDATE]

**Reiau din `STRATEGIE-PRODUS.md`:** H1 (prima rundă fără ajutor), H2 (termenii scor/record/progres înțeleși de copii), H3 (ritmul 30 s/5 întrebări potrivit). **Noi:** H11 (modalul de reguli e suficient pentru autonomie), H12 (badge-urile Gratuit/Cu cont sunt înțelese fără text), H13 (copiii preferă reluarea aceluiași joc vs. explorarea de jocuri noi — ghidează poziționarea sugestiilor).
Întrebările pentru cercetarea cu copii (și părinți de față) sunt în `ROADMAP-PRODUS.md` §6.
