-- ============================================================
-- Mintea Rapidă — funcții de bază (anti-cheat inclus)
-- ============================================================

-- ---------- week_start (lunea, în fusul Europe/Chisinau) ----------
CREATE OR REPLACE FUNCTION public.week_start()
 RETURNS date
 LANGUAGE sql
 STABLE
AS $function$
  select ((now() at time zone 'Europe/Chisinau')::date - ((extract(isodow from (now() at time zone 'Europe/Chisinau'))::int + 6) % 7))::date
$function$;

-- ---------- handle_new_user (profil la înregistrare) ----------
CREATE OR REPLACE FUNCTION public.handle_new_user()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
BEGIN
  INSERT INTO public.profiles (id, name, avatar)
  VALUES (
    new.id,
    COALESCE(NULLIF(new.raw_user_meta_data->>'name', ''), split_part(new.email, '@', 1), 'Elev'),
    COALESCE(
      NULLIF(new.raw_user_meta_data->>'avatar', ''),
      (ARRAY['🦊','🐼','🦁','🐍','🐵','🦄','🐰','🐯','🐮','🐷','🐶','🐬'])
        [1 + (get_byte(decode(md5(new.id::text), 'hex'), 0) % 12)]
    )
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN new;
END $function$;

-- ---------- mr_is_valid_game (whitelist-ul de jocuri) ----------
-- 2026-12-14: + 'sent','syn','pattern','money','cal' (jocuri reale din client,
-- care lipseau și pentru care CHECK-urile user_best_stars/user_recent_plays picau).
CREATE OR REPLACE FUNCTION public.mr_is_valid_game(p_game text, p_include_online boolean DEFAULT false)
RETURNS boolean
LANGUAGE sql
IMMUTABLE
AS $fn$
  select p_game = any (
    case
      when p_include_online then array[
        'calc','flash','read','pairs','color','digits','react','odd','order','cmp',
        'simon','count','blank','green','seq','even','tbl','tf','mx','miss','typo',
        'vow','abc','recall','size','dice','logic','est','rev','anag','pic','syl',
        'lcount','back','where','pat','nback','gone','hunt','clock',
        'sent','syn','pattern','money','cal',
        'chess','dame','duel'
      ]
      else array[
        'calc','flash','read','pairs','color','digits','react','odd','order','cmp',
        'simon','count','blank','green','seq','even','tbl','tf','mx','miss','typo',
        'vow','abc','recall','size','dice','logic','est','rev','anag','pic','syl',
        'lcount','back','where','pat','nback','gone','hunt','clock',
        'sent','syn','pattern','money','cal'
      ]
    end
  );
$fn$;

-- ---------- mr_calc_stars (praguri identice cu clientul: progress.ts getStarThresholds) ----------
CREATE OR REPLACE FUNCTION public.mr_calc_stars(p_game text, p_score integer, p_level integer)
 RETURNS smallint
 LANGUAGE plpgsql
 STABLE
AS $function$
declare
  v_score integer := greatest(0, coalesce(p_score, 0));
  v_level integer := greatest(0, coalesce(p_level, 0));
  t1 integer;
  t2 integer;
  t3 integer;
begin
  if p_game in ('count', 'est') then
    t1 := 6; t2 := 10; t3 := 15;
    return case when v_score >= t3 then 3 when v_score >= t2 then 2 when v_score >= t1 then 1 else 0 end;
  end if;

  if p_game in ('dice', 'gone', 'recall', 'nback', 'back') then
    t1 := 20 + v_level * 10;
    t2 := 35 + v_level * 15;
    t3 := 55 + v_level * 20;
    return case when v_score >= t3 then 3 when v_score >= t2 then 2 when v_score >= t1 then 1 else 0 end;
  end if;

  if p_game in ('pairs', 'size', 'rev', 'pic', 'where') then
    t1 := 200 + v_level * 100;
    t2 := 350 + v_level * 150;
    t3 := 550 + v_level * 200;
    return case when v_score >= t3 then 3 when v_score >= t2 then 2 when v_score >= t1 then 1 else 0 end;
  end if;

  if p_game in ('logic', 'lcount', 'pat', 'hunt', 'clock', 'simon', 'seq', 'mx', 'blank', 'green', 'sent') then
    t1 := 15 + v_level * 5;
    t2 := 25 + v_level * 10;
    t3 := 40 + v_level * 15;
    return case when v_score >= t3 then 3 when v_score >= t2 then 2 when v_score >= t1 then 1 else 0 end;
  end if;

  if p_game in ('read', 'tbl') then
    t1 := 300 + v_level * 100;
    t2 := 550 + v_level * 150;
    t3 := 900 + v_level * 250;
    return case when v_score >= t3 then 3 when v_score >= t2 then 2 when v_score >= t1 then 1 else 0 end;
  end if;

  t1 := 500 + v_level * 250;
  t2 := 1000 + v_level * 400;
  t3 := 1700 + v_level * 600;
  return case when v_score >= t3 then 3 when v_score >= t2 then 2 when v_score >= t1 then 1 else 0 end;
end;
$function$;

-- ---------- mr_safe_day (ziua de "azi", cu toleranță ±1 zi) ----------
CREATE OR REPLACE FUNCTION public.mr_safe_day(p_day date DEFAULT NULL::date)
 RETURNS date
 LANGUAGE plpgsql
 STABLE
AS $function$
declare
  v_today date := (now() at time zone 'Europe/Chisinau')::date;
begin
  if p_day is null then
    return v_today;
  end if;
  if p_day > v_today + 1 or p_day < v_today - 1 then
    return v_today;
  end if;
  return p_day;
end;
$function$;

-- ---------- submit_score ----------
-- 2026-12-14 (migrare fix_score_validation_and_game_whitelist):
--   * whitelist real: mr_is_valid_game(g, true) — înainte se accepta ORICE text;
--   * plafon 2000 (aliniat cu user_best_stars/user_recent_plays); înainte 10000.
CREATE OR REPLACE FUNCTION public.submit_score(g text, lv integer, sc integer)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public', 'pg_temp'
AS $fn$
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'submit_score: autentificare necesară';
  END IF;
  IF NOT public.mr_is_valid_game(btrim(coalesce(g, '')), true) THEN
    RAISE EXCEPTION 'submit_score: joc invalid';
  END IF;
  IF lv < 0 OR lv > 9 THEN
    RAISE EXCEPTION 'submit_score: nivel invalid (%)', lv;
  END IF;
  INSERT INTO public.scores (user_id, game, level, score)
  VALUES (auth.uid(), btrim(g), lv, GREATEST(0, LEAST(coalesce(sc, 0), 2000)));
END
$fn$;

-- ---------- my_scores ----------
CREATE OR REPLACE FUNCTION public.my_scores()
 RETURNS TABLE(game text, level integer, score integer, weekly boolean)
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
  select s.game::text,
         s.level::int,
         max(s.score)::int as score,
         false as weekly
  from public.scores s
  where s.user_id = (select auth.uid())
  group by s.game, s.level

  union all

  select w.game::text,
         w.level::int,
         w.score::int,
         true as weekly
  from public.weekly_best w
  where w.user_id = (select auth.uid())
    and w.week = date_trunc('week', now() at time zone 'Europe/Chisinau')
$function$;

-- ---------- set_profile ----------
CREATE OR REPLACE FUNCTION public.set_profile(p_name text, p_avatar text)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
declare
  v_name text := btrim(coalesce(p_name, ''));
  v_avatar text := btrim(coalesce(p_avatar, ''));
begin
  if auth.uid() is null then
    raise exception 'Neautentificat';
  end if;
  if char_length(v_name) < 1 or char_length(v_name) > 24 then
    raise exception 'Nume invalid';
  end if;
  if char_length(v_avatar) < 1 or char_length(v_avatar) > 8 then
    raise exception 'Avatar invalid';
  end if;

  insert into public.profiles (id, name, avatar)
  values (auth.uid(), v_name, v_avatar)
  on conflict (id) do update
    set name = excluded.name,
        avatar = excluded.avatar;
end;
$function$;

-- ---------- leaderboard ----------
CREATE OR REPLACE FUNCTION public.leaderboard(g text, lv integer)
 RETURNS TABLE(name text, avatar text, score integer)
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
declare
  v_game text := btrim(coalesce(g, ''));
  v_level integer := coalesce(lv, 0);
  v_week_start timestamptz := date_trunc('week', now() at time zone 'Europe/Chisinau') at time zone 'Europe/Chisinau';
begin
  if v_level < 0 or v_level > 3 then
    return;
  end if;

  return query
  select p.name::text,
         p.avatar::text,
         wb.score::int
  from public.weekly_best wb
  join public.profiles p on p.id = wb.user_id
  where wb.game = v_game
    and wb.level = v_level
    and wb.week = (date_trunc('week', now() at time zone 'Europe/Chisinau'))
  order by wb.score desc, p.name asc
  limit 100;
end;
$function$;

-- ---------- leaderboard_total ----------
CREATE OR REPLACE FUNCTION public.leaderboard_total()
 RETURNS TABLE(name text, avatar text, total integer)
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
begin
  if auth.uid() is null then
    raise exception 'Clasamentul este doar pentru conturi.';
  end if;

  return query
  select p.name::text,
         p.avatar::text,
         coalesce(sum(atb.score), 0)::int as total
  from public.all_time_best atb
  join public.profiles p on p.id = atb.user_id
  group by p.id, p.name, p.avatar
  order by total desc, p.name asc
  limit 100;
end;
$function$;

-- ---------- leaderboard_streaks ----------
CREATE OR REPLACE FUNCTION public.leaderboard_streaks(p_limit integer DEFAULT 30)
 RETURNS TABLE(name text, avatar text, current_streak integer, best_streak integer, total_stars integer, badge_count integer)
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
begin
  if auth.uid() is null then
    raise exception 'Clasamentul este doar pentru conturi.';
  end if;

  return query
  select
    q.r_name,
    q.r_avatar,
    q.r_cur,
    q.r_best,
    q.r_stars,
    q.r_badges
  from (
    select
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
  order by q.r_cur desc, q.r_stars desc, q.r_badges desc, q.r_name asc
  limit greatest(1, least(100, coalesce(p_limit, 30)));
end;
$function$;
