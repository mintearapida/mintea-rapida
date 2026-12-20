# RAPORT FINAL DE IMPLEMENTARE — rezolvarea problemelor din AUDIT-UI

**Dată:** 2026-12-19 · **Branch:** `arena/8806fa9a-mintea-rapida` (bazat pe `fb48d8b`) · **Modificări:** 12 fișiere sursă, +172/−59 linii
**Rezultat:** toate cele 9 constatări ale auditului (D1–D9) + 2 probleme noi descoperite în implementare sunt **rezolvate și verificate vizual**, cu re-audit complet (16 capturi „după"). Interfața e funcțională, testele 17/17 fișiere verzi, fără probleme noi introduse.

> ⚠️ **Stare publicare:** totul este commit-uit pe branchul de lucru. PR/merge/deploy se fac **numai** la cererea explicită „dă-i merge" (convenția proiectului).

---

## 1. Ordinea de rezolvare aleasă (dependențe întâi)

| Etapă | Ce | De ce în ordinea asta |
|---|---|---|
| A | Tokenuri `--start-*` + limbajul de culoare (D1, D2, D7) | Fundația cromatică; restul o folosesc |
| B | Feedback + geometrie răspunsuri (D3, D4) | `globals.css` + ambele componente odată (o singură sursă) |
| C | Containere + centraj (D5, D6) | `App.tsx` depinde de finalizarea stilurilor din A/B |
| D | Identitate + bară unificată (D8, D9) | Independente, dar folosesc tokenurile din A |
| E | Probleme noi descoperite (regula 8) | După stabilizarea celor de mai sus |
| F | Re-audit + teste complete | Verificarea finală obligatorie |

## 2. Problemele auditului — stare, modificări, dovezi

### ✅ D1 — „Din nou" violet în loc de galbenul de start
- **Modificări:** tokenuri noi `--start-1/--start-2/--start-lip/--start-ink` (`globals.css`, `:root`); clasă nouă `.toy-start`; `.landing .launch` refactorizat pe aceleași tokenuri (unic proprietar al culorii); `ResultView.tsx` — „Din nou" și „Următorul joc" (quick-workout) → `toy-start`.
- **Dovadă:** `audit-ui/dupa/result-390.png`, `result-1440.png`, `result-dark-390.png` — buton galben identic cu „Începe provocarea" de pe home; funcționează și în tema întunecată.

### ✅ D2 — Pastila „Record nou!" în galbenul rezervat startului
- **Modificări:** `ResultView.tsx` — pastila a trecut pe limbajul neutru al chip-ului de record (`--h-f2f9ff` / `--h-cfe8f8`).
- **Dovadă:** captura `audit-ui/capturi` după prima trecere + codul; în capturile finale „Record nou!" apare doar la runde record (a se vedea nota §6).

### ✅ D3 — Feedback doar prin culoare în fluxul de joc
- **Modificări:** `gameModes/shared.tsx` (ChoiceView) — glife `<Glyph name="check">` / `<Glyph name="multiply">` în buton; `globals.css` — `.opt-btn.is-ok/.is-bad` pe nuanțele pale cu contur saturat (limbajul LightningQuiz din ghidul V2.0).
- **Dovadă:** `audit-ui/dupa/feedback-390.png` / `feedback-1440.png` — verde/roșu pal + ✓/✗.

### ✅ D4 — Geometrie diferită a variantelor (jocuri vs provocare)
- **Modificări:** `LightningQuiz.tsx` adoptă clasele comune `toy-btn opt-btn is-ok/is-bad` (a renunțat la stilurile inline duplicat); geometria e acum definită o singură dată în `globals.css`.
- **Dovadă:** `audit-ui/dupa/challenge-390.png` + `play-390.png` — aceeași „sticlă" de butoane.

### ✅ D5 — Patru lățimi de conținut (1140 → 1080 → 780 → 640)
- **Modificări:** `App.tsx` — shell-uri pe două scări: `.hub-shell` (1140px, cât `.wrap` din home) și `.game-shell` (780px, pentru pick/joc/rezultat/șah/dame/duel/provocare/test-citire); `GameView.tsx` — eliminat containerul redundant; `ResultView.tsx` — eliminat `max-w-[640px]`.
- **Dovadă:** `pick-1440.png`, `play-1440.png`, `result-1440.png` — aceeași coloană (muchii aliniate la x≈330–1110), zero salturi laterale.

### ✅ D6 — Spațiu mort sub conținut (desktop și mobil)
- **Modificări:** `.game-shell` — `min-height: 85vh` + centraj vertical (`justify-content: safe center`, care degradează elegant la overflow — ecranele înalte precum rezultatul pe mobil rămân de sus).
- **Dovadă:** `play-1440.png` (blocul e acum pe centru), `pick-1440.png`, `result-390.png`.

### ✅ D7 — Scor final roșu (culoarea greșelii)
- **Modificări:** `ResultView.tsx` — scorul pe `--h-253358` (bleumarinul de titlu), decuplat de sistemul de accent remapabil `--h-e23b48`.
- **Dovadă:** `result-390/1440/dark` — scor bleumarin (respectiv deschis pe temă întunecată, variabila se adaptează).

### ✅ D8 — Wordmark de boot monocrom
- **Modificări:** `LoadingView.tsx` — lockup în două culori (`Mintea` text + `Rapidă` accent), cu ultimul cuvânt accentuat (funcționează și pentru brandul RU „Быстрый Ум"); `Client.tsx` (shell-ul de boot) la fel; `dashboard.css` — `.loading-brand` pe `--ttype` adaptiv + `em` violet.
- **Dovadă:** `loading-390/1440.png`; **test unitar nou** `src/screens/__tests__/loadingView.test.tsx` (2 teste: RO + RU).

### ✅ D9 — Două idiome de bară de timp/progres
- **Modificări:** clase comune `.timebar-track/.timebar-fill` (`is-mid`/`is-low`/`is-progress`) în `globals.css`; `LightningQuiz.tsx`, `SinglePlayerGame.tsx` și bara de progres a antrenamentului din `ResultView.tsx` le folosesc — o singură semantică (verde → chihlimbar → roșu; albastru pentru progres), un singur set de geometrie.
- **Dovadă:** `feedback-390.png`, `play-1440.png` (bară verde pe pistă), `result-1440.png`.

### ✅ Observație de flux — LoadingView doar la boot
- **Ancheta:** `startGame()` trece direct `pick → game` (`useApp.tsx`); ecranul de așteptare real între ecrane este fallbackul Suspense „Se încarcă…" din `lazyScreens.tsx`, deja funcțional. **Decizie:** păstrat ca atare (adaugarea unei întârzieri artificiale ar degrada experiența) — confirmat și documentat.

## 3. Probleme NOI descoperite și rezolvate în implementare (regula 8)

1. **„Joacă provocarea" nu purta limbajul de start** (`ChallengeView.tsx`) — butonul pornea runda în accentul violet/remapat (roșu în cod, violet la randare). Aceeași acțiune ca „Începe provocarea" de pe home → trecut pe `.toy-start` (galben). Dovadă: `audit-ui/dupa/challenge-390.png`.
2. **Cache de build CSS înșelător (Turbopack)** — prima rulare de re-audit a servit un bundle CSS vechi cu JS nou (clasele `toy-start`/`timebar` lipseau la randare). **Rezolvat:** rebuild curat (`rm -rf .next && npm run build`) + verificarea conținutului bundle-ului servit (`grep toy-start` în chunkul CSS) înainte de capturi. Toate capturile finale provin din buildul curat verificat.

## 4. Re-audit — rezultate (16 capturi „după" în `audit-ui/dupa/`)

Setul „înainte" rămâne în `audit-ui/capturi/` (același profil de test: 390×844 și 1440×900, RO, luminos, oaspete).

| Ecran | „Înainte" | „După" | Verdict |
|---|---|---|---|
| HomeView | `capturi/home-{390,1440}` | `dupa/home-{390,1440}` | identic (reper păstrat, buton galben intact după refactorul de tokenuri) |
| PickView | `capturi/pick-{390,1440}` | `dupa/pick-{390,1440}` | coloană 780 + centrat (D5, D6) |
| PlayView | `capturi/play-{390,1440}` | `dupa/play-{390,1440}` | coloană 780, centrat, bară unificată (D5, D6, D9) |
| Feedback | `capturi/feedback-{390,1440}` | `dupa/feedback-{390,1440}` | pale + glife ✓/✗ (D3), geometrie comună (D4) |
| ResultView | `capturi/result-{390,1440}` | `dupa/result-{390,1440}` | „Din nou" galben (D1), scor bleumarin (D7), pastile neutre (D2), 780px (D5) |
| LoadingView | `capturi/loading-{390,1440}` | `dupa/loading-{390,1440}` | wordmark două culori (D8) |
| *Bonus nou* | — | `dupa/{home-dark-1440, result-dark-390}` | tema întunecată verificată (anterior neverificat) |
| *Bonus nou* | — | `dupa/{chess-1440, challenge-390}` | șah fără regresii la 780px; provocarea cu buton galben |

## 5. Rezultatele testelor

| Verificare | Rezultat |
|---|---|
| `npx vitest run` | ✅ **17 fișiere / 167 teste** verzi (165 existente + 2 noi pentru LoadingView RO/RU) |
| `npm run typecheck` | ✅ curat |
| `npm run build` | ✅ (rebuild curat; conținutul CSS-ului servit verificat) |
| `npm run lint` | 24 de probleme **pre-existente** (19 erori + 5 avertismente, aceleași ca înainte de implementare, în linii neatinse: `Date.now` în render, ref-patterns în SinglePlayerGame/BoardGames/DuelGame etc.) — **0 probleme noi introduse** |
| Regresii funcționale | ✅ jocurile de masă (șah) verificate vizual; RO/RU păstrate; nicio funcționalitate eliminată |

## 6. Probleme rămase / decizii conștiente

| Problemă | Motiv |
|---|---|
| LoadingView există doar la boot | Comportament de design confirmat (tranziția pick→joc e instantanee; fallbackul lazy acoperă așteptarea reală). |
| Verificarea pe domeniul public (`mintea-rapida.vercel.app`) | Egresul sandbox-ului e blocat spre domeniu; verificarea s-a făcut pe buildul local identic + re-audit. Deployul de producție se lansează la „dă-i merge". |

### Rezolvate în runda 2026-12-20 (acest raport, §9)

| Problemă inițială | Rezolvare |
|---|---|
| Pilula „Record nou!" nu era dovedită în capturi | **Dovadă completă** `audit-ui/dovada-record/` — record 20 → 330 pct, pilula „Record nou! (+310)" + „Bravo, campionule! Ai doborât recordul!"; RU: „Новый рекорд!" |
| `toy-pri` violet pe butoanele de start din BoardGames/DuelGame | `.toy-start` adoptat pe cele 6 CTA-uri de pornire (4 în BoardGames: online + 3 alegeri de culoare; 2 în DuelGame: căutare online + duel antrenament) |
| Datorie de lint (24 probleme) | **0 probleme** — tipare conforme regulilor (vezi §9) |
| Brandul „Mintea Rapidă" hardcodat în topbar și la boot | Lockup două culori localizat RO/RU în `HomeView.tsx` + `Client.tsx` (modelul LoadingView) |

## 7. Inventarul modificărilor

| Fișier | Schimbare |
|---|---|
| `src/app/globals.css` | tokenuri `--start-*`; `.toy-start`; `.opt-btn.is-ok/is-bad` pale; `.timebar-track/.timebar-fill` |
| `src/app/dashboard.css` | `.landing .launch` pe tokenuri; `.loading-brand` două culori; `.hub-shell`/`.game-shell` |
| `src/App.tsx` | shell-uri de conținut pe scări (`GAME_SHELL_VIEWS`) |
| `src/screens/ResultView.tsx` | „Din nou"/„Următorul joc" → `toy-start`; pastilă neutră; scor bleumarin; bară unificată; container 780 |
| `src/screens/LoadingView.tsx` | lockup de brand două culori (RO/RU) |
| `src/app/Client.tsx` | shell de boot în același lockup |
| `src/components/gameModes/shared.tsx` | ChoiceView: glife ✓/✗ |
| `src/components/LightningQuiz.tsx` | adoptă `.opt-btn` (geometrie+feedback comune); bară unificată |
| `src/components/SinglePlayerGame.tsx` | bară unificată (semantică verde→chihlimbar→roșu) |
| `src/components/ChallengeView.tsx` | „Joacă provocarea" → `toy-start` |
| `src/screens/GameView.tsx` | container redundant eliminat |
| `src/screens/__tests__/loadingView.test.tsx` | **nou** — 2 teste (lockup RO/RU) |
| `scripts/audit-*.mjs`, `audit-ui/`, `AUDIT-UI.md` | instrumentar de audit + galerii înainte/după + raportul de audit |

## 8. Pașii următori

1. La cererea „dă-i merge": PR → merge în `main` → deploy Vercel (manual, auto-deploy dezactivat) → verificare live.

## 9. Runda de închidere 2026-12-20 — lint 0, `.toy-start`, brand RU, dovada recordului

### 9.1 Lint: 24 → 0 (fără schimbări de comportament)

| Problemă | Soluție (tiparul) |
|---|---|
| `jsx-key` ×4 (mapări fără `key`) | `key={i}` pe element |
| `eslint-disable` neutilizat (`duel.ts`, `useApp.ts`) | directiva eliminată / justificată unde regula nu vede reactivitatea |
| latest-ref în render (`onWinRef.current = onWin` etc.) | `useEffect(..., [dep])` |
| auto-apel recursiv în `useCallback` (`launchBotRound`, `spawn`, `scheduleNext`) | ref-holder `xxxRef.current` + efect de sincronizare |
| efect de reset la schimbarea prop-ului (`BoardGames`, `[kind]`) | remount pe `key={kind}` în `ChessView` — resetul devine inițializare curată |
| inițializare aleatoare în corp de efect (`quizModes.startRound`) | `queueMicrotask(() => ...)` — aceeași cadru, înainte de pictură |
| `setState` sincron în efect (`LeaderboardView`, `useApp` ×2) | derivare (`settled.key !== key`), ajustare de randare (`navKey`) sau lanț microtask (`resLocked`) |
| `Date.now()` în `useRef(...)` (render impur) | cutie mutabilă `useState(() => ({current: ...}))` |
| context de motor creat în render (`ctxRef` lazy + `lv` sincronizat) | `useState<EngineCtx>(() => ...)`; `lv` constant pe montare (remount pe `key` în GameView) |
| `useMemo` cu dependință „inutilă" (`lang` peste `tr` din stare de modul) | disable justificat |
| `<img>` local (`CourseMath` ×2) | `next/image` (1080×432/388) |
| `useMemo` dependent de zi (`ChallengeView` streak) | re-evaluare directă (memo eliminat intenționat) |

**Verificare:** `npm run lint` = 0 probleme; `npm run typecheck` = 0 erori; `npx vitest run` = 17 fișiere / 167 teste verzi.

### 9.2 `.toy-start` pe start-CTA-uri

Galbenul rămâne semantic și global: singura acțiune care pornește o rundă. Adoptat pe: BoardGames „Joc online" + „Albe/Negre/Întâmplare" (4) și DuelGame „Caută adversar online" + „Pornește duelul de antrenament" (2). Cardurile de selecție (Robot, nivel, viteză) rămân pe culorile proprii.

### 9.3 Brand localizat RO/RU

Lockup două culori (ultimul cuvânt accentuat) calculat din `tr('Mintea Rapidă')` → „Mintea **Rapidă**" / „Быстрый **Ум**" — în `HomeView.tsx` (topbar) și `Client.tsx` (fallback boot), identic cu LoadingView.

### 9.4 Dovada pilulei „Record nou!"

`scripts/audit-record.mjs` + `audit-ui/dovada-record/` (3 capturi): record de start 20 pct injectat în `mr_guest`, rulare perfectă „Calcul rapid · Ușor" (răspunsurile calculate din promptul aritmetic) → **330 pct**:
- RO mobil + desktop: pilula **„Record nou! (+310)"**, mesaj „Bravo, campionule! Ai doborât recordul!" — `record-mobil-record-batut.png`, `record-desktop-record-batut.png`
- RU mobil: pilula **„Новый рекорд!"** — `record-mobil-ru-record-batut.png`

### 9.5 Inventarul rundei

| Fișier | Schimbare |
|---|---|
| `src/lib/quizGenerators.tsx`, `curiosities.tsx`, `duel.ts` | `jsx-key`, directivă nefolositoare |
| `src/components/gameModes/attentionModes.tsx` | `jsx-key`; ref-holdere `spawn`/`scheduleNext`; porniri în microtask |
| `src/components/gameModes/quizModes.tsx` | inițializare rundă în microtask |
| `src/components/ChallengeView.tsx` | streak re-evaluat direct |
| `src/components/CourseMath.tsx` | `<img>` → `next/image` |
| `src/components/DuelGame.tsx` | `onWinRef` în efect; `launchBotRoundRef` + efect de sincronizare |
| `src/components/BoardGames.tsx` | `onWinRef` în efect; efect de reset `[kind]` eliminat |
| `src/screens/ChessView.tsx` | `key={kind}` pe `<BoardGames>` |
| `src/components/LeaderboardView.tsx` | apel `load` în lanț microtask |
| `src/components/SinglePlayerGame.tsx` | ceas + context de motor în `useState` lazy; `onEndRef` în efect |
| `src/useApp.tsx` | `navKey` (ajustare de randare); `resLocked` în microtask; disable justificat |
| `src/screens/HomeView.tsx`, `src/app/Client.tsx` | brand lockup localizat RO/RU |
| `scripts/audit-record.mjs`, `audit-ui/dovada-record/` | **nou** — dovada pilulei „Record nou!" |
