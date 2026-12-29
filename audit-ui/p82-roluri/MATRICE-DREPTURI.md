# P82 — Permisiuni pe roluri (Authorization Design)

**Skill:** `apply-authorization-control` (instalat). Mediul de test: **nu există o bază Supabase separată de test**. Politicile au fost citite din proiectul `hqqdijquzafodbvxxlbl` (doar citire) și testele au rulat în tranzacții anulate (`rollback`). Nicio modificare nu a fost aplicată.

**Notă despre roluri:** în aplicație **nu există „administrator de grup”**. „Grupurile” sunt categorii de jocuri (`GROUP_IDS`: online, num, let, mem, att, spec), fără membri și fără drepturi. Rolul nu a fost inventat. Roluri reale: vizitator (anonim), membru (cont copil sau părinte), părinte legat (`parent_links`).

## Matricea (conform politicilor și privilegiilor din baza de date)

| Resursă | Vizitator (anon) | Membru (cont) | Părinte legat | Scriere |
|---|---|---|---|---|
| `profiles` (nume, avatar) | **citește tot** ⚠️ (`profiles_select`, `using true`) | citește propriul profil | — | doar propriul (avatar, `profiles_update`) |
| `scores` (user_id, joc, nivel, scor, dată) | **citește tot** ⚠️ (`scores_select`, `using true`) | prin `my_scores` (definer) | — | prin `submit_score` (definer) |
| `user_progress`, `user_daily_stats`, `user_recent_plays`, `user_best_stars`, `user_badges` | fără privilegiu | doar rânduri proprii (SELECT, RLS) | — | prin RPC (`mr_record_round`) |
| `parent_settings` | fără privilegiu | — | doar propriul rând (prin RPC `mr_parent_settings` / `mr_set_parent_settings`, `auth.uid()`) | **doar RPC**; `authenticated` nu are UPDATE direct |
| `parent_links` | fără privilegiu | rânduri unde e părinte sau copil | idem | prin RPC (`mr_link_child`, `mr_unlink_child`) |
| `parent_view_codes` | fără privilegiu | propriul cod (hash) | — | propriul rând |
| `board_games`, `duel_games` | fără privilegiu | prin `bg_*` / `duel_*` (definer) | — | doar prin funcții |
| `mr_child_report` (raport copil) | — | — | doar copiii legați (de verificat: corpul funcției nu este în `supabase/*.sql`) | RPC |
| Clasament (`leaderboard`, `leaderboard_total`) | **fără acces** (cere autentificare) | ✅ | ✅ | — |

Legendă: ⚠️ = acces mai larg decât trebuie (eliminat prin migrare la 2026-12-29). Tabele fără privilegii pentru `anon` au răspuns `permission denied` la testare.

## Teste cu roluri sintetice (tranzacții anulate)

| Test | Așteptat | Actual | Rezultat |
|---|---|---|---|
| T1 anonim, `scores` | 0 rânduri | **16 rânduri** | ❌ ESEC (gap real) |
| T2 anonim, `profiles` | 0 rânduri | **4 rânduri** | ❌ ESEC (gap real) |
| T3 anonim, INSERT `parent_settings` | respins | `permission denied` | ✅ |
| T4 autentificat, UPDATE direct `parent_settings` | respins | `permission denied` (tabel) | ✅ |
| T5 `mr_set_parent_settings(true)` cu utilizator sintetic | scrie doar pentru `auth.uid()` | `23503` (nu există rândul părintelui) | ✅ (nu poate alege alt părinte: funcția nu primește id) |
| T6 `leaderboard_total()` autentificat | fără eroare | 1 | ✅ |
| După aplicare pe producție: anonim `scores` / `profiles` | 0 / 0 | ✅
| Propunere (test în tranzacție): eliminare `scores_select`, `profiles_select` (în tranzacție) | anonim 0 / clasament neschimbat | anonim 0 / 0; `leaderboard_total` 1 → 1; `leaderboard('anag',1)` 0 → 0 | ✅ (doar în test) |

Testele sunt în `supabase/tests-p82-roluri.sql`.

## Criteriul „Doar proprietarul poate modifica preferințele proprii”
- ✅ Setările de părinte: scriere doar prin RPC cu `auth.uid()`; fără parametru de identitate (T4, T5).
- ✅ Preferințele de joc (`mr_set_prefs`, `mr_set_favorites`): funcții care iau `v_uid := auth.uid()` și resping `Neautentificat`.
- ⚠️ Profilul: `profiles_update` și „profil propriu – avatar” sunt limitate la `auth.uid() = id` ✅, dar `profiles_select` (public) expune numele tuturor (vezi mai jos).

## Problemă găsită și APLICATĂ pe producție (cu acordul utilizatorului)
**Citire publică a scorurilor și numelor** (`scores_select`, `profiles_select`). Un vizitator anonim poate citi scoruri și nume și le poate lega. Pentru un proiect cu copii, acesta este un risc de confidențialitate. Migrarea `supabase/migrations/2026-12-29_p82_restrict_public_reads.sql` le elimină; testul în tranzacție arată că aplicația (clasamentul și `my_scores`, funcții definer) nu se strică.

**Aplicată** prin `create_migration` (versiunea `20261229150107`, `p82_restrict_public_reads`), după acordul explicit al utilizatorului. Verificare după aplicare: `scores_select` și `profiles_select` nu mai există; anonimul vede 0 rânduri în `scores`; `leaderboard_total` și `my_scores` funcționează pentru utilizator autentificat. Nu am verificat clasamentul în browser.

Rollback: vezi comentariul din `supabase/migrations/2026-12-29_p82_restrict_public_reads.sql`.

## Ce nu s-a verificat
- Nu există un proiect Supabase de test separat (nu am creat branch: necesită plan Pro și acord).
- Testele cu roluri folosesc utilizatori **sintetici**. Nu s-a testat un părinte real legat de un copil real.
- Corpurile RPC-urilor `mr_child_report`, `mr_parent_settings` nu sunt în `supabase/*.sql` versionat (există doar în proiect); verificarea lor completă rămâne deschisă.
