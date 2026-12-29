# P31–P50 — raport de lucru (nepublicat)

Verificare generală: vitest 78 fișiere / 551 teste OK; `tsc` OK; `eslint` 0 erori (3 avertismente existente);
`npm run build` OK; smoke în browser la 360×740 și 1366×768 (/, /jocuri, /cursuri, /progres: 200, fără erori în consolă).
Smoke: `audit-ui/p31-50-smoke/smoke.mjs`.

| Prompt | Ce s-a schimbat (fișiere principale) | Dovezi | Neverificat |
|---|---|---|---|
| P31 Homepage | nimic (bannerul e deja bun) | `audit-ui/p31-banner/` | — |
| P32 Arhitectura informației | `HomeView.tsx`, `dashboard.css` | `homeView.test.tsx` 6/6 | — |
| P33 Descoperire | `GamesHubView.tsx` | `p33-catalog.test.tsx` 2/2 | — |
| P34 Alegerea nivelului | `PickView.tsx`, `ActivityCard.tsx` | `p34-selectia-nivelului.test.tsx` 4/4 | tastatură în browser |
| P35 Stare | `courseMath.ts`, `CourseMath.tsx` | `courseMath.test.ts` | reîncărcare în browser |
| P36 Navigare | `useApp.tsx` (gardă popstate) | browser: `audit-ui/p36-navigare/` | — |
| P37 Cont | `ProgressView.tsx` (Sunet, temă și limbă) | `p37-cont-preferinte.test.tsx` 6/6 | reîncărcare, deconectare în browser |
| P38 Vizualizare | `progress.ts`, `charts.ts`, `ProgressView.tsx` | `p38-*` 9/9 | — |
| P39 Legături familie | `ParentReportView.tsx`, `ParentCodeView.tsx` | `p39-legaturi-familie.test.tsx` | — |
| P40 Încărcare | `LoadingView.tsx`, `useApp.tsx` | `p40-incarcare.test.tsx` 10/10 | offline/reconectare reală în browser |
| P41 Demonstrație | `gameRules.ts`, `RulesModal.tsx` | `p41-demonstratie.test.tsx` 6/6 | — |
| P42 Interfață joc | `SinglePlayerGame.tsx` | tsc, eslint | întrebări lungi, salt de scor în browser |
| P43 Cronometru | `quizClock.ts`, `LightningQuiz.tsx` | `p43-quizClock.test.ts` 9/9 | pierdere de focus în browser |
| P44 Scriere pedagogică | `courseMathContent.ts`: 7 indicii rescrise (nu mai dau răspunsul), 15 indicii noi de scădere | `p44-indicii-scadere.test.ts` 38/38 (cu courseMath) | — |
| P45 Feedback | `courseMath.ts` (`applyPick`), `CourseMath.tsx` | `p45-cale-raspuns.test.ts` 7/7 | — |
| P46 Echilibrare | nimic în joc (niciun record/nivel schimbat) | `audit-ui/p46-echilibrare/RAPORT-P46.md`, `simulare.json` | timpul real nu e măsurat |
| P47 Citire | `ReadingTest.tsx`: text în `rem` (se mărește cu „text mare”), cronometru separat, notă la calcul | `p47-citire.test.ts` 6/6 | — |
| P48 Șah | `chess.ts` (`chessTapDecision`), `BoardGames.tsx` (Escape, etichete), `globals.css` (marcaje) | `p48-tabla-sah.test.ts` 10/10 | tastatură și touch în browser |
| P49 Multiplayer | nimic în cod (verificare) | `audit-ui/p49-multiplayer/RAPORT-P49.md`, `p49-duel-doua-sesiuni.test.ts` 14/14 | duel online cu 2 conturi |
| P50 Rezultat | `ResultView.tsx`: recapitulare, „Alt joc” distinct de „Joacă din nou” | `p50-recapitulare-rezultat.test.tsx` | — |

## Probleme găsite, nerezolvate (necesită decizie)
1. **`supabase/functions-online.sql` din repo este învechit.** Baza live (verificată doar la citire) se potrivește cu clientul `DuelGame.tsx` (`duel_get`, `duel_answer(gid, idx)`, `bg_move`). Recomandare: exportăm funcțiile live în repo. Detalii în `audit-ui/p49-multiplayer/RAPORT-P49.md`.
2. **Retry în CourseMath** resetează `revealed` în UI, iar funcția pură îl păstrează. Nu dă puncte în plus (`attempted` rămâne adevărat), dar comportamentul diferă; de ales un singur comportament.
3. **P50 scor vs. clasament**: pentru utilizatorii conectați scorul merge în clasamentul jocului și nivelului (`sendOrQueue('score')`). Textul de pe ecran spune asta.

## Nu s-a publicat
Nu s-a făcut merge, nu s-a făcut deploy. Așteptăm acordul explicit.
