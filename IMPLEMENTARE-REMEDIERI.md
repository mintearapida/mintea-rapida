# Implementare remedieri — Etapa 2

**Proiect:** Mintea Rapidă · **Ramură:** `arena/951b62ea-mintea-rapida` · **Bază:** `3e651c6` (audit `AUDIT-ARHITECTURA.md`)
**Data:** 2026-12-20 · **Verificare finală:** 22 fișiere de test / **191 teste ✓**, `typecheck` 0 erori, `lint` 0 probleme, `next build` compilează.

---

## 1. Probleme identificate și soluția aplicată

### A. Rutare și autentificare (F1 — cea mai gravă)

| Problemă | Soluție |
|---|---|
| **F1: poarta de acces din UI ≠ cea din URL.** Butoanele jocurilor-test blocau accesul, dar URL-ul direct (`/clasament`, `/test-citire`, `/sah`, `/dame`, `/duelul-mintii`, `/cate-sunt/2`…) rula jocul pentru oricine. | **`lib/viewPolicy.ts` (nou):** `ACCOUNT_ONLY_VIEWS` = `lb`, `readtest`, `chess`, `dame`, `duel` + `isViewAllowed(view, hasSession, gameId)` — jocurile gratuite din `FREE_IDS` rămân accesibile, restul cer sesiune. **`App.tsx`:** `canSeeView` aplicat în cele 7 puncte de randare; când ruta e interzisă se afișează `LoginView` (ca și butonul blocat care trimite la cont). Aceeași regulă pentru UI și pentru URL. |
| **Sesiune expirată / deconectată de la alt dispozitiv:** starea veche rămânea în UI până la reîncărcare. | **`useApp.tsx`:** `clearSessionState()` (me = null, progresul oaspetelui se reîncarcă din `mr_guest`); `onAuthStateChange` tratează `SIGNED_OUT` extern: reset complet + `setView('home')` (idempotent cu `handleSignOut`). |
| **Eroarea de rețea la login** se confunda cu „nume sau parolă greșite”. | `handleLoginSubmit` deosebește după `error.status`: fără status numeric (fetch eșuat) → mesaj nou „Conexiunea a eșuat…” (RO/RU, adăugat în `translations.ts`); 4xx → mesajul de credențiale. |
| **Restaurarea sesiunii la boot** putea lăsa aplicația blocată dacă `getSession` cădea. | Boot-ul se încheie întotdeauna (`finally`) cu parse-ul URL-ului; eroarea de rețea nu blochează aplicația — continuă ca oaspete. |
| Platforma fără backend (`sb = null`) | Necesar pentru testarea „lipsei conexiunii”; comportamentul existent (mesaj „Platforma nu e conectată…”) a fost păstrat și verificat prin test nou. |

**Regulile comerciale nu au fost modificate:** `FREE_IDS` = `['calc','flash','read','pairs']`, jocurile plătite rămân blocată pentru oaspeți exact ca până acum (și în UI, și în URL). Singura „schimbare” e că regula existentă se aplică acum consecvent și la accesul direct.

### B. Componente duplicate (D1–D7)

| Problemă | Soluție |
|---|---|
| **D1: `ChallengeCard`** — vechiul card de provocare, **cod orfan** (zero importuri; versiunea activă e hero-ul inline din `HomeView`). | **ȘTERS** `src/components/ChallengeCard.tsx`; referința din comentariul traducerilor corectată. |
| **D2: lockup-ul de brand în 3 locuri** (`HomeView` topbar, `LoadingView`, fallback `Client.tsx`), fiecare cu propria versiune „altă culoare pe ultimul cuvânt”. | **NOU `components/BrandName.tsx`** — lockup-ul două culori, localizat RO („Mintea” + accent pe „Rapidă”) și RU („Быстрый” + accent pe „Ум” — corectată greșeala de accent din codul vechi), reactv la schimbarea limbii. Cele 3 locuri îl folosesc. |
| **D3: helperi bilingvi înecați în componente** (`txt` în HomeView, `text` în TestsHubView). | **`useBi()` în `lib/i18n.tsx`** — `(ro, ru) => string`, alegător reactiv care respectă politica `stripEmoji` ca `tr()`. |
| **D4: CTA mare WhatsApp în 5 locuri** (GamesHub, CoursesHub, LoginView, LegalPages ×2 — unul cu `WA_REPORT_URL`). | **NOU `components/WaCta.tsx`** — link extern sigur (`target="_blank" rel="noopener noreferrer"`) + iconiță + text, `href` configurabil (implicit `WA_ACCESS_URL`). Variantele mici (pastila „WhatsApp” din GroupView, linkul text din TestsHub, linkul „Ai uitat parola” din Login) **rămân separate** — responsabilități de afișare diferite. |
| **D7: header-e de ecran repetate** (buton înapoi + titlu + slot dreapta în 5 ecrane). | **NOU `components/ScreenHeader.tsx`** — `onBack` (sfx.tap + navigare + `aria-label`), titlu, `titleClass`/`titleTag`/`headerClass` pentru variantele vizuale existente (mb-3/mb-4, span), slot `right`. Aplicat în GamesHub, Group, CoursesHub, Pick, Login. **TestsHubView își păstrează header-ul propriu** (șablon vizual diferit: `gap-4`, `text-2xl`) — nu se unifică aspecte cu responsabilități diferite. |
| **D5** („nivel” în PickView vs BoardGames) și **D6** („culoare” în ChoiceView vs LightningQuiz) | **NU s-au unificat** — responsabilități diferite (nivel de dificultate vs alegere de nivel; alegere simplă vs multiplayer cu numărătoare), așa cum cere regula „nu unifica elemente cu comportamente diferite”. |

