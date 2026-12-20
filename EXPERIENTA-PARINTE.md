# EXPERIENȚA PĂRINTELUI — specificație de produs

**Etapa:** Product Strategy — Child & Parent Experience · **Ramura:** `arena/f714f306-mintea-rapida`
**Scop:** părintele înțelege evoluția copilului **rapid**, fără să navigheze prin toate jocurile.
**Reguli de limbaj (obligatorii):** scorurile sunt **antrenament, NU măsuri ale inteligenței**; fără concluzii educaționale nesusținute de date (niciodată „copilul tău e slab la matematică", „IQ", „înapoiat"); formulări descriptive: „în acest joc scorul e mai mic decât în altele — exersează mai mult".
**Limite:** fără grupuri/clase; fără modificări de cod sau DB în această etapă; **RO/RU integral**.

---

## 1. Cum ajunge părintele la informație AZI (stare verificată)

| Nevoie | Ce există acum | Unde | Lacună |
|---|---|---|---|
| Ce a jucat copilul | „🕒 Ultimele rezultate" (joc, nivel, scor, dată) | `ProgView` | doar ultimele 8; fără filtru |
| Recorduri | „🏆 Recordurile mele" (per joc: stele, record) | `ProgView` | fără evoluție în timp |
| Frecvența | „1 zi la rând", „runde jucate", zilele săptămânii | `ProgView` (streak + statistici) | fără istoric lunar |
| Jocurile folosite | vizibile în „Recordurile mele" + statusul cardurilor | `ProgView`, `HomeView` | fără listă dedicată |
| Timp în joc | **nimic** | — | nici măcar estimat (vezi §4) |
| Evoluția scorurilor | **nimic** (doar recordul curent) | — | fără grafice/comparații |
| Puncte tari / de exersat | **nimic** | — | de derivat din date existente |
| Acces rapid | părintele folosește **contul copilului** (creat de el, prin WhatsApp) sau privește pe dispozitivul copilului | `LoginView`, `ProgView` | fără o „zonă părinte" separată vizual |

**Concluzie:** blocul de bază („ce, când, cât de bine") există pentru copil; **lipsa esențială e perspectiva de adult**: un singur ecran-raport, cu istoric, frecvență, evoluție și interpretare prudentă.

---

## 2. Propunerea: „Zona Părintelui" (P0) — fără cont separat

**Principiu (confirmat de analiza infrastructurii — vezi `RELATIA-COPIL-PARINTE.md`):** NU se creează cont de părinte separat în această etapă. Părintele **deține deja** contul copilului (conturile se creează la cererea lui, pe WhatsApp). Îi lipsește doar un **spațiu dedicat de citire a datelor**.

**Specificație:**
- **Intrare:** în `ProgView`, secțiunea „Setări rapide" primește butonul „👤 Zona părintelui".
- **Poartă de adult (parent gate):** la apăsare, o întrebare de adult **nespecifică copiilor** (ex.: „Scrie anul în care s-a născut: 19__" sau o operație cu două cifre mari) + reținere 5 minute pe dispozitiv. ⚠️ [IPOTEZĂ] poarta descurajează, nu securizează (un copil insistent o poate trece) — **acceptabil deoarece datele sunt oricum ale familiei**; poarta e pentru a evita accesul accidental al copilului la panou, nu pentru protecția datelor.
- **Ecran nou: „Raportul copilului" (`ParentReportView`)** — read-only, fără nicio acțiune de modificare (vezi §5).
- **Sursa de date (fără modificări de DB):**
  - *Cu cont:* RPC-ul **`mr_get_progress`** (există în Supabase, nefolosit azi) returnează: `plays`, `totalPoints`, `recordsBroken`, `perfectRounds`, `bestCombo`, `gamesPlayed`, `currentStreak`, `bestStreak`, `activeDays` (60 zile), `daily` (14 zile: runde, recorduri, stele, cel mai bun scor per joc), `unlockedBadges`, `recent` (8 runde cu scor/stele/record/oră), `favorites`, `prefs`. Popularea lui cere apelarea **`mr_record_round`** la finalul fiecărei runde (există și el, primește joc, nivel, scor, record, corecte, greșeli, combo) — **un apel adițional în `handleGameEnd`, lângă `submit_score` existent**.
  - *Fără cont (pe dispozitivul copilului):* raportul citește aceleași structuri din `mr_prog_guest` (datele locale existente) și afișează o notă: „Date de pe acest dispozitiv — creează un cont pentru salvare permanentă."

---

## 3. Conținutul raportului — fiecare cerință analizată

| Cerință | Se poate? | Sursa datelor (existente) | Specificație UI |
|---|---|---|---|
| **Istoricul activităților** | ✅ corect | `user_recent_plays` (20 runde, cu dată) + `recent` local | Listă „Ultimele activități" cu joc, nivel, scor, dată/oră, badge „record" — extindere la 20 (azi 8 în UI-ul copilului) |
| **Jocurile utilizate** | ✅ corect | `gamesPlayed` | Grupare pe grupe (cifre/litere/memorie), cu număr de runde per joc (din `daily.best_by_game` + `recent`) |
| **Frecvența activității** | ✅ corect | `activeDays` (60 zile), `daily` (14 zile), `currentStreak` | „Zile active în ultimele 4 săptămâni: N" + mini-calendar; „Zile la rând: X" |
| **Timpul petrecut** | ⚠️ **doar estimat** | vezi §4 — analiză onestă | „~X minute de antrenament (estimat)" + notă explicativă; niciodată prezentat ca măsurătoare exactă |
| **Rezultatele obținute** | ✅ | `recent`, `daily.best_by_game`, `scores` | Tabel per joc: cel mai bun scor, ultimul scor, stele |
| **Recordurile personale** | ✅ | `user_best_stars`/`best` map + `recordsBroken` | Secțiune „Recorduri" (ca a copilului) + „Recorduri doborâte: N" |
| **Evoluția în timp** | ✅ (14–60 zile) | `daily` (14 zile cu `best_byGame` per joc) | Grafic liniar simplu per joc (scor maxim pe zi); fără axe complicate |
| **Compararea cu rezultate anterioare** | ✅ derivat | `daily` vs. recorduri | „Săptămâna asta vs. săptămâna trecută: +X runde, record nou la Y" (calculat client, fără agregări noi în DB) |
| **Activități la care excelează** | ✅ derivat | stele maxime (≥2 stele la ≥2 niveluri), acuratețe din `recent` (`correct_count/(correct+mistakes)`) | „Îi plac/îi ies bine: [jocuri cu ≥2 stele]" — formulare descriptivă, fără etichete de inteligență |
| **Activități de exersat** | ✅ derivat | jocuri cu 0–1 stele, acuratețe < 60 %, niveluri neatinse | „De exersat: [jocuri] — scorul e mai mic decât la celelalte" + buton „Joacă acum" (copilul revine în jocul respectiv) |

**Cerința de viteză:** raportul se deschide din **2 apăsări** de la intrarea în aplicație (Progres → Zona părintelui) și se încarcă cu un singur apel `mr_get_progress` (stare de încărcare explicită, < 1 s la conexiune normală).

---

## 4. Timpul petrecut în joc — analiza onestă

**Ce se poate măsura CORECT azi:**
- numărul de runde (`plays`, `recent`), zilele active (`activeDays`), momentele exacte ale rundelor (`played_at`).
**Ce NU se poate măsura corect azi:** timpul efectiv petrecut — aplicația nu înregistrează începutul/sfârșitul sesiunii; o rundă are durată fixă (ex. 30 s la „Calcul rapid"), dar copilul poate lăsa jocul deschis, poate întrerupe (pauza există!) sau poate naviga fără să joace.

**Decizie de produs (P0):** NU afișăm „timp în joc" exact. Afișăm:
- „**runde jucate**" și „**zile active**" (adevărate);
- „**~X minute de antrenament**" = Σ (runde × durata rundei jocului respectiv), marcat explicit **(estimat)**, cu tooltip: „Calculat din numărul de runde și durata lor; pauzele nu sunt incluse."
**P1 (măsurare corectă, opțională):** evenimente client `session_start`/`session_end`/`round_start`/`round_end` (stocate local, sincronizate prin `mr_record_round` cu ziua) — abia atunci putem afișa „timp activ în aplicație" cu notă de precizie. ⚠️ [IPOTEZĂ] părinții vor să vadă timpul; dacă în cercetare nu apare nevoia, rămânem la runde/zile.

---

## 5. Raportul este READ-ONLY (protecția datelor copilului)

- **Părintele nu poate modifica rezultatele copilului**: „Zona Părintelui" conține **doar afișare** — fără butoane de editare/ștergere/„reia testul". Nicio acțiune din raport nu scrie în `scores`/progres.
- Singurele excepții (P1, opționale, cu confirmare dublă „Ești sigur?"): „Șterge istoricul de pe acest dispozitiv" (datele locale, nu cele de pe server).
- Setările copilului (sunet, temă, limbă) rămân în zona copilului — părintele nu le schimbă din raport (evită „stricarea" experienței copilului).

## 6. Confidențialitate (părinte + copil)

- Datele copilului sunt vizibile **doar în contul lui** (politica RLS `auth.uid()` la toate RPC-urile) și, anonimizat, în clasament (pseudonime stabile „Jucător NN" — implementat deja, `LeaderboardView.shownName`).
- **Fără date personale reale** ale copilului în profil (nume afișat = poreclă; interzise școala, adresa, poza — conform `LegalPages`).
- Drepturi: ștergerea contului (retragere din clasament) — disponibilă prin procesul existent; de adăugat în „Zona părintelui" un link clar „Șterge contul copilului" (P1, proces cu confirmare).
- ⚠️ [IPOTEZĂ] (H6, H10): confortul părinților cu contul unic partajat și cu vizibilitatea în clasament se validează prin cercetare.

## 7. Modificările tehnice necesare (pentru implementare ulterioară)

| Element | Detaliu | Schimbă DB? |
|---|---|---|
| Apel `mr_record_round(...)` în `handleGameEnd` (`useApp.tsx`) | lângă `submit_score`; trimite `correct/mistakes/combo` din `RoundMeta` (date deja colectate local) | **Nu** — funcția există |
| Citire `mr_get_progress()` în `ParentReportView` | un apel, transformare în modelul de afișare | **Nu** |
| Componentă nouă `ParentReportView` + rută în `ViewName` (`'parent'`) | ecran read-only, cu parent gate; `viewPolicy`: doar cu sesiune sau din cont local | Nu |
| Șiruri noi RO/RU | ~30 chei `tr()` (titluri, axe, note, „(estimat)") | Nu |
| Teste | unitare: derivarea punctelor tari/de exersat, estimarea timpului; componentă: raportul read-only | Nu |
| (P1) Evenimente de sesiune | `session_start/end` local + sincronizare | Nu (opțional: coloană — **cere aprobare**) |

## 8. Criterii de succes măsurabile (părinte)

| Criteriu | Valoare-țintă | Cum se măsoară |
|---|---|---|
| Găsirea informației cheie (ce a jucat ieri, ce record are) | ≤ 60 s, din 2 apăsări | test moderat cu 5 părinți |
| Înțelegerea limbajului (fără interpretare greșită ca „inteligență") | 5/5 părinți descriu corect ce arată raportul, fără ajutor | test moderat |
| Utilitatea secțiunii „de exersat" | ≥ 4/5 părinți consideră lista utilă pentru ce urmează cu copilul | chestionar post-test |
| Timpul estimat | părinții înțeleg că e estimat (nu exact) | întrebare de control în test |
| Încărcarea raportului | < 1 s la conexiune normală | măsurare tehnică |

## 9. Ipoteze (părinte) — toate ⚠️ [NEVALIDATE]

**Reiau din `STRATEGIE-PRODUS.md`:** H4 (termenii scor/record/progres înțeleși de părinți), H5 (nivelul de detaliu e suficient vs. cer mai mult), H6 (confortul cu contul unic administrat de adult). **Noi:** H14 (părinții preferă un raport sintetic în aplicație, nu export PDF), H15 (estimarea de timp e acceptată ca „estimat" — altfel facem P1 cu măsurare reală), H16 (secțiunea „de exersat" motivează, nu stresează — limbajul contează), H17 (poarta de adult e suficientă; nu se cere parolă separată).
