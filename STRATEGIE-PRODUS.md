# Strategie de produs + scenarii de utilizare — Mintea Rapidă

**Etapa:** Audit și strategie · **Ramura:** `arena/f714f306-mintea-rapida` · **Data:** 2026-12-19
**Skill aplicat:** *Product Strategy* (phuryn/pm-skills — Product Strategy Canvas cu 9 secțiuni) + *product-strategy-session* (deanpeters/Product-Manager-Skills — proto-persoane ipotetice, JTBD, **fiecare presupunere etichetată**).
**Onestitate:** scenariile de mai jos sunt **construite de AI pe baza produsului existent** — NU sunt validate cu utilizatori reali. Fiecare afirmație care depinde de comportamentul oamenilor e marcată **⚠️ [IPOTEZĂ — VALIDARE CU ADULȚII]**. Copiii nu pot da consimțământ validabil; orice validare cu minori se face cu părinte/profesor de față.

---

## 1. Starea actuală (verificată înainte de strategie)

### 1.1 Ecrane existente (sursă: `src/App.tsx`, `src/appTypes.ts` — tipul `ViewName`)

| Ecran | Fișier | Rol în produs | Acces |
|---|---|---|---|
| HomeView | `src/screens/HomeView.tsx` | Start, „Provocarea zilei", jocuri gratuite | public |
| GamesHubView + GroupView | `src/screens/GamesHubView.tsx`, `GroupView.tsx` | Catalog jocuri + grupe tematice | public (unele grupe cer cont) |
| PickView | `src/screens/PickView.tsx` | Alegerea nivelului | public la jocuri gratuite |
| GameView → SinglePlayerGame | `src/screens/GameView.tsx`, `src/components/SinglePlayerGame.tsx` | Runda propriu-zisă | public la jocuri gratuite |
| ResultView | `src/screens/ResultView.tsx` | Ecranul final: scor, record, „Joacă din nou", „Vezi progresul" | public |
| ProgView / ProgressView | `src/screens/ProgView.tsx`, `src/components/ProgressView.tsx` | Progres, „Recordurile mele", „Ultimele rezultate", insigne, setări | public |
| TestsHubView + ReadTestView | `src/screens/TestsHubView.tsx`, `ReadTestView.tsx` | Hub teste + viteza de citire | readtest **doar cu cont** |
| CoursesHubView | `src/screens/CoursesHubView.tsx` | Cursuri (în pregătire) | public |
| ChallengeView | `src/components/ChallengeView.tsx` | „Provocarea zilei" (5 întrebări) | public |
| LbView / LeaderboardView | `src/screens/LbView.tsx`, `src/components/LeaderboardView.tsx` | Clasamente (săptămânal / all-time) | **doar cu cont** |
| ChessView (șah/dame), DuelGame | `src/screens/ChessView.tsx`, `src/components/DuelGame.tsx` | Jocuri PvP (board_games, duel_games) | **doar cu cont** |
| LoginView | `src/screens/LoginView.tsx` | Autentificare; conturile se creează **la cererea adultului, prin WhatsApp** (`WA_ACCESS_URL`) | public |
| LegalPages | `src/components/LegalPages.tsx` | Termeni, confidențialitate, raportare | public |

**Politica de acces** (`src/lib/viewPolicy.ts`, testată în `src/lib/__tests__/viewPolicy.test.ts`): fără cont = tot ce e public + jocuri gratuite; `lb`, `readtest`, `chess`, `dame`, `duel` cer cont. O singură sursă de adevăr pentru click-uri și URL.

### 1.2 Modelul de date (verificat direct în Supabase, proiect `hqqdijquzafodbvxxlbl`, doar citire)