### C. Stare

| Problemă | Soluție |
|---|---|
| Starea sesiunii rămânea veche după deconectare externă. | `clearSessionState` + listener `SIGNED_OUT` (sus). |
| Re-randări la boot (mai multe `setState` succesive). | `fromUrlRef`/`launchedRef` — o singură trecere prin boot, fără re-randări inutile. |
| **Refuzat ca risc > beneficiu:** memoizarea adâncă a lui `useApp` (aproximativ 100 de câmpuri) — refactorizare masivă cu risc de regresiuni pentru un beneficiu imperceptibil (arborele e montat condiționat pe `view`, jocurile sunt lazy). | **Nerealizat, justificat** (mai jos). Persistența în `localStorage`/Supabase și restabilirea sesiunii există și sunt acum acoperite de teste. |

### D. Arhitectură / RO-RU

- Separarea logică/UI/date existentă (module în `lib/`) a fost consolidată: `viewPolicy` (logică de acces), `BrandName`/`WaCta`/`ScreenHeader` (UI comun), `useBi` (helper bilingvi).
- Lazy loading păstrat intact (`lazyScreens`).
- Importuri nefolosite eliminate odată cu refactorizările (`ArrowLeft`, `sfx`, `MessageCircle` unde nu mai erau folosite).
- **RO/RU:** verificat — `translations.ts` are doar adăugări față de bază (+2 intrări: mesajul de rețea, RO și RU), **zero traduceri eliminate**; comutarea limbii funcționează în tot fluxul (test: „restaurarea limbii după refresh” + „aceeași comportare în rusă”).

## 2. Fișiere create / modificate / șterse

**Create (7):**
- `src/lib/viewPolicy.ts` — politica unitară de acces (URL + UI)
- `src/lib/__tests__/viewPolicy.test.ts` — 6 teste
- `src/components/BrandName.tsx` — lockup brand două culori localizat
- `src/components/WaCta.tsx` — CTA mare WhatsApp
- `src/components/ScreenHeader.tsx` — header comun al hub-urilor
- `src/components/__tests__/brandName.test.tsx` — 3 teste
- `src/components/__tests__/waCta.test.tsx` — 2 teste
- `src/__tests__/appGate.test.tsx` — 11 teste de integrare (poartă/sesiune/erori/limbă)
- `src/__tests__/appNoBackend.test.tsx` — 2 teste (platformă neconectată)

**Modificate (15):** `src/App.tsx` (poarta `canSeeView`), `src/useApp.tsx` (`clearSessionState`, `hadSessionRef`, listener `SIGNED_OUT`, eroarea de rețea la login), `src/lib/i18n.tsx` (`useBi`), `src/lib/translations.ts` (+1 pereche RO/RU), `src/screens/HomeView.tsx`, `src/screens/LoadingView.tsx`, `src/app/Client.tsx` (BrandName), `src/screens/TestsHubView.tsx` (`useBi`), `src/screens/GamesHubView.tsx`, `src/screens/GroupView.tsx`, `src/screens/CoursesHubView.tsx`, `src/screens/PickView.tsx`, `src/screens/LoginView.tsx`, `src/components/LegalPages.tsx` (WaCta/ScreenHeader/importuri), `src/screens/__tests__/homeView.test.tsx` (comutarea limbii prin `setLang` — mecanismul real).

