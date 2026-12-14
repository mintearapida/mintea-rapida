# Supabase — Mintea Rapidă

Acest folder este **sursa de adevăr versionată** a schemei DB a proiectului
(`hqqdijquzafodbvxxlbl`, eu-central-1, PG 17). Înlocuiește fișierul vechi
`SUPABASE_SETUP.sql` (care era incomplet și conținea doar schema „veche”).

## Conținut

| Fișier | Ce conține |
|---|---|
| `schema.sql` | Tabele, constrângeri (CHECK/FK/PK) și view-uri (`all_time_best`, `weekly_best`) |
| `functions-core.sql` | `submit_score` (anti-cheat!), `my_scores`, `leaderboard*`, `set_profile`, `week_start`, `handle_new_user`, `mr_is_valid_game`, `mr_calc_stars`, `mr_safe_day` |
| `functions-online.sql` | Jocurile online în timp real: `bg_*` (șah/dame) și `duel_*` |
| `functions-progress.sql` | Sistemul de progres: `mr_record_round`, `mr_get_progress`, `mr_internal_sync_streak_and_badges`, `mr_set_favorites`, `mr_set_prefs`, `mr_sync_existing_scores`, `mr_record_special_win` |
| `migrations/` | Migrările aplicate cronologic (istoric) |

## Reguli de securitate (importante)

- **Fiecare funcție `SECURITY DEFINER` are `SET search_path = 'public', 'pg_temp'`** (anti search-path hijack).
- `submit_score` validează jocul prin `mr_is_valid_game(g, true)` și **plafonează scorul la 2000**
  (aliniat cu CHECK-urile `user_best_stars` / `user_recent_plays`, care cer `score ≤ 2000`).
- `mr_is_valid_game` conține **toate cele 48 de id-uri de joc din `src/lib/constants.ts`**
  (45 solo + `chess`,`dame`,`duel`). Versiunea veche lipsea 5 jocuri reale:
  `sent`, `syn`, `pattern`, `money`, `cal` — sync-ul pică silențios pentru ele.
- RLS: `scores`, `user_*`, `profiles` = clientul scrie DOAR rândurile proprii
  (`user_id = auth.uid()`); `board_games`/`duel_games` sunt mutate DOAR prin funcții.
- `scores_backup_old` = tabel de arhivă (mutat din `weekly_best`), nu se atinge.

## Cum se aplică pe un proiect nou (ordine)

```bash
psql "$DB_URL" -f supabase/schema.sql
psql "$DB_URL" -f supabase/functions-core.sql
psql "$DB_URL" -f supabase/functions-online.sql
psql "$DB_URL" -f supabase/functions-progress.sql
```

## Istoric migrări

- `2026-12-14_fix_score_validation_and_game_whitelist` — `submit_score` primește
  whitelist + plafon 2000; `mr_is_valid_game` primește `sent,syn,pattern,money,cal`.