`profiles` (nume, avatar) · `scores`, `all_time_best`, `weekly_best` · `user_best_stars`, `user_progress`, `user_daily_stats`, `user_recent_plays`, `user_badges` · `board_games`, `duel_games` (PvP).
**Nu există tabele de grupuri/clase/roluri** (profesor/„grupă de elevi"). Gestionarea unui grup se face azi **în afara aplicației** (WhatsApp) + clasamente comune.

### 1.3 Funcționalități de păstrat (constrângere a etapei)

Toate funcțiile existente rămân neschimbate; suportul **RO/RU** (i18n complet, `src/lib/i18n.tsx`, `translations.ts`, `contentRu.ts`) este obligatoriu în orice dezvoltare viitoare. Nicio modificare de cod în această etapă (doar documentul de față + dovezile).

---

## 2. Strategia pe scurt (Product Strategy Canvas)

**1. Viziune.** Antrenament zilnic scurt și plăcut pentru minte (calcul, citire, memorie, atenție), accesibil oricărui copil din RO/MD/RU, cu progres vizibil pentru adulții care îl însoțesc — fără presiune școlară, fără date inutile despre copii.

**2. Segmente (prin probleme/JTBD — nu demografie).** Trei „slujbe" diferite:
- *„Ajută-mă să devin mai rapid și să văd că progresez"* — **copilul care joacă independent**;
- *„Spune-mi ce exersează copilul meu și dacă evoluează"* — **părintele care verifică progresul**;
- *„Dă-mi o activitate comună pentru grupul meu și arată-mi cine participă"* — **adultul care gestionează un grup** (profesor, educator, părinte de grup WhatsApp).
**Primul segment: copilul** — el produce valoarea; ceilalți o consumă.

**3. Poziționare de cost.** Optimizat pentru cost redus (gratuit la jocurile de bază, infrastructură minimală: Next.js + Supabase + Vercel Hobby), NU premium.

**4. Propunere de valoare** (Ce era înainte → Cum → Ce e după → Alternative):
- *Copil:* jocuri disparate pe telefon → o singură aplicație cu runde scurse, stele și recorduri → „vede că se îmbunătățește" → alternative: YouTube, jocuri n-educaționale, foi de calcul.
- *Părinte:* „sper că învață ceva" → „Progres" cu recorduri, ultimele rezultate cu dată, viteză de citire → discuție informată cu copilul → alternative: să-l întrebe, aplicații de școală.
- *Adult grup:* improvizație pe WhatsApp → jocuri identice pentru toți + clasament săptămânal + provocarea zilei → activitate comună măsurabilă → alternative: Kahoot, foi Excel.

**5. Trade-off-uri (ce NU facem).** Fără chat/rețea socială pentru copii; fără note școlare sau evaluări; fără recompense reale; fără colectarea de date personale (școală, poză, telefon); fără aplicație nativă (momentan). „Nu"-ul ține produsul sigur și focalizat.

**6. Metrici cheie.** **North Star: runde completate / utilizator activ / săptămână** (antrenament real, nu doar vizite). **OMTM (trimestrul curent): retenția la 7 zile a copiilor cu cont.**

**7. Creștere.** Product-led: gratuit la bază, viralitate în grupuri (clasamentul săptămânal se vede între colegi), canalul WhatsApp existent (adultul aderă adultul), word-of-mouth părinte→părinte.

**8. Capabilități.** Existente: aplicația completă RO/RU, progres local + sincronizat pe cont, clasamente, PvP, conținut cursuri (upload server). De dezvoltat **doar după validare**: un dashboard minimal de grup.

**9. De ce nu se copiază ușor.** Conținut și UX gândite pentru copii RO/RU (piață specifică), model de siguranță (cont la cererea adultului, conform Legii 133/2011 MD), continuitatea progresului, colecția de jocuri deja construită.

---

## 3. Scenariile

> Fiecare scenariu = proto-persoană ipotetică + JTBD + scopuri legate de **ecrane existente** + **condiție de succes observabilă** + ipoteze etichetate.

### S1 — Copilul care joacă independent (8–11 ani) ⚠️ [IPOTEZĂ — vârsta și autonomia cer validare cu adulții]

**JTBD:** „Când am 10 minute libere, vreau să joc ceva scurt care mă face mai rapid și să văd dacă bat recordul, ca să simt că devin mai bun."

| # | Scop al copilului | Ecran existent | Cum se atinge |
|---|---|---|---|
| 1.1 | Începe imediat, fără cont | **HomeView** | „Provocarea zilei" sau cardul unui joc gratuit (statusul „⭐ stele · Record" arată ce a mai făcut) |
| 1.2 | Alege nivelul potrivit | **PickView** | butoane de nivel; cel cu record e vizibil |
| 1.3 | Joacă o rundă cu feedback clar | **GameView / SinglePlayerGame** | răspunsuri cu reacție imediată, pauză cu „Continuă" (nu pierde runda) |
| 1.4 | Vede rezultatul și știe ce urmează | **ResultView** | scor + recordul personal + „Joacă din nou" / „Vezi progresul" / „Alt nivel" |
| 1.5 | Își vede progresul | **ProgView** | „Recordurile mele", „Ultimele rezultate" (dată), insigne, serie |
| 1.6 | Alege singur alt joc | **GamesHubView / GroupView** | catalog cu grupe; jocurile jucate au „Joacă din nou" |

