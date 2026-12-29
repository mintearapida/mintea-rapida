-- P82 — teste cu roluri sintetice. Rulează în tranzacție, cu rollback: nu modifică datele.
-- Rezultate așteptate sunt scrise lângă fiecare test. „ESEC” = starea actuală, înainte de P82-propunere.

-- T1 anonim nu citește scoruri individuale. Așteptat: 0. Actual (înainte): 16 → ESEC (rezolvat prin migrarea 2026-12-29).
begin; set local role anon;
select count(*) as t1_anon_scores from public.scores;
rollback;

-- T2 anonim nu citește profile (nume). Așteptat: 0. Actual (înainte): 4 → ESEC (rezolvat prin migrarea 2026-12-29).
begin; set local role anon;
select count(*) as t2_anon_profiles from public.profiles;
rollback;

-- T3 anonim nu scrie setări de părinte. Așteptat: eroare de permisiune. Actual: permission denied (OK).
begin; set local role anon;
insert into public.parent_settings(parent_id) values (gen_random_uuid());
rollback;

-- T4 utilizator autentificat nu are UPDATE direct pe parent_settings. Așteptat: permission denied. Actual: OK.
begin; set local role authenticated;
select set_config('request.jwt.claims', json_build_object('sub', gen_random_uuid()::text, 'role','authenticated')::text, true);
update public.parent_settings set weekly_email_opt_in = weekly_email_opt_in;
rollback;

-- T5 scrierea preferințelor trece doar prin RPC-ul care folosește auth.uid(). Așteptat pentru utilizator sintetic
-- fără rând în profiles/auth: eroare de cheie străină (nu poate scrie pentru alt părinte). Actual: 23503 → OK.
begin; set local role authenticated;
select set_config('request.jwt.claims', json_build_object('sub', gen_random_uuid()::text, 'role','authenticated')::text, true);
select public.mr_set_parent_settings(true);
rollback;

-- T6 clasamentul rămâne funcțional pentru utilizator autentificat. Așteptat: ≥ 0 fără eroare. Actual: total = 1.
begin; set local role authenticated;
select set_config('request.jwt.claims', json_build_object('sub', gen_random_uuid()::text, 'role','authenticated')::text, true);
select count(*) as t6_total from public.leaderboard_total();
rollback;
