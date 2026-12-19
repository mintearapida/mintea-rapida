-- ============================================================
-- Mintea Rapidă — sistemul de progres (mr_*)
-- Streak-uri, badge-uri, statistici zilnice, favorite, preferințe.
-- ============================================================

-- ---------- mr_get_progress ----------
CREATE OR REPLACE FUNCTION public.mr_get_progress()
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  v_uid uuid := auth.uid();
  v_prog public.user_progress%rowtype;
  v_active_days jsonb;
  v_daily jsonb;
  v_badges jsonb;
  v_recent jsonb;
begin
  if v_uid is null then
    raise exception 'Neautentificat';
  end if;

  insert into public.user_progress (user_id)
  values (v_uid)
  on conflict (user_id) do nothing;

  select * into v_prog
  from public.user_progress
  where user_id = v_uid;

  select coalesce(jsonb_agg(to_char(d.day, 'YYYY-MM-DD') order by d.day asc), '[]'::jsonb)
  into v_active_days
  from (
    select day from public.user_daily_stats
    where user_id = v_uid
    order by day desc
    limit 60
  ) d;

  select coalesce(
    jsonb_object_agg(
      to_char(d.day, 'YYYY-MM-DD'),
      jsonb_build_object(
        'plays', d.plays,
        'records', d.records,
        'starsEarned', d.stars_earned,
        'bestByGame', d.best_by_game
      )
    ),
    '{}'::jsonb
  )
  into v_daily
  from (
    select day, plays, records, stars_earned, best_by_game
    from public.user_daily_stats
    where user_id = v_uid
    order by day desc
    limit 14
  ) d;

  select coalesce(jsonb_agg(b.badge_id order by b.unlocked_at asc), '[]'::jsonb)
  into v_badges
  from public.user_badges b
  where b.user_id = v_uid;

  select coalesce(
    jsonb_agg(
      jsonb_build_object(
        'gameId', r.game_id,
        'level', r.level,
        'score', r.score,
        'stars', r.stars,
        'isRecord', r.is_record,
        'at', (extract(epoch from r.played_at) * 1000)::bigint
      )
      order by r.played_at desc
    ),
    '[]'::jsonb
  )
  into v_recent
  from (
    select game_id, level, score, stars, is_record, played_at
    from public.user_recent_plays
    where user_id = v_uid
    order by played_at desc
    limit 8
  ) r;

  return jsonb_build_object(
    'plays', v_prog.plays,
    'totalPoints', v_prog.total_points,
    'recordsBroken', v_prog.records_broken,
    'perfectRounds', v_prog.perfect_rounds,
    'bestCombo', v_prog.best_combo,
    'gamesPlayed', to_jsonb(coalesce(v_prog.games_played, '{}')),
    'boardWins', v_prog.board_wins,
    'duelWins', v_prog.duel_wins,
    'currentStreak', v_prog.current_streak,
    'bestStreak', v_prog.best_streak,
    'activeDays', v_active_days,
    'daily', v_daily,
    'unlockedBadges', v_badges,
    'recent', v_recent,
    'favorites', to_jsonb(coalesce(v_prog.favorites, '{}')),
    'prefs', jsonb_build_object(
      'countdown', v_prog.pref_countdown,
      'sound', v_prog.pref_sound,
      'vibrate', v_prog.pref_vibrate
    )
  );
end;
$function$;

-- ---------- mr_record_round ----------
CREATE OR REPLACE FUNCTION public.mr_record_round(p_game text, p_level integer, p_score integer, p_is_record boolean DEFAULT false, p_correct integer DEFAULT 0, p_mistakes integer DEFAULT 0, p_max_combo integer DEFAULT 0, p_day date DEFAULT NULL::date)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  v_uid uuid := auth.uid();
  v_lv smallint := greatest(0, least(3, coalesce(p_level, 0)))::smallint;
  v_sc integer := greatest(0, least(2000, coalesce(p_score, 0)));
  v_corr integer := greatest(0, least(300, coalesce(p_correct, 0)));
  v_miss integer := greatest(0, least(300, coalesce(p_mistakes, 0)));
  v_combo integer := greatest(0, least(200, coalesce(p_max_combo, 0)));
  v_day date := public.mr_safe_day(p_day);
  v_stars smallint;
  v_prev_best integer := 0;
  v_is_rec boolean;
  v_is_perfect boolean;
  v_sync record;
  v_old_day_best integer := 0;
