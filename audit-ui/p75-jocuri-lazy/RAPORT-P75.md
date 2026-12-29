# P75 — Încărcarea modulelor de joc

## Starea inițială (verificată în cod și în build)
- Jocul era deja încărcat leneș: `SinglePlayerGame`, `CourseMath`, `BoardGames`, `DuelGame`, `ChallengeView`, `LeaderboardView`, `ProgressView`, `ReadingTest` sunt în `src/components/lazyScreens.tsx`.
- În schimb, `src/App.tsx` importa static toate ecranele: `GroupView`, `PickView`, `ResultView`, `ProgView`, `ParentReportView`, `ParentCodeView`, `ReadTestView`, `LbView`, `ChessView`. Toate ajungeau în pachetul inițial, chiar dacă pe pagina de start nu sunt folosite.
- Chunk-ul `1pnehlr…` (textele pentru șah și dame, teste, cursuri) și alte chunk-uri de la primul val conțin aceste ecrane.

## Ce s-a schimbat
- `src/components/lazyScreens.tsx`: 9 ecrane noi încărcate la cerere (`GroupView`, `PickView`, `ResultView`, `ProgView`, `ParentReportView`, `ParentCodeView`, `ReadTestView`, `LbView`, `ChessView`), cu același `lazyScreen()` și același fallback „Se încarcă…”.
- `src/App.tsx`: importurile acestor 9 ecrane vin din `lazyScreens`. Nicio logică de rutare sau de randare nu s-a schimbat.
- Rămân statice: `HomeView`, `GamesHubView`, `TestsHubView`, `CoursesHubView`, `LoadingView`, `LoginView`, `GameView` (și `Client.tsx` nu s-a atins).

## Compararea JavaScript inițial (Slow 4G + CPU 4x, `audit-ui/p71-buget/masoara.cjs`)
| Rută | Scripturi înainte (transfer / sursă) | După | Scripturi după |
|---|---|---|---|
| `/` | 361,5 KB / 1193 KB, 14 | **345,2 KB / 1135 KB**, 14 | |
| `/jocuri` | 361,5 / 1193 | 345,2 / 1135 | |
| `/progres` | 368,8 / 1221, 15 | 354,3 / 1165, 16 | |
| `/calcul-rapid` (direct) | 361,5 / 1193, 14 | 350,3 / 1147, 15 | |

Câștig real, dar mic: −16 KB transfer pe `/` (−4,5 %), −58 KB sursă. Restul JavaScript-ului inițial e React, Supabase (`0r2vm…`, folosit la boot pentru sesiune), dicționarul de traduceri (`translations.ts`) și constantele jocurilor. Nu sunt module de joc. Reducerea lor ar cere o schimbare de arhitectură (de exemplu, Supabase lazy), ceea ce atinge bootul și autentificarea. Nu am făcut-o.

## Prima intrare și revenirea în joc (`audit-ui/p71-buget/intrari-joc.cjs`)
| Pas | JS nou | Scripturi noi | Observație |
|---|---|---|---|
| Vizită rece pe `/` | 345,2 KB | 14 | |
| `/jocuri` (din aplicație) | 0 KB | 0 | |
| Intrare în „Calcul rapid” (prima dată) | **9 KB** | 2 | modulul jocului se încarcă la prima intrare |
| Înapoi din joc | 0 KB | 0 | |
| Revenire în „Calcul rapid” | **0 KB** | 0 | din cache |
| `/progres` (încărcare completă de pagină) | 16 scripturi | 16 | Nu e intrare din aplicație. Vezi limitările. |

## Verificarea ecranelor mutate (`audit-ui/p71-buget/ecrane-lazy.cjs`)
- RO și RU, 390 px, fără erori în consolă, pentru `/progres`, `/clasament`, `/cont`, `/parinte`, `/teste`, `/calcul-rapid`, `/sah`, `/duelul-mintii`. Toate se randează, fără „Se încarcă…” blocat.
- `vitest`: 80 de fișiere, 557 de teste trec. `eslint` pe fișierele modificate: fără erori. `tsc --noEmit`: OK.

## Ce nu s-a putut verifica
- Intrarea în `ProgView`, `LbView`, `ChessView` și `ParentReportView` **din aplicație**, pentru un utilizator autentificat. Sandbox-ul nu are cont. Pentru oaspeți, `/clasament`, `/sah` și `/duelul-mintii` afișează conectarea, comportamentul existent. Verificarea prin import dinamic e compilată, dar nu parcursă pe ecran de utilizator autentificat.
- Pagina de progres nu a fost măsurată ca intrare din aplicație. Măsurătoarea a folosit încărcare completă de pagină.
- Date reale de utilizatori (p75). Măsurătorile sunt de laborator.
- Revenirea în fiecare joc a fost verificată pe „Calcul rapid”. Celelalte jocuri nu au fost parcurse separat.
