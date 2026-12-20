# Audit UX — parcurgi cronometrate (etapa „Audit și strategie")

**Proiect:** Mintea Rapidă · **Ramas:** `arena/f714f306-mintea-rapida` · **Stare verificată:** `4a94827` = producția curentă (curat, 191 teste ✓, typecheck/lint 0)
**Skill aplicat:** „UX Research" — găsit pe GitHub și învățat: `miguelclavel/ux-research-skills` → `usability-test-plan` (sarcini-scenariu, criterii de succes, metrici: succes/timp/acțiuni/erori) + `ai-browser-walkthrough` (parcurs în browser real, capturi la punctele de decizie, onestitate). Variante asemănătoare consultate: `cassiozen/UX-antipatterns` (axiome: feedback ≤100ms, nu distruge inputul, explică constrângerile), `josepino/ux-research-skills` (evaluare euristică), `Pixel-Ridge/ux-research-skills`, `saraeldebissy/ux-research-skills`.
**Onestitate:** acest document conține un **PARCURS AI („AI walkthrough")**, NU cercetare cu utilizatori umani. Timpii sunt cei ai automatizării; confirmarea cu oameni reali rămâne de făcut (vezi §7).

**Reguli de numărare:** 1 clic / 1 apăsare de tastă = 1 acțiune; derularea nu se numără; timpii includ încărcarea paginii și animațiile (notate separat). Joc măsurat: **„Calcul rapid"** (primul card gratuit — alegerea naturală a unui vizitator nou). Runda acestui joc este **cronometrată (30 s)** — numărul de acțiuni dintr-o rundă depinde de ritm (vezi mai jos).

**Mediu:** build de producție local (`next start`), Playwright + Chromium headless, profil nou = context fără stocare locală. RO implicit, temă deschisă. Dovezi (23 fișiere, capturi + jurnale): `audit-ui/ux/`.

---

## 1. Sarcinile (scenarii) și criteriile de succes

| Sarcină (fără cuvinte din interfață) | Criteriu de succes |
|---|---|
| **S1 (profil nou):** „Ești pentru prima dată aici. Alege un joc gratuit, joacă o rundă și află cât de bine ai făcut." | Rundă încheiată + scorul localizat pe ecran |
| **S2 (rundă salvată):** „Te-ai jucat ieri. Revină și află rezultatul tău de atunci." | Rezultatul salvat localizat, fără ajutor |

## 2. Număr de acțiuni și timpi — fiecare traseu

### Traseul 1 — profil nou (desktop 1440px, `s1-*.png`)

| Fază | Acțiuni | Timp măsurat | Detaliu |
|---|---|---|---|
| **A. Alegerea unui joc gratuit** | **2** | 4,4 s (din care ~2,4 s încărcare + animații; interacțiune ~2 s) | clic „Alege un joc gratuit" (vizibil în erou) → clic cardul „Calcul rapid" |
| **B. Prima rundă** | **27** (1 alegere nivel + 26 răspunsuri) | ~32 s (**durată fixă**: rundă de 30 s + pornire) | 26 răspunsuri în 30 s la ritmul automatizării (~1,1 s/răspuns). Variabil cu ritmul: un parcurs rapid a dat **60 răspunsuri** în aceeași rundă de 30 s (`s3-*`); un copil ar răspunde probabil 8–15 (de verificat cu oameni) |
| **C. Găsirea rezultatului** | **0** | instant | scorul apare automat, mare, cu „Record nou!", recordul nivelului și insigna deblocată (`s1-06`, `s3-02`) |
| **Total (nou → rezultat)** | **29** | ~37 s | |

**390px (telefon, `s1b-*.png`):** 29 acțiuni, ~35 s — paritate bună cu desktop; nimic blocat la lățime mică.

### Traseul 2 — rundă salvată, revenire (`s2-*`, `s3-03…05`)

| Pași | Acțiuni | Timp |
|---|---|---|
| Clic „Progres" (prima încercare — unde te-ai aștepta să fie rezultatele) → **fără scor aici** | 1 | ~0,6 s |
| Clic „înapoi" (buton doar-iconiță) | 1 | ~0,6 s |
| Clic cardul jocului → ecranul de nivel: „Record: 9" + stele | 1 | ~0,6 s |
| **Total** | **3** | **~2,9 s** (timp de acțiune; timpul de „căutare/gândire" uman nu e măsurabil aici) |

**Dovada rundei salvate:** `s3-02` („Record nou!", scor 9, „Primul tău rezultat la acest nivel e salvat.") → `s3-05` („Record: 9" pe nivelul Ușor, la revenire) + `s3-04` (Progres: „1 rundă jucată", „1 recorduri noi" — doar agregate).

## 3. Unde trebuie utilizatorul să GHICEASCĂ următorul pas

1. **„Progres" este o fundătură pentru căutarea rezultatului.** Eticheta promite progres/rezultate; ecranul (`s2-02`, `s3-04`) arată doar agregate (runde jucate, recorduri noi, insigne) — **scorul rundei nu e nicăieri acolo**. Utilatorul trebuie să ghicească să reintre în joc → ecranul de nivel.
2. **Terminologie: „rezultat" vs „record".** Ecranul de final zice „Primul tău **rezultat** … e salvat", dar salvarea se numește „**Record**: 9" pe nivel și „recorduri noi" în Progres. Copilul trebuie să ghicească că-s același lucru.
3. **De pe ecranul de rezultat nu există niciun pas către „unde îl găsesc mai târziu".** Butoanele sunt „Din nou / Alt nivel / Acasă" (`s1-06`) — unde se duce recordul e neafirmat.
4. **Acasă, cardurile jocurilor nu arată nimic despre ce e salvat** (nici stele, nici „jucat") — vizitatorul nu știe că rezultatele sunt înăuntru (`s1-02`).
5. **Butonul „înapoi" din Progres e doar iconiță (←)** — are `aria-label`, dar pentru cititori începători e un mic ghicit (parcursul automat nu l-a identificat după etichetă vizibilă).
6. **Bine:** ecranul de rezultat în sine e auto-explicativ (scor mare, „Record nou!", recordul afișat imediat) — fără ghicire la terminarea rundei.

## 4. BLOCAJE și fricțiuni (separate de estetică)

| # | Friction | Severitate | Unde (fișier) |
|---|---|---|---|
| B1 | Rezultatul salvat nu e de găsit în „Progres" (fundătură pentru S2) | **Mare** — singurul loc intuitiv e greșit | `src/screens/ProgView.tsx` |
| B2 | Niciun indiciu pe cardurile jocurilor despre progresul salvat | **Mare** — utilizatorul nu știe unde se duc rezultatele | `src/screens/HomeView.tsx` |
| B3 | Terminologie „rezultat" ≠ „record" pentru același lucru | Medie — ghicit | `src/screens/ResultView.tsx`, `src/screens/PickView.tsx` |
| B4 | De pe ecranul de rezultat nu se poate ajunge la recordul salvat (doar „Din nou / Alt nivel / Acasă") | Medie — pas următor neafirmat | `src/screens/ResultView.tsx` |
| B5 | Buton „înapoi" doar-iconiță în Progres | Mică (are aria-label) | `src/screens/ProgView.tsx` |
| B6 | **404 `/toy8.webp` la fiecare încărcare a paginii de start** — `<Art index={8}>` cere o imagine inexistentă (public/ are toy0–toy7); imaginea brandului din bara de sus e spartă + eroare de consolă permanentă | Medie (defect tehnic + vizual) | `src/screens/HomeView.tsx:121` |

**Clarități pozitive (fără blocaje):** ordinea de tastatură e logică, toate butoanele au nume accesibile, „Sari la conținut" e primul, focusul e vizibil (sondă `audit-ui/ux/kb-ordine-focus.txt`); jocul anunță regulile pe ecranul de nivel („Rezolvă cât mai multe în 30 s", „×1 pct") și tastele rapide („1–6", „Esc pentru pauză").

## 5. Preferințe estetice (NU sunt blocaje — separat)

- Pila „Record: 9" de pe cardul de nivel e mică față de restul cardului; unii utilizatori ar putea să nu o observe (ierahie, nu funcție).
- Cardul-erou al jocului (roz, mare) ocupă mult spațiu pentru o singură propoziție — opțiune de design, nu deranjează.
- Ierarhia butoanelor de final („Din nou" galben mare, restul secundare) e deliberată și funcționează bine.

## 6. Verificări suplimentare

- **RO/RU:** comutarea limbii funcționează în timpul fluxului (`s2-04`); suportul existent e intact (auditul nu a modificat codul de traduceri).
- **Consolă:** o singură eroare repetată — 404 `toy8.webp` (B6); zero alte erori JS în toate parcurgerile.
- **Stare/refresh:** progresul se păstrează corect între încărcări (recordul 9 vizibil la revenire) — fără pierderi observate.

## 7. Ce NU am putut verifica (limitele parcurgării AI)

1. **Timpi de percepție/citire reali** și emoțiile copiilor — e nevoie de teste cu 5–8 utilizatori reali (per `usability-test-plan`); timpii de aici sunt ai automatizării.
2. **Sunetul (sfx)** — browserul headless e pe mut; feedbackul audio rămâne neverificat.
3. **Touch real** — am simulat lățimea de 390px, nu gesturi pe ecran tactil.
4. **Fluxurile cu cont autentificat** (clasament, salvare în cloud) — parcurgerea s-a făcut pe profil oaspete, conform regulii „fără conturi reale"; regulile de acces pentru oaspete/cont au fost verificate separat prin teste (191 ✓).
5. **Celelalte jocuri gratuite** (Suma fulger, Citire rapidă, Perechi) — au mecanici proprii; „Calcul rapid" e reprezentativ pentru flux, nu pentru toate interfețele de joc.
6. **Cât de ușor înțeleg copiii mesajul „Ca oaspete: scorul rămâne doar pe acest telefon."** (are implicații GDPR — necesită testare cu utilizatori).

## 8. Strategie recomandată (propuneri pentru etapa următoare — necesită acord)

**Ipoteze de testat cu oameni reali:** (1) copiii se uită întâi în „Progres" după rezultat; (2) „record" și „rezultat" nu sunt sinonime evidente; (3) cardurile cu progres vizibil cresc reîntoarcerea.

**Remedieri propuse (în ordinea severității):**
1. **B1+B2:** în Progres — secțiune „Ultimele rezultate" (joc, nivel, scor, data) SAU/ȘI insigne de progres pe cardurile jocurilor (stele/record mic pe `HomeView`).
2. **B3+B4:** unificarea terminologiei („rezultat salvat") + buton „Vezi recordul" pe ecranul de final (către ecranul de nivel sau Progres).
3. **B6:** adăugarea `public/toy8.webp` sau corecția indexului în `HomeView.tsx:121` (reparație de 1 linie).
4. **B5:** butonul „înapoi" din Progres cu etichetă vizibilă (ca la hub-uri, `ScreenHeader`).

Niciuna dintre acestea nu a fost implementată în această etapă (**audit, fără modificări de cod**). Funcțiile existente și suportul RO/RU sunt intacte. **Nu s-a publicat nimic** (publicarea se face doar cu acord explicit).

---

## Anexă — dovezi (`audit-ui/ux/`)

- `jurnal.txt` / `s3-jurnal.txt` — jurnalele complete cu timpi
- `s1-01…06` — profil nou: acasă → alegere joc → nivel → prima întrebare → după rundă → rezultat
- `s1b-01…04` — același traseu la 390px
- `s2-01…04` — revenirea: acasă → Progres (fundătură) → record pe nivel → meniu limbă
- `s3-01…05` — rundă cu scor real: „Record nou!", revenire, „Record: 9" salvat
- `kb-ordine-focus.txt` — ordinea de focus (tastatură)
- `rezultate.json` — datele brute (log + erori consolă)
