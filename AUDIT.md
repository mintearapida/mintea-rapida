# Mintea Rapidă — audit tehnic și editorial

Bază: `mintearapida/mintea-rapida`, revizia `2dc0a784c40c7ed89b3160322bedd9360390a827`. Versiunea de lucru folosește Next.js App Router. Nu este un commit trimis în repository-ul public. Serverul online original este Supabase; schema și funcțiile din `supabase/` sunt referința examinată, nu o copie a datelor utilizatorilor.

## Ce s-a corectat

| Prioritate | Constatare | Acțiune și verificare |
| --- | --- | --- |
| P1 | SQL accepta 48 de jocuri din 49; `redball` lipsea. La citire, prima stea era la 30 în client, dar la 300 în SQL. | Am generat ambele funcții din catalogul și pragurile clientului. `catalog.test.ts` verifică identitatea textului generat în migrare și în schema de referință, nu executarea pe server. |
| P1 | Invitația din hash putea fi suprascrisă de restaurarea sesiunii. Clasamentul și testul deschise direct nu afișau nimic fără cont. | Am separat invitațiile de navigarea inițială. Vizitatorul vede conectarea, nu o pagină goală. |
| P1 | Timpul unui răspuns era aproximat la intervale de 100 ms. Revenirea din fundal putea adăuga timp ascuns. La miezul nopții se putea schimba setul de întrebări. | Măsurare la răspuns și la schimbarea vizibilității, blocare după răspuns, dată fixă până la finalul rundei. |
| P1 | Tipul `RoundPlan` cerea o proprietate inexistentă pentru schimbări invizibile. | Eliminată din contract; jocul păstrează schimbările vizibile. |
| P2 | Progresul afișa un număr de niveluri, dar bara măsura stele. Seria zilnică omitea numărul de zile. | Contor dinamic de niveluri și serie cu valoare și plural. Misiunile zilnice sunt distincte de quiz. |
| P2 | Titlurile și descrierile promiteau crearea unui cont gratuit deși utilizatorul primește date de acces. Căutarea nu folosea traducerile. | Metadate corectate, căutare RO/RU cu normalizare, explicații despre durata și evaluarea testului. |
| P2 | Pagina principală afișa permanent sărbători de iarnă, ascundea navigarea și cerea prea multe apăsări. | Navigare explicită, progres, acces direct la patru jocuri și quiz, ilustrații proprii, font local, stiluri pentru ecrane mici, mod întunecat și controale cu etichete. |

## Reproducere

- Node 22. Setează în mediul de build `NEXT_PUBLIC_SUPABASE_URL` și `NEXT_PUBLIC_SUPABASE_ANON_KEY` (doar cheia publică, niciodată cheia de serviciu). Fără ele rămân disponibile funcțiile locale pentru vizitatori. `DATABASE_URL` este folosit de infrastructura locală de sănătate a aplicației. Nu se migrează conturi între baze.
- `npx vitest run` — 14 suite, inclusiv generatoare de întrebări, duel, progres, traduceri statice, șah, dame, citire, provocări, cursuri, rute și catalog SQL. `npx next typegen`, `npm exec tsc -- --noEmit`, `npm run build` pentru integrare.
- `BASE_URL=http://localhost:3000 node scripts/smoke.mjs` cu aplicația pornită și bibliotecile Chromium instalate: verificare 1440/768/390/320 px, selecție nivel, navigare înapoi, rundă completă de quiz și persistență la revenire, deschiderea secțiunilor și a celor două rute protejate. Capturi în `/tmp/mr-*.jpg`.
- `npm audit --omit=dev`: fără alerte la verificare. Raportul complet include 13 alerte moderate în lanțurile instrumentelor de dezvoltare. Actualizările majore automate nu au fost forțate.

## Înainte de publicare

1. După modificări de catalog rulează `npx tsx scripts/sync-catalog.ts`. Testează `supabase/migrations/sync_game_catalog.sql` pe un mediu izolat înainte de aplicarea pe Supabase. Verifică scoruri la limita fiecărui prag, în special `read`, `pairs`, `redball`. Migrarea nu rescrie stelele istorice. Decide separat dacă acestea se recalculează. Nu s-au trimis comenzi către baza publică.
2. Validează cu două conturi de test autentificarea, sincronizarea, clasamentul și meciurile online. Nu au fost folosite conturi reale. Verifică recuperarea după pierderea conexiunii: `handleGameEnd` păstrează starea locală, dar trimiterea unui scor eșuat nu este reîncercată automat.
3. Istoricul provocării zilnice este local browserului. Pe dispozitive comune, evită să îl prezinți drept istoric sincronizat individual. Confirmă politica pentru copiii care împart dispozitivul înainte de a schimba modelul de stocare.
4. Verificările automate ale materialelor de lectură și ale dicționarului nu atestă exactitatea pedagogică a fiecărei întrebări sau echivalența tuturor traducerilor. Recomand revizie umană bilingvă și verificarea documentelor juridice de către operator înainte de lansare.
5. Publicarea necesită un mediu Next.js cu server, nu vechiul flux static GitHub Pages. Păstrează domeniul dacă vrei ca progresul local al vizitatorilor să rămână accesibil.
