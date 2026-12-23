# Raport P16 — Formulare prietenoase (Form UX)

**Dată:** 19 decembrie 2026 · **Branch:** `arena/f714f306-mintea-rapida` · **Publicare:** NEEFECTUATĂ (fără push/PR — conform restricției explicite)

**Sarcina:** îmbunătățirea experienței formularelor din `LoginView` (skill **Form UX**: `design-form-ux`, Intense-Visions/harness-engineering — instalat în `.claude/skills/design-form-ux/`), cu respectarea celor 7 condiții aprobate de utilizator. `GroupView` **rămâne neatins** — există, dar nu conține niciun formular (pagină de listă a jocurilor din grup).

---

## 1. Fișiere analizate și modificate

**Analizate:** `src/screens/LoginView.tsx`, `src/useApp.tsx` (fluxul de autentificare), `src/screens/GroupView.tsx`, `src/lib/i18n.tsx` + `src/lib/translations.ts` (dicționarul RO/RU), `src/components/ToyButton.tsx`, `src/__tests__/appGate.test.tsx` + `appNoBackend.test.tsx` (șabloane de test), `src/lib/routeData.ts` (ruta `/cont`).

**Modificate:**

| Fișier | Modificare |
|---|---|
| `src/screens/LoginView.tsx` | Formularul: text de ajutor sub câmpuri; erori inline per câmp (blur + submit, iconiță + text care diagnostichează și prescrie); `noValidate` (aceleași reguli, afișare RO/RU în locul bulei native); focus vizibil pe câmpuri **și** pe butonul ochi; spinner `toy-spinner` + `aria-busy` pe butonul de trimitere; buton activ și la câmpuri goale; caseta de mesaje diferențiată (info neutru / eroare generală cu iconiță + „Reîncearcă") |
| `src/useApp.tsx` | **Doar starea de eroare** (mecanismul de autentificare neatins): nou `loginKind` (`none/info/auth/network/platform`) pentru diferențierea cerută; la **orice** eroare de trimitere (auth, rețea, platformă) parola se golește și se ascunde, numele rămâne |
| `src/lib/translations.ts` | Traduceri RU pentru textele noi de ajutor/eroare/reîncercare (păstrând traducerile existente, inclusiv `ex: andrei` → `напр.: andrei`) |
| `src/__tests__/loginForm.test.tsx` | **NOU** — 8 teste (vezi §5) |
| `src/__tests__/appNoBackend.test.tsx` | +1 test: eroarea de platformă = mesaj general cu „Reîncearcă", parola ștearsă, numele păstrat |

**Neatins:** `GroupView` (fără formular — consemnat, nu s-au creat funcționalități de grup); `handleLoginSubmit` ca mecanism (apelul `signInWithPassword`, maparea nume→e-mail, mesajele server, garda `loginBusy`) — neschimbate; regulile de validare (câmpuri obligatorii) — neschimbate.

## 2. Formularele existente și câmpurile îmbunătățite

**LoginView (`/cont`)** — singurul formular din perimetru (`GroupView` = listă de jocuri, fără `<form>/<input>`):

| Câmp / element | Înainte | Acum |
|---|---|---|
| Nume utilizator | etichetă permanentă ✓, „ex: andrei" ✓, fără ajutor | + ajutor „Numele primit de la adult sau adresa de e-mail." (acceptă nume **sau** e-mail — sursă reală de confuzie) + eroare inline proprie |
| Parolă | etichetă permanentă ✓, „••••••••" ✓, fără ajutor | + ajutor „Parola primită de la un adult." + eroare inline proprie + focus vizibil pe butonul ochi |
| Trimitere | „Se conectează…" + `disabled` ✓ (dar mort și la câmpuri goale) | **activ** la câmpuri goale (condiția 2), spinner `toy-spinner` vizibil + `aria-busy`, blocat în timpul autentificării |
| Erori | o singură casetă pentru orice (inclusiv mesaje informative) + bula nativă a browserului la gol | **diferențiate** (condiția 3): eroare de câmp = inline sub câmp; eroare de autentificare = mesaj general (fără a pretinde care câmp e greșit); rețea/platformă = mesaj general **cu „Reîncearcă"**; mesajele informative = casetă neutră |
| Date la eroare | numele păstrat ✓, **parola rămânea în câmp** | numele păstrat, **parola golită și reascunsă** (condiția 1) |

## 3. Exemple înainte/după (erori + trimitere în curs)

| Stare | Înainte | Acum |
|---|---|---|
| Câmpuri goale + trimitere | bula nativă a browserului (netradusă, fără design) | „⚠ Scrie numele (ex: andrei) sau e-mailul." sub câmp + „⚠ Scrie parola primită de la un adult." (iconiță + text, `role="alert"`, `aria-invalid`, focus pe primul câmp) |
| Eroare de autentificare | casetă roșie „Nume sau parolă greșite.", parola rămâne în câmp, uneori afișată (dacă era „arată") | mesaj **general** (nu pretinde care câmp), parola **golită + reascunsă**, numele păstrat, fără erori pe câmpuri |
| Eroare de rețea / platformă | „Conexiunea a eșuat…" fără acțiune | mesaj general + buton **„Reîncearcă"** (închide mesajul, focus pe parola proaspăt golită — calea de reîncercare într-un singur gest) |
| Trimitere în curs | doar text „Se conectează…" | **spinner animat** + text + `aria-busy` + `disabled` — trimiterea repetată e blocată |

