-- P82 — APLICATĂ pe producție (acord explicit al utilizatorului, 2026-12-29). Versiune Supabase: 20261229150107.
--
-- Motiv: politicile actuale permit citirea publică a datelor copiilor:
--   scores_select   (SELECT, rol public, using true) → anonimul vede user_id, joc, nivel, scor, dată
--   profiles_select (SELECT, rol public, using true) → anonimul vede nume și avatar
-- Aplicația nu citește direct `scores`; clasamentul și `my_scores` sunt funcții SECURITY DEFINER
-- (leaderboard, leaderboard_total, my_scores), deci rămân funcționale.
-- Verificat într-o tranzacție anulată (rollback): după eliminare, anonimul vede 0 rânduri în scores și profiles;
-- leaderboard_total = 1 și leaderboard('anag',1) = 0, la fel ca înainte.
--
-- Rollback: recreați politicile (vezi mai jos).

begin;

drop policy if exists scores_select on public.scores;
drop policy if exists profiles_select on public.profiles;

-- Rămâne: profil propriu (citire/avatar) pentru authenticated; scoruri proprii prin my_scores (definer).

commit;

-- ROLLBACK (dacă este nevoie):
-- create policy scores_select on public.scores for select to public using (true);
-- create policy profiles_select on public.profiles for select to public using (true);