**Condiție de succes observabilă (sesiune de observație sau analitică):** într-o sesiune, copilul termină **≥ 1 rundă completă** și pornește **singur următoarea acțiune** („Joacă din nou" sau alt joc) **în ≤ 30 de secunde de la ecranul de rezultat, fără ajutor de la adult**. La nivel de produs: **≥ 60 % dintre sesiunile copiilor conțin ≥ 2 runde consecutive** (azi „Ultimele rezultate" înregistrează rundele — `user_recent_plays` — deci măsura e calculabilă din date existente).

**⚠️ [IPOTEZĂ — VALIDARE CU ADULȚII]**
- **H1:** un copil de 8–11 ani termină prima rundă fără explicații (test observațional cu 5 copii + părinți de față).
- **H2:** termenii „scor / record / rezultat" (glosarul UX) sunt înțeleși de copii, nu doar de adulți.
- **H3:** 30 s/rundă și 5 întrebări la provocare sunt potrivite pentru atenția vârstei (nu prea greu/prea ușor).

---

### S2 — Părintele care verifică progresul ⚠️ [IPOTEZĂ — frecvența și motivația cer validare cu adulții]

**JTBD:** „Când am 5 minute seara, vreau să văd ce a exersat copilul meu și dacă evoluează, ca să știu ce să-l încurajez și ce să mai lucrăm."

| # | Scop al părintelui | Ecran existent | Cum se atinge |
|---|---|---|---|
| 2.1 | Intră în contul copilului (creat de adult) | **LoginView** | contul se cere pe WhatsApp (`WA_ACCESS_URL`) — fluxul legal actual |
| 2.2 | Vede progresul general (serie, statistici) | **ProgView — „📈 Progresul tău"** | serie zilnică, runde jucate, recorduri noi, seria maximă |
| 2.3 | Vede **ce** a realizat (recorduri per joc) | **ProgView — „🏆 Recordurile mele"** | rând per joc: stele + „Record: N" + reluare directă |
| 2.4 | Vede **când** și **cum** a jucat | **ProgView — „🕒 Ultimele rezultate"** | scor, nivel, dată (Astăzi/Ieri/zz.ll), clic → reluarea jocului |
| 2.5 | Verifică viteza de citire | **ReadTestView** (cont) + cardul din ProgView | testul de citire cu niveluri; media e afișată în „Progresul tău" |
| 2.6 | Îl motivează comparând (opțional) | **LbView** (cont) | clasament săptămânal / all-time |

**Condiție de succes observabilă:** într-un test moderat cu părinți, participantul **găsește recordul și ultimul rezultat al copilului în ≤ 2 acțiuni din ecranul „Progres"** și răspunde corect la „ce joc a jucat ieri și ce scor a avut?" **în ≤ 60 de secunde**, fără ajutor. (Parcursul de bază e deja măsurat automat: 2 acțiuni / 1,7 s — `audit-ui/ux-after/jurnal.txt`, flux AI, NU test uman.)