begin
  if v_uid is null then
    raise exception 'Neautentificat';
  end if;
  if not public.mr_is_valid_game(p_game, false) then
    raise exception 'Joc invalid: %', p_game;
  end if;

  v_stars := public.mr_calc_stars(p_game, v_sc, v_lv);

  insert into public.user_progress (user_id)
  values (v_uid)
  on conflict (user_id) do nothing;

  select bs.best_score into v_prev_best
  from public.user_best_stars bs
  where bs.user_id = v_uid and bs.game_id = p_game and bs.level = v_lv;

  v_prev_best := coalesce(v_prev_best, 0);
  v_is_rec := (v_sc > 0) and (v_sc > v_prev_best or (coalesce(p_is_record, false) and v_prev_best = 0));
  v_is_perfect := (v_stars = 3 and v_miss = 0 and v_corr > 0);

  insert into public.user_best_stars (user_id, game_id, level, best_score, best_stars, updated_at)
  values (v_uid, p_game, v_lv, v_sc, v_stars, now())
  on conflict (user_id, game_id, level) do update
    set best_score = greatest(public.user_best_stars.best_score, excluded.best_score),
        best_stars = greatest(public.user_best_stars.best_stars, excluded.best_stars),
        updated_at = now();

  update public.user_progress up
  set plays          = up.plays + 1,
      total_points   = up.total_points + v_sc,
      records_broken = up.records_broken + case when v_is_rec then 1 else 0 end,
      perfect_rounds = up.perfect_rounds + case when v_is_perfect then 1 else 0 end,
      best_combo     = greatest(up.best_combo, v_combo),
      games_played   = case
        when p_game = any(up.games_played) then up.games_played
        else array_append(up.games_played, p_game)
      end,
      updated_at     = now()
  where up.user_id = v_uid;

  select coalesce((d.best_by_game ->> p_game)::integer, 0)
  into v_old_day_best
  from public.user_daily_stats d
  where d.user_id = v_uid and d.day = v_day;

  v_old_day_best := coalesce(v_old_day_best, 0);

  insert into public.user_daily_stats (user_id, day, plays, records, stars_earned, best_by_game, updated_at)
  values (
    v_uid,
    v_day,
    1,
    case when v_is_rec then 1 else 0 end,
    v_stars,
    jsonb_build_object(p_game, v_sc),
    now()
  )
  on conflict (user_id, day) do update
    set plays        = public.user_daily_stats.plays + 1,
        records      = public.user_daily_stats.records + case when v_is_rec then 1 else 0 end,
        stars_earned = public.user_daily_stats.stars_earned + v_stars,
        best_by_game = public.user_daily_stats.best_by_game ||
                       jsonb_build_object(
                         p_game,
                         greatest(
                           coalesce((public.user_daily_stats.best_by_game ->> p_game)::integer, 0),
                           v_sc
                         )
                       ),
        updated_at   = now();

  insert into public.user_recent_plays (
    user_id, game_id, level, score, stars, is_record,
    correct_count, mistakes_count, max_combo
  )
  values (
    v_uid, p_game, v_lv, v_sc, v_stars, v_is_rec,
    v_corr, v_miss, v_combo
  );

  -- Păstrăm doar ultimele 20 de runde per copil (bază de date rapidă și mică)
  delete from public.user_recent_plays rp
  where rp.user_id = v_uid
    and rp.id not in (
      select id from public.user_recent_plays
      where user_id = v_uid
      order by played_at desc, id desc
      limit 20
    );

  select * into v_sync
  from public.mr_internal_sync_streak_and_badges(v_uid, v_day);

  return jsonb_build_object(
    'stars', v_stars,
    'isRecord', v_is_rec,
    'currentStreak', v_sync.current_streak,
    'bestStreak', v_sync.best_streak,
    'newlyUnlocked', to_jsonb(coalesce(v_sync.newly_unlocked, '{}'))
  );
end;
$function$;

-- ---------- mr_record_special_win ----------
CREATE OR REPLACE FUNCTION public.mr_record_special_win(p_kind text, p_day date DEFAULT NULL::date)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  v_uid uuid := auth.uid();
  v_day date := public.mr_safe_day(p_day);
  v_sync record;