**Șterse (1):** `src/components/ChallengeCard.tsx` (cod orfan).

## 3. Modificări de rutare și stare

- **Rutare:** `parsePath`/`push` neschimbate; **adaugat** filtrul `canSeeView` la montarea fiecărei vederi — interzis → `LoginView`. Regula = `viewPolicy` (o singură sursă de adevăr pentru UI și URL).
- **Stare:** sesiunea se curăță complet la `SIGNED_OUT` (inclusiv extern); progresul oaspetelui se reîncarcă din `mr_guest`; la autentificare dintr-un ecran blocat se navighează acasă (flux existent păstrat).

## 4. Teste și rezultate

| Verificare | Rezultat |
|---|---|
| Suita completă (unit + integrare) | **22 fișiere / 191 teste ✓** (era: 16 fișiere / 167) |
| `npm run typecheck` | 0 erori |
| `npm run lint` | 0 erori, 0 avertismente |
| `next build` | compilează cu succes |

**Teste noi pentru problemele remediate:** `viewPolicy` (toate combinațiile de acces), `appGate` (oaspete blocat pe toate rutele-private, jocurile gratuite accesibile, cu sesiune permis, `SIGNED_OUT` în timpul folosirii, eroare de rețea vs credențiale, restaurarea limbii după refresh, `getSession` care cade), `appNoBackend` (sb null), `brandName` (RO/RU/reactivitate), `waCta` (href/țintă/rel). Testele existente nu au fost slăbite — singura ajustare: comutarea limbii în `homeView.test` trece prin `setLang` (mecanismul real folosit de LangToggle), nu prin simpla setare a lui `api.lang`.

## 5. Nerealizat (și de ce)

1. **Memoizarea adâncă a `useApp`** (~100 de câmpuri): risc major de regresiuni pentru un beneficiu imperceptibil — arborele e montat condiționat pe `view`, jocurile sunt lazy. Nu se justifică în etapa de remedieri fără un motiv de performanță măsurat.
2. **Unificarea D5 („nivel”) și D6 („culoare”):** responsabilități diferite (vezi sus) — unificarea ar schimba comportamentul, interzisă de reguli.
3. **Header-ul TestsHubView:** șablon vizual diferit față de restul hub-urilor; unificarea ar schimba aspectul, interzis fără necesitate.

## 6. Riscuri ce necesită verificare manuală (la publicare)

1. **Poarta de acces:** încercați în previzualizare URL-uri directe (`/sah`, `/clasament`, `/test-citire`) fără cont → trebuie să apară ecranul de conectare; cu cont → jocurile pornesc. `/calcul-rapid/2` rămâne accesibil oricui.
2. **Sesiune expirată:** deconectați sesiunea din altă filă/dispozitiv (sau ștergeți cookie-ul) → aplicația trebuie să revină la modul oaspete + ecranul principal.
3. **Lockup-ul de brand** în cele 3 locuri (topbar, ecran de încărcare, fallback) — aspect identic cu înainte, două culori, în ambele limbi.
4. **CTA-urile WhatsApp** din 5 ecrane — linkurile (inclusiv cel de raportare din GDPR) și ținta nouă de tab sunt intacte.

## 7. Stare inițială vs finală

| Indicator | Înainte | După |
|---|---|---|
| Teste | 167 ✓ | **191 ✓** (24 noi) |
| Acces direct prin URL pentru conținut cu cont | posibil (interdicția se putea ocoli) | **blocat — aceeași regulă ca în UI** |
| Componentă orfană | 1 (`ChallengeCard`) | 0 |
| Lockup brand duplicat | 3 implementări | 1 componentă (`BrandName`) |
| Helperi bilingvi în componente | 2 inline | `useBi` centralizat |
| CTA mare WhatsApp duplicat | 5 | 1 componentă (`WaCta`) |
| Header hub duplicat | 5 | 1 componentă (`ScreenHeader`) + 1 variantă păstrată intenționat |
| Eroare rețea vs credențiale la login | confundate | mesaje distincte (RO/RU) |
| Sesiune expirată în timpul folosirii | stare veche până la refresh | resetare automată |
| typecheck / lint | 0 / 0 | **0 / 0** (menținut) |
| Traduceri eliminate | — | **0** (doar adăugări) |