## 4. Capturi (mobil 360 + desktop 1280) — `audit-ui/p16-formulare/`

- `login-360-inainte.png` / `login-360-dupa.png` — formularul gol (ajutoarele vizibile „după")
- `login-360-gol-dupa.png` — erorile inline pe câmpuri goale, focus vizibil pe primul câmp
- `login-360-eroare-inainte.png` / `login-360-eroare-dupa.png` — eroare: înainte parola rămânea; acum caseta generală + „Reîncearcă", parola golită (placeholder-ul de puncte), numele păstrat
- `login-360-reincercare-dupa.png` — după click pe „Reîncearcă": caseta închisă, focus pe parolă
- `login-360-focus-inainte.png` / `login-360-focus-ochi-dupa.png` — inel de focus vizibil la tastatură, inclusiv pe butonul ochi (condiția 5)
- `login-1280-inainte.png` / `login-1280-dupa.png` / `login-1280-eroare-dupa.png` — desktop
- `login-360-rus-dupa.png` — RU complet: „Вход", „Имя пользователя", „напр.: andrei", ajutor în rusă
- `sonda-spinner-360.png` — starea de trimitere în curs (sondă vizuală injectată în butonul real; comportamentul real e acoperit de testul de trimitere repetată)

## 5. Teste (cerute explicit + suport) — `src/__tests__/loginForm.test.tsx` (8) + `appNoBackend.test.tsx` (+1)

| Cerință | Test | Ce verifică |
|---|---|---|
| Câmpuri goale | „câmpuri goale: erori explicite lângă fiecare câmp…" | mesaje inline pe ambele câmpuri, `aria-invalid`, focus pe primul câmp greșit, **zero** apeluri de autentificare, fără eroare generală |
| Buton activ la goale | „butonul de conectare rămâne activ când câmpurile sunt goale" | `disabled=false` cu formular gol (condiția 2) |
| Autentificare nereușită | „autentificare nereușită: mesaj general…" | „Nume sau parolă greșite." în casetă (`role="alert"`), **fără** erori pe câmpuri (nu pretindem care e greșit) |
| Eroare de rețea | „eroare de rețea: mesaj general cu «Reîncearcă», NU eroare de parolă" | mesaj general + buton „Reîncearcă"; click → caseta închisă + focus pe parolă; zero eroare inline de parolă (condiția 4) |
| Păstrarea numelui | „păstrarea numelui de utilizator după orice eroare recuperabilă" | numele rămâne și după eroare de autentificare, și după eroare de rețea |
| Ștergerea parolei | „ștergerea și reascunderea parolei după eroare (inclusiv dacă era afișată)" | parola golită + `type` revine pe `password` după ce fusese „arată" |
| RO/RU | „RO/RU: etichete, exemple fictive, ajutor și erori traduse complet" | etichete/placeholder/ajutor/erori în rusă, apoi înapoi în română (condiția 7) |
| Trimitere repetată | „trimitere repetată blocată; spinner vizibil în timpul autentificării" | buton blocat + `aria-busy` + `toy-spinner` + „Se conectează…"; a doua trimitere = **1 singur** apel; după răspuns starea se încheie (condiția 6) |
| Platformă indisponibilă | appNoBackend „P16 — eroarea de platformă e generală cu «Reîncearcă»…" | mesaj general + „Reîncearcă", parola ștearsă, numele păstrat, fără erori de câmp |

**Validare:** TypeScript **0** · ESLint **0** (2 warning-uri preexistente `no-img-element` în alte fișiere de test) · Vitest **310/310 în 46 fișiere** (baseline 301 + 9 noi; porțile existente — acoperire RU, appGate, appNoBackend — au rămas verzi) · build **0**.

## 6. Condițiile aprobate — stare

| # | Condiție | Cum e respectată |
|---|---|---|
| 1 | Parola golită + ascunsă, numele păstrat după erori | `catch` din `handleLoginSubmit` + calea `!sb` — `setPassword('')` + `setShowPw(false)`; `username` neatins. „Ascunde câmpul" = reascundem parola (`type=password`, ochiul revine pe „Arată parola") — nu ascundem tot inputul (ar face reîncercarea imposibilă și ar contrazice condiția 3) |
| 2 | Buton activ la câmpuri goale; erori la trimitere lângă câmpuri | `disabled={loginBusy}` doar; `onSubmit` validează toate câmpurile și afișează mesajele inline |
| 3 | Erori de câmp ≠ erori generale | câmp gol → inline sub câmp (`#mr-user-err`/`#mr-pw-err`, `aria-invalid`); auth → mesaj general `loginKind='auth'` fără atingerea câmpurilor; rețea/platformă → `loginKind='network'/'platform'` cu „Reîncearcă" |
| 4 | Rețeaua nu apare ca eroare de parolă | mesajul de rețea stă doar în caseta generală; parola golită NU declanșează eroarea „Scrie parola…" (aceasta apare numai la o încercare reală de trimitere cu parola goală) |
| 5 | Focus vizibil la tastatură, inclusiv pe ochi | inel 3px pe câmpuri (`focus:shadow` + `focus-visible:outline`), `focus-visible:outline` pe butonul ochi (captură `login-360-focus-ochi-dupa.png`) |
| 6 | Spinner vizibil + trimiteri repetate blocate | `toy-spinner` + „Se conectează…" + `aria-busy` + `disabled`; garda `loginBusy` din handler intactă (test: 1 singur apel la 2 trimiteri) |
| 7 | Traduceri complete RO/RU, mecanism de autentificare neatins | textele noi au chei RU în `translations.ts` (porțile de acoperire RU = verzi); `signInWithPassword`/maparea e-mail/mesajele server — neschimbate |

## 7. Ce nu a putut fi verificat

- **Calea reală de autentificare Supabase pe viu** (credentiale greșite primite de la serverul real): serverul QA local nu are variabilele de mediu Supabase, deci local se poate exercita doar calea „platformă indisponibilă" — **cazurile de autentificare nereușită și rețea sunt acoperite de testele cu Supabase simulat** (exact ca testele existente appGate) și vizual de capturile cu starea de eroare. Pe producție, formularul P16 nu e încă publicat (fără acord).
- **Spinnerul în captură vie**: fără backend local, starea de „în curs" nu poate fi prinsă pe ecran prin flux real (calea `!sb` e sincronă); dovada e testul de trimitere repetată + sonda vizuală `sonda-spinner-360.png` (injectată în butonul real).
- **Cititoare de ecran reale**: asocierile `label[for]`, `aria-describedby`, `aria-invalid`, `role="alert"/"status"` sunt verificate în DOM (teste + inspecție), nu cu un cititor de ecran real.

**Restricții respectate:** logica de autentificare și regulile de validare — neschimbate; securitatea serverului — neatinsă; `GroupView` — neatins; funcțiile existente (arată/ascunde parola, „Înapoi", WhatsApp, Zona părintelui, RO/RU) — toate păstrate.