begin
  if v_uid is null then
    raise exception 'Neautentificat';
  end if;
  if p_kind not in ('board', 'duel') then
    raise exception 'Tip invalid: %', p_kind;
  end if;

  insert into public.user_progress (user_id)
  values (v_uid)
  on conflict (user_id) do nothing;

  update public.user_progress up
  set board_wins = up.board_wins + case when p_kind = 'board' then 1 else 0 end,
      duel_wins  = up.duel_wins  + case when p_kind = 'duel'  then 1 else 0 end,
      updated_at = now()
  where up.user_id = v_uid;

  insert into public.user_daily_stats (user_id, day, plays, updated_at)
  values (v_uid, v_day, 0, now())
  on conflict (user_id, day) do update
    set updated_at = now();

  select * into v_sync
  from public.mr_internal_sync_streak_and_badges(v_uid, v_day);

  return jsonb_build_object(
    'currentStreak', v_sync.current_streak,
    'bestStreak', v_sync.best_streak,
    'newlyUnlocked', to_jsonb(coalesce(v_sync.newly_unlocked, '{}'))
  );
end;
$function$;

-- ---------- mr_internal_sync_streak_and_badges ----------
CREATE OR REPLACE FUNCTION public.mr_internal_sync_streak_and_badges(p_uid uuid, p_today date)
 RETURNS TABLE(current_streak integer, best_streak integer, newly_unlocked text[])
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  v_cur integer := 0;
  v_best integer := 0;
  v_run integer := 0;
  v_prev date := null;
  v_cursor date := p_today;
  v_day date;
  v_has_today boolean;
  v_prog public.user_progress%rowtype;
  v_total_stars integer := 0;
  v_distinct_games integer := 0;
  v_has_adv_hero boolean := false;
  v_max_streak integer := 0;
  v_candidates text[] := '{}';
  v_added text[] := '{}';
  v_bid text;
begin
  select exists(
    select 1 from public.user_daily_stats d
    where d.user_id = p_uid and d.day = p_today
  ) into v_has_today;

  if not v_has_today then
    v_cursor := p_today - 1;
  end if;

  loop
    exit when not exists(
      select 1 from public.user_daily_stats d
      where d.user_id = p_uid and d.day = v_cursor
    );
    v_cur := v_cur + 1;
    v_cursor := v_cursor - 1;
  end loop;

  for v_day in
    select d.day
    from public.user_daily_stats d
    where d.user_id = p_uid
    order by d.day asc
  loop
    if v_prev is not null and (v_day - v_prev) = 1 then
      v_run := v_run + 1;
    else
      v_run := 1;
    end if;
    if v_run > v_best then
      v_best := v_run;
    end if;
    v_prev := v_day;
  end loop;

  update public.user_progress up
  set current_streak = v_cur,
      best_streak = greatest(up.best_streak, v_best),
      last_active_day = coalesce(
        (select max(d.day) from public.user_daily_stats d where d.user_id = p_uid),
        up.last_active_day
      ),
      updated_at = now()
  where up.user_id = p_uid
  returning * into v_prog;

  select coalesce(sum(bs.best_stars), 0),
         coalesce(bool_or(bs.level = 3 and bs.best_stars >= 2), false)
  into v_total_stars, v_has_adv_hero
  from public.user_best_stars bs
  where bs.user_id = p_uid;

  select count(distinct g)
  into v_distinct_games
  from (
    select unnest(coalesce(v_prog.games_played, '{}')) as g
    union
    select bs.game_id as g
    from public.user_best_stars bs
    where bs.user_id = p_uid and bs.best_score > 0
  ) t;

  v_max_streak := greatest(v_prog.current_streak, v_prog.best_streak);

  if v_prog.plays >= 1              then v_candidates := array_append(v_candidates, 'first_step'); end if;
  if v_prog.plays >= 10             then v_candidates := array_append(v_candidates, 'warmup_10'); end if;
  if v_prog.plays >= 30             then v_candidates := array_append(v_candidates, 'marathon_30'); end if;
  if v_prog.records_broken >= 5     then v_candidates := array_append(v_candidates, 'record_hunter'); end if;
  if v_max_streak >= 3              then v_candidates := array_append(v_candidates, 'streak_3'); end if;
  if v_prog.best_combo >= 5         then v_candidates := array_append(v_candidates, 'combo_5'); end if;
  if v_prog.perfect_rounds >= 1     then v_candidates := array_append(v_candidates, 'sharpshooter'); end if;
  if v_total_stars >= 12            then v_candidates := array_append(v_candidates, 'star_12'); end if;
  if v_total_stars >= 36            then v_candidates := array_append(v_candidates, 'star_36'); end if;
  if v_distinct_games >= 4          then v_candidates := array_append(v_candidates, 'explorer_4'); end if;
  if v_has_adv_hero                 then v_candidates := array_append(v_candidates, 'advanced_hero'); end if;
  if (v_prog.board_wins + v_prog.duel_wins) >= 1 then
    v_candidates := array_append(v_candidates, 'strategist');
  end if;

  foreach v_bid in array v_candidates loop
    insert into public.user_badges (user_id, badge_id)
    values (p_uid, v_bid)
    on conflict (user_id, badge_id) do nothing;
    if found then
      v_added := array_append(v_added, v_bid);
    end if;
  end loop;

  return query select v_prog.current_streak, v_prog.best_streak, v_added;