**⚠️ [IPOTEZĂ — VALIDARE CU ADULȚII]**
- **H4:** părinții înțeleg diferența record/rezultat/progres din interfață (test de 5 părinți pe capturi sau aplicație).
- **H5:** părinții vor **mai multă** granularitate (ce niveluri, ce greșeli) — sau le ajunge nivelul actual de detaliu.
- **H6:** părinții sunt confortabili cu contul unic „al copilului" administrat de adult (fără tablou de bord separat de părinte).

---

### S3 — Adultul care gestionează un grup (profesor / organizator de grup WhatsApp) ⚠️ [IPOTEZĂ — rolul real și contextul cer validare cu adulții]

**JTBD:** „Când organizez un cerc sau o clasă, vreau o activitate comună, scurtă și măsurabilă, ca să văd cine participă și să țin grupul motivat, fără să fac fișe Excel."

| # | Scop al adultului | Ecran existent | Cum se atinge |
|---|---|---|---|
| 3.1 | Oferă acces membrilor | **LoginView** + WhatsApp (`WA_ACCESS_URL`) | conturile copiilor se creează la cererea adultului (fluxul actual) |
| 3.2 | Recomandă un set de activități | **GamesHubView / GroupView** | grupe tematice (Calcul, Memorie…); adultul comunică „săptămâna asta: Calcul rapid, nivelul 2" |
| 3.3 | Dă o activitate comună zilnică | **ChallengeView — „Provocarea zilei"** | aceeași provocare pentru toți, 5 întrebări |
| 3.4 | Urmărește participarea și nivelul | **LbView** + datele `weekly_best` / `user_daily_stats` | clasamentul săptămânal arată cine joacă și cu ce scor (vizibil cu cont) |
| 3.5 | Stârnește competiție prietenoasă | **DuelGame / ChessView (șah, dame)** | meciuri 1-la-1 între membri (`duel_games`, `board_games`) |
| 3.6 | Comunică regulile și siguranța | **LegalPages** (termeni, confidențialitate) | link trimis părinților înainte de începere |

**Condiție de succes observabilă:** un adult organizează activitatea unui grup de **≥ 5 copii** în **≤ 15 minute de la prima deschidere** (creare conturi prin WhatsApp + comunicarea jocului), iar **la finalul săptămânii ≥ 60 % dintre conturile grupului au ≥ 1 rundă înregistrată** (vizibil în `weekly_best`/`user_daily_stats`). Prima parte (timpul de organizare) se măsoară într-un test moderat cu 3 adulți; a doua e calculabilă din baza de date.

**⚠️ [IPOTEZĂ — VALIDARE CU ADULȚII]**
- **H7:** profesorii/educatorii acceptă modelul „conturi create prin WhatsApp" în locul unui self-service (sau e doar un obstacol deghizat).
- **H8:** clasamentul **global** săptămânal e suficient pentru un grup (vs. nevoia unui clasament dedicat pe grup — nu există azi tabel de grupuri).
- **H9:** „Provocarea zilei" e potrivită ca temă comună (aceeași pentru toți) sau grupurile vor teme proprii.
- **H10:** vizibilitatea numelor în clasament e acceptată de părinți (risc de presiune socială — de verificat înainte de orice extindere; retragerea din clasament e deja posibilă prin ștergerea contului).

---

## 4. Registru de ipoteze (prioritizat pentru validare)

