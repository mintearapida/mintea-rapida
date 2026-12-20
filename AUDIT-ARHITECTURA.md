# Audit de arhitectură — tranziții ecran, stare și duplicări

**Etapă:** Audit și strategie · **Metodă:** Architecture Review (flux boot → ecrane → stare → ieșiri)
**Rază:** `src/app/Client.tsx`, `src/App.tsx`, `src/useApp.tsx`, `src/appTypes.ts`, `src/lib/routeData.ts`, toate fișierele `src/screens/`, `src/components/lazyScreens.tsx`, componentele atinse de ecrane.
**Data:** 2026-12-20 · **Rază git:** `arena/951b62ea-mintea-rapida` (bază `6581c1a` = main cu PR #40).
**Stare verificată înainte:** `npx vitest run` 17 fișiere / 167 teste verzi; `npm run typecheck` 0 erori; `npm run lint` 0 probleme. Fără modificări de cod în această etapă — funcțiile existente și suportul RO/RU rămân neschimbate.

---

## 1. Fluxul de boot (Client.tsx → useApp)

```
Client.tsx („use client")
  ├─ loading fallback: lockup brand două culori (tr('Mintea Rapidă'))
  ├─ dynamic import App (ssr:false) în ErrorBoundary
  └─ App() → useApp()
       ├─ view inițial = 'loading' → LoadingView
       ├─ getSession() Supabase → loadUserProfile()  [ramura CU SESIUNE]
       │     me + best/wk din RPC my_scores + progress per userId
       ├─ (eșec/fără sesiune) → rămâne oaspete, best = loadGuest()  [ramura FĂRĂ CONT]
       ├─ parsePath(location.pathname) → setView(boot.view) sau 'home'
       ├─ hash: #/provocare/<cod> | #/rezultat/<cod> → 'challenge' (duel/rezultat primit)
       └─ sincronizare URL ↔ stare (pushState la navigare, replaceState în ecran; popstate)
```

Dovezi: `src/app/Client.tsx` (boot + lockup), `src/useApp.tsx:210-243` (restaurare sesiune + boot URL), `src/useApp.tsx:153-180` (hash duel), `src/useApp.tsx:248-305` (sync URL + popstate + meta), `src/lib/routeData.ts` (`parsePath`, `pathForState`, `metaFor`).

---

## 2. Tabelul ecran → intrare → componente → ieșire

Convenții: **O** = oaspete (fără cont), **S** = sesiune (cont). ⚡ = code-split (`lazyScreens`).

| # | Ecran (fișier) | `ViewName` | Intrare (de unde / acțiune) | Componente randate | Ieșiri (încotro) | O / S |
|---|---|---|---|---|---|---|
| 1 | `LoadingView.tsx` | `loading` | boot (starea inițială din `useApp`) | lockup brand (tr) | → `home` (după `getSession` + `parsePath`) | O=S |
| 2 | `HomeView.tsx` | `home` | boot implicit, deconectare, „Acasă", înapoi din hub-uri/legale, `/` | topbar+brand, meniu utilizator, card provocare (inline), căutare jocuri, grilă `openPick`, CTA clasament, `FooterLinks` | `games`, `tests`, `cursuri`, `prog`, `challenge`, `pick` (jocuri gratuite), `lb`→`openLeaderboard`, `login` (meniu), `terms/privacy/report` | O: meniu „Conectare", `openLogin`; S: nume+avatar, „Deconectare" |
| 3 | `GamesHubView.tsx` | `games` | `go("games")` din Home, „Alt nivel"/„Jocuri" din rezultat, `quickWorkout` final, `/jocuri` | `GameCard`, grile GAMES/GROUPS, căutare, misiuni zilnice, CTA antrenament rapid, CTA WhatsApp | `home`, `grp` (`openGroup`), `pick` (`openPick`), `prog`, `game` (`startGame` antrenament rapid) | O: doar FREE_IDS active + lacăte + „vezi lista"; S: toate jocurile, favorite, căutare |
| 4 | `GroupView.tsx` | `grp` | `openGroup` din GamesHub, ieșire din șah/dame/duel (`setActiveGroupId('online')`), `/jocuri/<grup>` | `GameCard` (jocurile grupului), CTA WhatsApp | `games`, `pick` (`openPick`), `login` (`openLogin` la jocuri blocate) | O: jocuri blocate → login; S: liber |
| 5 | `PickView.tsx` | `pick` | `openPick` (Home/GamesHub/Group), `parsePath` joc ne-gratuit (`/slug`), „Alt nivel" din rezultat/„Înapoi" din joc | carduri nivel (`level-btn`), stele/recorduri, favorite | `game` (`startGame`), `grp`, `games` | O: `startGame` la joc ne-gratuit → `login` (LOCKMSG); S: liber |
| 6 | `GameView.tsx` | `game` | `startGame` (Pick, Result „Din nou", Prog, quick-workout), boot direct `/slug/nivel` (doar jocuri gratuite), `parsePath` | ⚡`SinglePlayerGame` (→ `gameModes/*`, `ChoiceView`) | `res` (`handleGameEnd`), `pick` („Alt nivel"), `games` (quick-workout), restart (`startGame`) | O: doar jocuri gratuite; S: toate |
| 7 | `ResultView.tsx` | `res` | `handleGameEnd` (din SinglePlayerGame) | `ConfettiBurst`, pastile („Record nou!"), stele, insignă/ misiuni, CTA-uri | `game` (`startGame` „Din nou"/„Mediu"), `pick`, `games`, `prog`, `home`; quick-workout → `continueQuickWorkout` | O=S; O vede „Ca oaspete: scorul rămâne doar pe acest telefon." |
| 8 | `ProgView.tsx` | `prog` | `go("prog")` din Home, „Progres" din GamesHub/Result, `/progres` | ⚡`ProgressView` (grafice, insignă, preferințe) | `home`, `game` (`startGame` la reluarea favoritelor) | O: statistici locale; S: idem + sincronizate la submit |
| 9 | `TestsHubView.tsx` | `tests` | meniul Home, `/teste` | teste (carduri), CTA WhatsApp | `home`, `readtest` (gated), `login` | O: test citire → `login` (READING_LOCKMSG); S: liber |
| 10 | `ReadTestView.tsx` | `readtest` | `setView("readtest")` din TestsHub (doar `me`), `/test-citire` | ⚡`ReadingTest` (cronometru, pasaje) | `tests` (înapoi), `handleReadingResult` → progres/insigne | **Doar S** — App randează `LoginView` în locul lui pentru O |
| 11 | `CoursesHubView.tsx` | `cursuri` | meniul Home, `/cursuri` | ⚡`CourseMath` (lecții ilustrate), CTA WhatsApp, `FooterLinks` | `home`, `terms/privacy/report` | O=S (conținut gratuit) |
| 12 | `LbView.tsx` | `lb` | `openLeaderboard` din Home, `/clasament` | ⚡`LeaderboardView` (selector joc/nivel, anonimizare) | `home` (înapoi); schimbare `lbGame/lbLevel` (stare, nu view) | **Doar S** — App randează `LoginView` pentru O; numele celorlalți = pseudonim stabil |
| 13 | `LoginView.tsx` | `login` | `openLogin` (orice poartă), App când O cere `readtest`/`lb`, `/cont` | formular (utilizator/parolă, `BrainMascot`), `LangToggle`, `ThemeToggle`, `FooterLinks` | `home` (succes/înapoi), `terms/privacy/report` | O=S (autentificare: `username+MAIL_DOMAIN` → `signInWithPassword`) |
| 14 | `ChessView.tsx` | `chess` / `dame` | `openPick('chess'/'dame')` (doar S), boot `/sah`, `/dame` | ⚡`BoardGames` (lecții, bot, online) | `grp` (ieșire, grup `online`), `handleSpecialWin` (insigne+toast) | O: poarta `openPick` cere cont, **dar boot-ul pe URL nu** (vezi §6); online → `onRequireLogin` dacă `sb` lipsește |

### Vederi fără fișier propriu în `src/screens`

| `ViewName` | Componentă | Intrare | Ieșiri | O / S |
|---|---|---|---|---|
| `duel` | ⚡`DuelGame` | `openPick('duel')` (doar S), boot `/duelul-mintii` | `grp`(`online`) via `onExitToOnline`, `onRequireLogin`, `handleSpecialWin` | ca șahul: poarta UI cere cont; căutarea online cere `sb` |
| `challenge` | ⚡`ChallengeView` (+`LightningQuiz`) | card Home, hash `#/provocare/<cod>`, `#/rezultat/<cod>`, `/provocarea-zilei` | `home` (×5 `setView('home')`), `clearIncoming` (închide invitația) | O=S (provocarea zilei e gratuită; nume din `me?.name` sau „Tu") |
| `terms` / `privacy` / `report` | `TermsPage` / `PrivacyPage` / `ReportPage` (`components/LegalPages.tsx`) | `FooterLinks`, legături încrucișate | `home`, între ele | O=S |

---

## 3. Clasificarea completă a `src/screens`

| Fișier | Rol | Clasificare |
|---|---|---|
| `LoadingView.tsx` | ecran de boot (brand, fără acțiuni) | **ecran de boot** |
| `HomeView.tsx` | landing + hub principal + topbar + căutare + meniu utilizator | **ecran compus** (cel mai mare, 340 rd.) |
| `GamesHubView.tsx` | catalog jocuri + misiuni + căutare + antrenament rapid | **magistrală compusă** |
| `GroupView.tsx` | listă jocuri per grup | **listă** |
| `PickView.tsx` | alegere nivel (stele/recorduri/favorite) | **selector** |
| `GameView.tsx` | adaptor `api` → `SinglePlayerGame` (remontare pe `key`) | **ecran subțire (wrapper)** |
| `ResultView.tsx` | rezultat rundă + record + insigne + CTA-uri | **ecran compus** |
| `ProgView.tsx` | adaptor → `ProgressView` | **ecran subțire (wrapper)** |
| `TestsHubView.tsx` | magistrală teste (citire gated) | **magistrală** |
| `ReadTestView.tsx` | adaptor → `ReadingTest` (doar cont) | **ecran subțire (wrapper)** |
| `CoursesHubView.tsx` | magistrală cursuri + încorporează `CourseMath` | **magistrală + player** |
| `LbView.tsx` | adaptor → `LeaderboardView` (doar cont) | **ecran subțire (wrapper)** |
| `LoginView.tsx` | formular autentificare | **formular** |
| `ChessView.tsx` | adaptor → `BoardGames` (view `chess` SAU `dame`) | **ecran subțire (wrapper)** |
| `useDayKey.ts` | hook: cheia zilei pentru Home | **hook** (nu e ecran) |
| `__tests__/homeView.test.tsx` | teste HomeView | **test** |
| `__tests__/loadingView.test.tsx` | teste lockup RO/RU | **test** |
| `__tests__/useDayKey.test.tsx` | teste hook | **test** |

Total: **14 ecrane clasificate** + 1 hook + 3 fișiere de test = toate fișierele din `src/screens`.

---

## 4. Componente duplicate (și aproape-duplicate)

| # | Ce se repetă | Unde | Proprietarul logicii | Observație |
|---|---|---|---|---|
| D1 | **`ChallengeCard` (card erou „Provocarea zilei")** | `components/ChallengeCard.tsx` — **orfan** (niciun importator; apare doar într-un comentariu din `translations.ts:930`) vs versiunea **inline** din `HomeView.tsx:~240-252` | HomeView (inline) | Componenta e moartă; logica (stare zi + lansare challenge) a fost încorporată în HomeView → se pot șterge/uni |
| D2 | **Lockup brand două culori** (split `lastIndexOf(' ')` + `<em>`) | `app/Client.tsx` (boot), `screens/LoadingView.tsx`, `screens/HomeView.tsx:117-131` | fiecare își calculează singur | Aceeași logică ×3; un helper comun `BrandLockup` ar reduce la 1 |
| D3 | **Helper bilingv inline** `(ro, ru) => …` | `HomeView.tsx:77` (`txt`), `TestsHubView.tsx:9` (`text`) | local, per ecran | Dublură între ele; restul aplicației folosește `tr()` din `lib/i18n` |
| D4 | **CTA WhatsApp (acces conturi)** | `GamesHubView`, `GroupView`, `TestsHubView`, `CoursesHubView`, `LoginView`, `LegalPages` (toate cu `WA_ACCESS_URL` + iconiță `MessageCircle`) | fiecare ecran își scrie markup-ul | Aceeași acțiune, 6 implementări de markup |
| D5 | **Carduri de nivel (`level-btn`)** | `PickView.tsx` (stele/recorduri) vs `BoardGames.tsx` botmenu (culoare piese) | CSS comun în `globals.css`, markup separat | Aceeași clasă/gramatică vizuală, două componente |
| D6 | **Butoane de opțiune cu feedback (`opt-btn` is-ok/is-bad)** | `gameModes/shared.tsx` (`ChoiceView`) vs `LightningQuiz.tsx` | styling unificat în CSS (audit D7), logica separată | Acceptat ca „surori": interacțiuni diferite (tastatură/sondă), dar geometria e duplicată în markup |
| D7 | **Chrome repetat pe hub-uri** (buton „înapoi" `ArrowLeft` + titlu + combinații `ThemeToggle`/`LangToggle`/`FooterLinks`) | `GamesHubView`, `GroupView`, `TestsHubView`, `CoursesHubView`, `PickView`, `LoginView`, `ProgView`, `LbView`, `ReadTestView` | fiecare ecran | Nu e o componentă duplicată propriu-zis, ci un șablon re-scris; un `<HubHeader>`/`<ScreenScaffold>` ar unifica |

Neduplicate (comune, corect): `GameCard`, `Glyph/Emoji/GameIcon`, `FooterLinks`, `Mascot` (`BrainMascot`, `ConfettiBurst`), `LangToggle`, `ThemeToggle`, `lazyScreens` (8 wrapper-e Suspense), `ChoiceView`, `timebar` (CSS comun).

---

## 5. Proprietarul stării

| Domeniu de stare | Proprietar | Persistență | Consumatori |
|---|---|---|---|
| `view`, `activeGameId/Level/GroupId`, `playNonce`, `result`, `resLocked`, `lbGame/lbLevel`, `search`, formular login, `toastBadge`, `waking`, `quickWorkout`, `launchDaily`, `incomingDuel/Result` | **`useApp` (AppApi)** — unicul hook de stare al aplicației | memorie (React) | toate ecranele (prin `api`) |
| `me` (profil) | **`useApp`** peste **Supabase** (`auth.getSession`, `profiles`, RPC `my_scores`) | sesiune server | App (porți O/S), ecrane |
| `best` (recorduri), `wk` (săptămânal) | **`useApp`**; sursă: `lib/storage` `mr_guest` (O) SAU RPC `my_scores`/`submit_score` (S) | localStorage / server | PickView, ResultView, GameCard, ProgView |
| `progress` (stele, insigne, misiuni, favorite, zile active) | **`useApp`** peste **`lib/progress`** (`loadProgress/saveProgress`) | localStorage (`me?.id ?? null`) | GamesHub, ProgView, ResultView, HomeView |
| `challengeData` (provocarea zilei) | **`useApp`** peste **`lib/dailyChallenge`** | localStorage | HomeView, ChallengeView |
| `duelStats` | **`useApp`** peste **`lib/duel`** | localStorage | ChallengeView (rezultate duel) |
| `prefs` (countdown, accesibilitate, sunet, vibrații) | **`useApp`** peste **`lib/progress` `loadPrefs/savePrefs`** + `sfx` (module) | localStorage | ProgView, GameView |
| limba (`lang`) | **modul `lib/i18n`** (`useSyncExternalStore`, cheie `mr_lang`) | localStorage | tot (via `tr`) |
| stare de joc (ronde, ceasuri, sesiuni bot/online, focus) | **stare locală** în `SinglePlayerGame`, `BoardGames`, `DuelGame`, `ChallengeView`, `gameModes/*` | memorie | doar jocul respectiv |
| stare de interfațiță locală (meniuri deschise, hover) | **stare locală** în ecrane (`HomeView` meniu etc.) | memorie | ecranul |

Observație de arhitectură: **`useApp` e proprietarul central corect** (o singură sursă de adevăr pentru navigație + date), cu module de persistență separate pe domeniu. Ecranele-subțire (`GameView`, `LbView`, `ProgView`, `ReadTestView`, `ChessView`) sunt adaptoare curate.

---

## 6. Ramurile fără cont (O) vs cu sesiune (S)

| Poartă | Unde | Comportament |
|---|---|---|
| Jocuri din afara `FREE_IDS` (`calc`, `flash`, `read`, `pairs`) | `useApp.openPick`/`startGame` (`!me && !isFreeGame` → `openLogin(LOCKMSG)`) | O vede doar 4 jocuri active; restul → login |
| Clasament | `openLeaderboard` + App (`view==='lb' && me`) | O → `LoginView` în locul lui `LbView` |
| Test citire | TestsHub (`READING_LOCKMSG`) + App (`view==='readtest' && me`) | O → `LoginView` |
| Șah/dame/duel — mod online | `BoardGames.startOnline` / `DuelGame.startSearch` → `onRequireLogin` dacă `sb` lipsește | conexiune la bază obligatorie |
| Șah/dame/duel — **boot pe URL** | `parsePath` întoarce direct `chess`/`dame`/`duel` (`/sah`, `/dame`, `/duelul-mintii`) fără verificare `me` | ⚠️ **inconsistență**: O ajunge prin URL unde butoanele UI cer cont (vezi §7-F1) |
| Rezultate/recorduri | `handleGameEnd`: O → `saveGuest` (localStorage, „rămâne doar pe acest telefon"); S → RPC `submit_score` | ambele trec prin `applyRoundProgress` |
| Antrenament rapid | `startQuickWorkout`: O → `['calc','flash','read']`; S → `['calc','odd','green']` | seturi diferite de jocuri |
| Provocarea zilei / duel pe link | `challenge` — accesibil oricui (`me?.name || 'Tu'`) | O joacă, dar rezultatul rămâne local |
| Clasament (afișaj) | `LeaderboardView.shownName` | ceilalți jucători apar ca „Jucător NN" (protecția minorilor) |
| Favorite/stele maxime | `favoriteGames` filtrat `me || isFreeGame`; `maxStars` diferă O/S | coerent cu porțile |

---

## 7. Observații (riscuri / oportunități — fără remediere în această etapă)

- **F1 — Poarta de URL ≠ poarta de UI (șah/dame/duel):** `parsePath` (`routeData.ts`) trimite direct în `chess`/`dame`/`duel`, în timp ce `openPick` cere cont. Un oaspete poate juca bot pe `/sah` direct, dar nu prin buton. De decis: fie poarta se mută în componentă (acoperă și URL-ul), fie jocurile devin libere și la buton. *(Neschimbat intenționat — decizie de produs.)*
- **D1 — `ChallengeCard` orfană** + versiune inline în HomeView: de șters sau de reutilizat la revenirea în ecran (include teste? — nu există pentru ea).
- **D3 — helperi bilingvi inline** (`txt`/`text`) riscă să producă șiruri netraduse în RU (nu trec prin dicționarul `translations.ts`).
- **useApp e foarte lat** (~60 de câmpuri returnate): funcționează (tip derivat `AppApi`), dar la creștere se poate împărți pe domenii (navigație / profil / progres).
- **Șabloane de chrome repetate** (D4, D7): candidați la componente comune la o refactorizare viitoare, fără impact asupra comportamentului.

---

## 8. Ce nu am putut verifica

| Item | Motiv |
|---|---|
| Comportamentul real al Supabase (sesiune, RPC `my_scores`/`submit_score`, realtime la duel) | datele de producție nu sunt accesibile din sandbox; porțile au fost verificate static (cod + tipuri) |
| Cum se comportă `sb = null` (fără `NEXT_PUBLIC_SUPABASE_URL`) în runtime | doar citit în cod (`net`, `subscribeWake`, `if (!sb)`); nu am rulat o build-ui fără variabile |
| Prerender-ul pentru boți (`scripts/prerender.mjs`) vs aplicația client | nu am re-rulat generarea paginilor statice în această etapă |
| Viteza reală de boot pe mobil / comportamentul lazy la rețea slabă | necesită dispozitiv real; fallback-urile Suspense sunt verificate doar în cod |
| Intenția de produs pentru F1 (cont obligatoriu sau nu la șah/dame) | e decizie de produs, nu tehnică |
| Istoricul `ChallengeCard` (de ce a fost abandonată) | doar semne statice (comentariu în `translations.ts`); nu există note în istoricul din sandbox |

---

## 9. Fișiere vizate (lectură, fără modificări)

`src/app/Client.tsx`, `src/App.tsx`, `src/useApp.tsx`, `src/appTypes.ts`, `src/lib/routeData.ts`, `src/lib/constants.ts` (porți), `src/lib/storage.ts`, `src/lib/i18n.tsx`, toate `src/screens/*.tsx` + `useDayKey.ts` + `__tests__/`, `src/components/lazyScreens.tsx`, `ChallengeCard.tsx`, `ChallengeView.tsx`, `DuelGame.tsx`, `BoardGames.tsx`, `LeaderboardView.tsx`, `ReadingTest.tsx`, `gameModes/shared.tsx`, `LegalPages.tsx`, `GameCard.tsx`, `Mascot.tsx`.

**Modificări de cod în această etapă: zero** (audit pur). Verificarea stării (167 teste / typecheck / lint) a fost repetată și e verde.