end;
$function$;

-- ---------- mr_set_favorites ----------
CREATE OR REPLACE FUNCTION public.mr_set_favorites(p_favorites text[])
 RETURNS text[]
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  v_uid uuid := auth.uid();
  v_clean text[] := '{}';
  v_item text;
begin
  if v_uid is null then
    raise exception 'Neautentificat';
  end if;

  foreach v_item in array coalesce(p_favorites, '{}') loop
    exit when cardinality(v_clean) >= 6;
    if public.mr_is_valid_game(v_item, true) and not (v_item = any(v_clean)) then
      v_clean := array_append(v_clean, v_item);
    end if;
  end loop;

  insert into public.user_progress (user_id, favorites, updated_at)
  values (v_uid, v_clean, now())
  on conflict (user_id) do update
    set favorites = excluded.favorites,
        updated_at = now();

  return v_clean;
end;
$function$;

-- ---------- mr_set_prefs ----------
CREATE OR REPLACE FUNCTION public.mr_set_prefs(p_countdown boolean DEFAULT false, p_sound boolean DEFAULT true, p_vibrate boolean DEFAULT true)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  v_uid uuid := auth.uid();
begin
  if v_uid is null then
    raise exception 'Neautentificat';
  end if;

  insert into public.user_progress (user_id, pref_countdown, pref_sound, pref_vibrate, updated_at)
  values (v_uid, coalesce(p_countdown, false), coalesce(p_sound, true), coalesce(p_vibrate, true), now())
  on conflict (user_id) do update
    set pref_countdown = excluded.pref_countdown,
        pref_sound     = excluded.pref_sound,
        pref_vibrate   = excluded.pref_vibrate,
        updated_at     = now();

  return jsonb_build_object(
    'countdown', coalesce(p_countdown, false),
    'sound', coalesce(p_sound, true),
    'vibrate', coalesce(p_vibrate, true)
  );
end;
$function$;

-- ---------- mr_sync_existing_scores ----------
CREATE OR REPLACE FUNCTION public.mr_sync_existing_scores()
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  v_uid uuid := auth.uid();
  v_rec record;
  v_sc integer;
  v_stars smallint;
  v_imported integer := 0;
  v_sync record;
begin
  if v_uid is null then
    raise exception 'Neautentificat';
  end if;

  insert into public.user_progress (user_id)
  values (v_uid)
  on conflict (user_id) do nothing;

  if to_regprocedure('public.my_scores()') is not null then
    begin
      for v_rec in execute
        'select game::text as g, level::int as lv, score::int as sc
         from public.my_scores()
         where coalesce(weekly, false) = false'
      loop
        if v_rec.lv between 0 and 3 and public.mr_is_valid_game(v_rec.g, false) then
          v_sc := greatest(0, least(2000, coalesce(v_rec.sc, 0)));
          if v_sc > 0 then
            v_stars := public.mr_calc_stars(v_rec.g, v_sc, v_rec.lv);
            insert into public.user_best_stars (user_id, game_id, level, best_score, best_stars, updated_at)
            values (v_uid, v_rec.g, v_rec.lv::smallint, v_sc, v_stars, now())
            on conflict (user_id, game_id, level) do update
              set best_score = greatest(public.user_best_stars.best_score, excluded.best_score),
                  best_stars = greatest(public.user_best_stars.best_stars, excluded.best_stars),
                  updated_at = now();
            v_imported := v_imported + 1;
          end if;
        end if;
      end loop;
    exception when others then
      -- Dacă my_scores() are alt tip de retur, ignorăm fără eroare
      null;
    end;
  end if;

  select * into v_sync
  from public.mr_internal_sync_streak_and_badges(v_uid, public.mr_safe_day(null));

  return jsonb_build_object(
    'imported', v_imported,
    'newlyUnlocked', to_jsonb(coalesce(v_sync.newly_unlocked, '{}'))
  );
end;
$function$;
