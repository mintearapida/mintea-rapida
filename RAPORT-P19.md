# RAPORT P19 — Mesaje de stare (UI Patterns)

Data: 2026-12-19 · Branch: `arena/f714f306-mintea-rapida` · Bază: `main`

Etapa 1: audit complet (~30 de mesaje de stare, ~6 familii vizuale, 10 capturi în
`audit-ui/p19-mesaje-stare/`) + propunere aprobată. Etapa 2: implementare în
domeniul aprobat, plus verificarea finalului privind anunțurile live ale stărilor
de încărcare.

## Componente noi

- **`src/components/StatusMessage.tsx`** — mesajul de stare persistent, unitar:
  5 tonuri (`success` / `warning` / `error` / `info` / `empty`). Sensul e comunicat
  prin TEXT (titlu explicit + mesaj); diferențiarea vizuală e suplimentară și
  funcționează și în tonuri de gri: simbol SVG propriu per ton (`check` existent +
  `st-warn` triunghi+!, `st-error` octogon+X, `st-info` cerc+i, adăugate în
  `Glyph.tsx`, grilă 24×24, `currentColor`) și model de chenar distinct (continuu /
  punctat / dublu). Fără emoji, fără ilustrații decorative noi. `announce`
  (implicit `false`): `error` → `role="alert"`; celelalte → `role="status"` +
  `aria-live="polite"` + `aria-atomic` — NUMAI când apariția trebuie anunțată.
- **`src/components/Toast.tsx`** — confirmarea temporară unificată: durată
  limitată (3000 ms implicit; 2600 ms la „Copiat!", 4000 ms la insignă — duratele
  existente păstrate), buton X propriu cu `aria-label`, container fixed cu
  `pointer-events-none` (nu blochează controalele din spate), timer curățat la
  demontare ȘI la înlocuirea mesajului, `role="status"` polite atomic; un eveniment
  nou (alt mesaj / remontare cu `key`) se anunță o singură dată, re-randările cu
  același mesaj nu re-anunță. Poziționare: sub zona de header (~68–78px) —
  verificat la 360px că nu acoperă controale (vechea poziție de jos acoperea
  butoanele, cea de sus acoperea headerul).

## Accesibilitate (conform limitelor aprobate)

- `role="alert"` DOAR pentru erori apărute în urma unei acțiuni (login, poarta
  părintelui, cod invalid, parolă/legătură/setări eșuate, eroarea de clasament).
- `role="status"` politicos DOAR pentru confirmări/actualizări (toast-uri, finalul
  rundei din CourseMath, mesajele de succes din raportul părintelui).
- Mesajele statice (notă oaspete, bandă invitat, empty-uri, LOCKMSG, mesajele din
  ResultView, loading-ul INIȚIAL al clasamentului) NU au regiune live.
- Loading-ul clasamentului (verificare finală cerută de utilizator): afișarea
  automată la intrarea pe ecran = indicator static, fără anunț; doar încărcarea
  pornită explicit prin „Încearcă din nou" se anunță politicos, o singură dată
  (`retried`, resetat la finalul încărcării, inclusiv pe ramura timpurie).
- Acțiunile de recuperare sunt butoane reale, focusabile, cu focus vizibil
  (outline 3px `--focus-ring`), verificate inclusiv cu tasta Enter în browser.

## Migrări (prioritatea 1, exclusiv domeniul aprobat)

LoginView (banner info/error + „Reîncearcă" ca buton — bug-ul de spațiere
„date.Reîncearcă" dispărut structural; erorile pe câmp P16 neatinse), ResultView
(mesaj principal success/info + titlu „Record nou! (+diferența)", pastila „Fără
greșeală!" unificată pe tokenii `--ok-*` cu Glyphe; „Serie max" și caseta de
record păstrate), ParentReportView (pwMsg/optMsg/linkMsg — succes afișat exact în
aceleași condiții ca înainte, doar prezentarea diferă), ProgressView (bandă
invitat info, mesajul seriei de azi success/info compact, empty stele cu planta
existentă păstrată), LeaderboardView (loading info, error alert + „Încearcă din
nou", empty static), ParentGate (eroare cu `role="alert"`, lizibilă în dark),
ParentCodeView, GamesHubView (căutare fără rezultate — FĂRĂ announce, s-ar repeta
la fiecare tastă), ChildReportBody (3 mesaje empty statice), App.tsx (badge-ul de
insignă → Toast; timerul mutat din `useApp.tsx` în Toast, cu cleanup),
ChallengeView (toast „Copiat! ✓" → Toast unificat, contor de eveniment pentru
re-anunț corect la copieri repetate), CourseMath (mesaje finale: 3★/2★ success,
1★/0★ info — NU error — cu anunț polite; titlu „Rundă încheiată"), GroupView
(EXCLUSIV mesajul de blocare LOCKMSG existent → warning cu butoanele „Intră în
cont"/„WhatsApp" păstrate; nicio funcționalitate nouă de grup).

Neatinse conform excluderilor: banda „Runda pare grea" (SinglePlayerGame),
mesajele de conexiune din BoardGames/DuelGame, feedback-ul corectiv din runde,
ErrorBoundary, cronometrele/stimulii/piesele de joc. Logica jocurilor, punctajul,
autentificarea, salvarea progresului și condițiile de confirmare a succesului —
nemodificate (verificat prin diff). Chei noi cu traducere completă RO+RU:
„Record nou!" → „Новый рекорд!", „Rundă încheiată" → „Раунд завершён",
„Ai nevoie de un cont" → „Нужен аккаунт".

## Verificări (rezultate reale)

- Suită completă: **389 teste în 53 de fișiere — toate verzi** (366 existente
  păstrate + 23 noi în `p19-mesaje-stare.test.tsx` și
  `p19-mesaje-stare-ecrane.test.tsx`; includ loginForm P16, parentReport,
  progressView, resultView, P18, coverage traduceri).
- TypeScript: 0 erori. ESLint: 0 erori (3 warnings preexistente, în fișiere
  neatinse). Build de producție: reușit.
- Capturi: 39 „după" în `audit-ui/p19-mesaje-stare/dupa/` (față de 10 „înainte"
  `audit-1..5`): 360/1280 × light/dark × RO/RU pentru login, poartă, cod invalid,
  LOCKMSG, Progres empty, rezultat scor 0, final CourseMath jucat efectiv în
  browser (RO light + RU dark), toast „Copiat!" RO light/dark + RU
  „Скопировано!", 4 capturi în tonuri de gri (distincție prin titlu, text,
  simbol, chenar), focus vizibil pe „Reîncearcă" + activare cu Enter.

## Neverificabil local explicit

- Toast-ul de insignă nou deblocată (necesită cont + câștig la șah/dame/duel) —
  componenta Toast e testată unitar și verificată în browser prin „Copiat!".
- ParentReportView (parolă/legătură/setări) și ChildReportBody în browser (necesită
  cont de părinte real cu copil asociat) — acoperite de testele existente verzi +
  typecheck + inspecția diff-ului.
- Stările LeaderboardView și căutarea fără rezultate din GamesHubView în browser
  (necesită cont) — acoperite de teste de componentă dedicate.