| ID | Ipoteză | Cine o validează | Cum (efort redus) | Prioritate |
|---|---|---|---|---|
| H1 | Copilul joacă prima rundă fără ajutor | părinte + copil (observație) | 5 sesiuni observate, cu acordul părintelui | **Mare** |
| H4/H2 | Termenii scor/record/progres sunt înțeleși | 5 adulți + observație copii | chestionar pe capturi (audit-ui/ux-after) | **Mare** |
| H7 | Modelul WhatsApp de creare a conturilor e acceptat | 3 profesori/organizatori | interviu de 15 min | **Mare** |
| H8 | Clasamentul global e suficient pentru grupuri | 3 profesori | interviu + arătarea LbView | Medie |
| H5 | Nivelul actual de detaliu al progresului e suficient părinților | 5 părinți | interviu pe ProgView | Medie |
| H3/H9 | Ritmul jocurilor și provocarea zilnică sunt potrivite | părinți + profesori | observație + feedback după 1 săptămână | Medie |
| H6/H10 | Contul unic + clasamentul public sunt acceptabile (siguranță) | părinți | chestionar GDPR-style (vezi LegalPages) | **Mare** (risc) |

## 5. Condiții de succes — sinteză măsurabilă

| Scenariu | Condiție observabilă | Sursa măsurării |
|---|---|---|
| S1 copil | ≥ 2 runde consecutive în ≥ 60 % din sesiuni; ≤ 30 s de la rezultat la următoarea acțiune | `user_recent_plays`, `user_daily_stats` |
| S2 părinte | găsește recordul în ≤ 2 acțiuni; răspuns corect „ce a jucat ieri" în ≤ 60 s | test moderat (5 părinți) |
| S3 adult grup | organizare ≤ 15 min; ≥ 60 % din conturi active în săptămână | test moderat (3 adulți) + `weekly_best` |

## 6. Recomandări pentru etapa următoare (în ordine)

1. **Validați H1, H4, H7** (cele care schimbă direcția) — 5 copii+părinți, 5 părinți, 3 profesori; ghiduri de interviu pregătite la cerere.
2. **Doar dacă H7/H8 confirmă nevoia:** prototip de „grup" (clasament filtrat pe grup, fără schimbări de date — se poate testa mai întâi cu un cod de grup ținut în `profiles`).
3. **Analitică minimală:** evenimente `round_completed`, `result_screen_action` (agregat, fără date personale) pentru condițiile de succes din §5.
4. Păstrați neatins: mecanica jocurilor, FREE_IDS, fluxul de conturi prin WhatsApp, RO/RU.

## 7. Ce nu s-a putut verifica în această etapă

- **Nicio interacțiune umană reală** — toate scenariile sunt ipoteze de produs; dovezile de ecran sunt capturi automate („AI walkthrough" conform regulii de onestitate).
- **Ecranele cu cont** (`LbView`, `ReadTestView`, `ChessView`, `DuelGame` cu sesiune reală) — verificate în cod și în schema de date, **nu** prin sesiune autentificată (a fi creat conturi de test în baza de producție ar fi însemnat date false).
- **Sunetul** (sfx) și experiența reală la 390px pe telefon fizic.
- **Frecvența reală de utilizare** a grupurilor WhatsApp din jurul produsului (date deținute de deținătorul contului WhatsApp).
- **Conținutul cursurilor** (`CoursesHubView` e în pregătire — scenariile nu se bazează pe el).

## 8. Dovada (fișiere)

- Capturi ecrane: `audit-ui/strategie/01-login.png`, `02-teste.png`, `03-cursuri.png`, `04-provocare.png` + capturile existente `audit-ui/ux-after/` (Home, Pick, Joc, Rezultat, Progres) și `audit-ui/ux/` („înainte").
- Cod verificat: `src/appTypes.ts` (`ViewName`), `src/App.tsx` (rutare), `src/lib/viewPolicy.ts` (acces), `src/screens/*.tsx` (ecranele), `src/lib/progress.ts` (structura progresului), schema Supabase din proiectul `hqqdijquzafodbvxxlbl` (104 coloane, enumerate în §1.2).
- Parcurgeri măsurate anterioare: `AUDIT-UX.md`, `UX-IMPLEMENTATION.md` (acțiuni/timpi înainte–după).
