-- P83 — Pseudonime în clasament (Child Safety).
-- Problemă: leaderboard (anonim permis!), leaderboard_total și leaderboard_streaks returnau p.name
-- complet pentru TOȚI jucătorii. Pseudonimizarea din UI era doar cosmetică (numele real ajungea în browser).
-- Soluție: pentru orice rând care NU este al utilizatorului curent, numele devine '#<rang>'
-- (clientul afișează „Jucător <rang>” în limba aleasă). Numele propriu rămâne, ca să se recunoască jucătorul.
-- Semnăturile rămân identice (CREATE OR REPLACE), deci clientul vechi nu se rupe.
-- Aplicare: doar după acord explicit. Rollback: vezi funcțiile originale din supabase/functions-core.sql.

create or replace function public.leaderboard(g text, lv integer)
returns table(name text, avatar text, score integer)
language plpgsql stable security definer set search_path to 'public', 'pg_temp'
as $function$
declare
  v_game text := btrim(coalesce(g, ''));
  v_level integer := coalesce(lv, 0);
begin
  if v_level < 0 or v_level > 3 then
    return;
  end if;
  return query
  select
    case when p.id = auth.uid() then p.name::text
         else '#' || (row_number() over (order by wb.score desc, p.id))::text end,
    p.avatar::text,
    wb.score::int
  from public.weekly_best wb
  join public.profiles p on p.id = wb.user_id
  where wb.game = v_game
    and wb.level = v_level
    and wb.week = (date_trunc('week', now() at time zone 'Europe/Chisinau'))
  order by wb.score desc, p.id
  limit 100;
end;
$function$;

create or replace function public.leaderboard_total()
returns table(name text, avatar text, total integer)
language plpgsql stable security definer set search_path to 'public', 'pg_temp'
as $function$
begin
  if auth.uid() is null then
    raise exception 'Clasamentul este doar pentru conturi.';
  end if;
  return query
  select
    case when p.id = auth.uid() then p.name::text
         else '#' || (row_number() over (order by coalesce(sum(atb.score), 0) desc, p.id))::text end,
    p.avatar::text,
    coalesce(sum(atb.score), 0)::int as total
  from public.all_time_best atb
  join public.profiles p on p.id = atb.user_id
  group by p.id, p.name, p.avatar
  order by total desc, p.id
  limit 100;
end;
$function$;

create or replace function public.leaderboard_streaks(p_limit integer default 30)
returns table(name text, avatar text, current_streak integer, best_streak integer, total_stars integer, badge_count integer)
language plpgsql security definer set search_path to 'public'
as $function$
begin
  if auth.uid() is null then
    raise exception 'Clasamentul este doar pentru conturi.';
  end if;
  return query
  select
    case when q.r_id = auth.uid() then q.r_name
         else '#' || (row_number() over (order by q.r_cur desc, q.r_stars desc, q.r_badges desc, q.r_id))::text end,
    q.r_avatar,
    q.r_cur,
    q.r_best,
    q.r_stars,
    q.r_badges
  from (
    select
      p.id as r_id,
      p.name as r_name,
      p.avatar as r_avatar,
      case
        when up.last_active_day >= ((now() at time zone 'Europe/Chisinau')::date - 1)
          then up.current_streak
        else 0
      end as r_cur,
      up.best_streak as r_best,
      coalesce((select sum(bs.best_stars)::integer from public.user_best_stars bs where bs.user_id = p.id), 0) as r_stars,
      coalesce((select count(*)::integer from public.user_badges ub where ub.user_id = p.id), 0) as r_badges
    from public.profiles p
    join public.user_progress up on up.user_id = p.id
    where up.plays > 0 or up.board_wins > 0 or up.duel_wins > 0
  ) q
  order by q.r_cur desc, q.r_stars desc, q.r_badges desc, q.r_id
  limit greatest(1, least(100, coalesce(p_limit, 30)));
end;
$function$;
