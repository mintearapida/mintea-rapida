# P81 — Inventarul datelor copiilor (Privacy Engineering)

**Skill:** `review-privacy-policy-gaps` nu există în sursa skill-urilor; s-a folosit `write-privacy-policy` și `design-mobile-privacy-controls` (instalate; `privacy-review` nu există în sursă). Acesta este un inventar tehnic, nu o politică. Toate exemplele sunt **sintetice** (copil „Exemplu Ana”, părinte `parinte@exemplu.test`).

Legenda: **Ce pleacă** = ce părăsește browserul; **Scop** = de ce; **Durată / loc** = unde se păstrează și cât.

## A. Fără cont (invitat) — nimic nu pleacă din browser
| Date | Unde | Scop | Durată |
|---|---|---|---|
| Progres invitat (`mr_prog_guest`), cele mai bune scoruri (`mr_guest`) | `localStorage` pe dispozitiv | afișare progres local | până la ștergerea datelor site-ului sau a progresului |
| Preferințe: limbă `mr_lang`, temă `mr_theme`, sunet `mr_sound`, vibrație `mr_vib`, `mr_prefs` | `localStorage` | interfață | până la ștergere |
| Cursul de matematică `mr_course_math`, insigne, `mr_rules_seen` | `localStorage` | progres și afișare | până la ștergere |
| Statistici duel `mr_duel_stats`, provocare `mr_challenge` | `localStorage` | statistici locale | până la ștergere |
| Blocare părinte `mr_parent_gate_at` | `localStorage` | timestamp al ultimei verificări | până la ștergere |
| Coada offline `mr_offline_queue` | `localStorage` | retrimitere scoruri la reconectare | până la trimitere reușită |

## B. Cu cont (copil sau părinte) — ce pleacă spre Supabase
| Operație (RPC / tabel) | Câmpuri trimise | Minimizare | Scop | Păstrare |
|---|---|---|---|---|
| Login `signInWithPassword` | email, parolă (doar părinte) | parola nu se stochează în aplicație | autentificare | în Supabase Auth |
| Profil `profiles` (citire) | `name`, `avatar` | nume de afișare, fără nume complet cerut | afișare în meniu | cât timp există contul |
| `submit_score` | joc, nivel, scor (max 2000) | fără text liber | clasament | cât timp există contul |
| `mr_record_round` (rundă) | joc, nivel, scor, record, corecte, greșeli, combo maxim, ziua | fără conținut al răspunsurilor | istoric, statistici zilnice, insigne | idem |
| `mr_get_progress`, `my_scores` | — (citire) | — | afișare progres | — |
| Clasament `leaderboard`, `leaderboard_total` | joc, nivel (citire) | afișează numele din profil | competiție | — |
| Duel `duel_join`, `duel_answer`, `duel_leave`, `duel_get` | id joc, index răspuns | fără date personale suplimentare | joc în timp real | durata meciului |
| Șah / table `bg_join`, `bg_move`, `bg_get`, `bg_cancel` | tip joc, mutare, poziția FEN, rezultat | fără date personale | joc în doi | durata partidei |
| Cod de vizualizare părinte `parent_view_codes` | **hash SHA-256** al codului, data expirării | codul în clar nu pleacă | acces părinte la progres | 30 de zile (`VIEW_CODE_TTL_DAYS`) sau până la revocare |
| Legare copil `mr_link_child` | **hash** al codului | — | leagă copilul la părinte | conform relației |
| Lista copiilor `mr_children`, raport `mr_child_report`, `mr_unlink_child` | id copil; nume, statistici | doar copiii legați de părinte | raport părinte | cât timp legătura există |
| Setări părinte `mr_parent_settings`, `mr_set_parent_settings` | opțiunea „email săptămânal” (da/nu) | un singur câmp | consimțământ pentru email | cât timp există contul |
| Ștergere cont `mr_delete_account` | — | — | drept la ștergere | vezi P85 |
| Schimbare parolă `auth.updateUser` | parola nouă | — | securitate | în Supabase Auth |

## C. Trimise către servicii terțe (server → terț)
| Serviciu | Ce pleacă | Când | Scop | Păstrare |
|---|---|---|---|---|
| **Resend** (email săptămânal, `/api/weekly-digest`) | adresa părintelui; **numele copilului**; zilele jucate, recordurile, stelele; ultimele 20 de jocuri (joc, nivel, scor, dată) | luni, 05:00 UTC, doar părinții cu opt-in | raport săptămânal | conform Resend; nu se stochează în aplicație |
| Supabase (server) | `service role` pentru citirea datelor din digest | același job | selectarea datelor | — |

Fără analiză terță în cod (nu există Google Analytics, Sentry sau alt SDK de telemetrie în `src/` sau `package.json`). Configurația Vercel are un ID de Web Analytics; nu am verificat dacă este activ.

## D. Jurnale
- Codul de server (`src/app/api`, `src/lib/supabase.ts`, `family.ts`, `viewCode.ts`) nu scrie payload-uri cu date ale copiilor în `console`.
- `ErrorBoundary` scrie eroarea în consola browserului (`console.error`), inclusiv stack-ul componentelor. Acestea sunt doar în dispozitivul utilizatorului.
- Supabase păstrează jurnalele de API și de auth conform planului proiectului (nu am verificat în dashboard).

## E. Constatări (de tratat în pașii următori)
1. **Numele copilului ajunge la Resend** în emailul săptămânal. Minimizare posibilă: folosirea unui pseudonim/prenume (P83 și P86 decid).
2. **Codul de vizualizare** este hash-uit înainte de trimitere (bun); verificarea trece prin RPC, nu prin citire directă a tabelului.
3. **`localStorage`** păstrează progresul invitatului fără expirare. Se poate șterge din setările browserului; nu există buton în aplicație (decizie P85).
4. **Coada offline** poate păstra scoruri până la reconectare; nu conține nume.

## Ce nu s-a verificat
- Politicile RLS din Supabase și ce returnează exact fiecare RPC (doar apelurile din cod).
- Jurnalele Supabase și Vercel (retenție reală).
- Contractul cu Resend (DPA) și locația serverelor.
