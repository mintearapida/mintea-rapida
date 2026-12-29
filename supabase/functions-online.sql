-- ⚠️ ÎNVECHIT (verificat la 2026-12-28 în proiectul Supabase live `hqqdijquzafodbvxxlbl`):
--   Baza live are semnături diferite: duel_get(gid), duel_answer(gid, idx), duel_view(d, me),
--   bg_move(gid, uci, new_fen, outcome), bg_get/bg_view/bg_join/bg_draw/bg_resign/bg_cancel.
--   Clientul (src/components/DuelGame.tsx, BoardGames.tsx) folosește versiunea LIVE.
--   Nu rula acest fișier peste baza live. Sursa de adevăr e baza live; de exportat înainte de modificări.
-- ============================================================
-- Mintea Rapidă — jocuri online (șah/dame + dueluri de calcul)
-- Toate mutările se fac DOAR prin aceste funcții (RLS blochează scrierea directă).
-- ============================================================

-- ======================= ȘAH / DAME (bg_*) =======================

CREATE OR REPLACE FUNCTION public.bg_get(p_kind text, p_timeout_secs integer DEFAULT 15)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
declare
  v_uid uuid := auth.uid();
  v_kind text := coalesce(p_kind, 'chess');
  v_row public.board_games%rowtype;
  v_neutral uuid;
begin
  if v_uid is null then
    raise exception 'Autentificare necesară';
  end if;

  perform public.bg_expire();

  select * into v_row
  from public.board_games g
  where g.kind = v_kind and g.status = 'waiting'
  order by g.created_at asc
  limit 1;

  if v_row.id is not null and v_row.creator <> v_uid then
    if v_row.black_id is null or v_row.black_id = v_row.creator then
      update public.board_games
      set black_id = v_uid,
          status = 'active',
          last_seen = now(),
          last_move_at = now()
      where id = v_row.id
      returning * into v_row;
    end if;
    return jsonb_build_object('id', v_row.id, 'color', 'black', 'status', v_row.status);
  end if;

  select gen_random_uuid() into v_neutral;
  insert into public.board_games (kind, creator, white_id, black_id, status, fen, turn)
  values (v_kind, v_uid, v_uid, v_neutral, 'waiting',
          case when v_kind = 'checkers' then
            '[FEN "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1"]'
          else
            'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1'
          end,
          'w')
  returning * into v_row;

  return jsonb_build_object('id', v_row.id, 'color', 'white', 'status', 'waiting');
end;
$function$;

CREATE OR REPLACE FUNCTION public.bg_join(p_game_id uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
declare
  v_uid uuid := auth.uid();
  v_row public.board_games%rowtype;
begin
  if v_uid is null then
    raise exception 'Autentificare necesară';
  end if;

  perform public.bg_expire();

  select * into v_row from public.board_games where id = p_game_id for update;

  if v_row.id is null then
    return jsonb_build_object('error', 'not_found');
  end if;

  if v_row.status = 'waiting' and (v_row.black_id is null or v_row.black_id = v_row.creator) then
    update public.board_games
    set black_id = v_uid, status = 'active', last_seen = now(), last_move_at = now()
    where id = p_game_id
    returning * into v_row;
    return jsonb_build_object('id', v_row.id, 'color', 'black', 'status', 'active');
  end if;

  if v_row.white_id = v_uid or v_row.black_id = v_uid then
    update public.board_games set last_seen = now() where id = p_game_id;
    return jsonb_build_object('id', v_row.id, 'color', case when v_row.white_id = v_uid then 'white' else 'black' end, 'status', v_row.status);
  end if;

  return jsonb_build_object('error', 'game_full');
end;
$function$;

CREATE OR REPLACE FUNCTION public.bg_move(p_game_id uuid, p_from text, p_to text, p_promo text DEFAULT NULL::text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
declare
  v_uid uuid := auth.uid();
  v_row public.board_games%rowtype;
  v_expected text;
begin
  if v_uid is null then
    raise exception 'Autentificare necesară';
  end if;

  select * into v_row from public.board_games where id = p_game_id for update;

  if v_row.id is null then
    return jsonb_build_object('error', 'not_found');
  end if;
  if v_row.status <> 'active' then
    return jsonb_build_object('error', 'not_active');
  end if;

  if v_row.white_id = v_uid then
    v_expected := 'w';
  elsif v_row.black_id = v_uid then
    v_expected := 'b';
  else
    return jsonb_build_object('error', 'not_player');
  end if;

  if v_row.turn <> v_expected then
    return jsonb_build_object('error', 'not_your_turn');
  end if;

  if p_from !~ '^[a-h][1-8]$' or p_to !~ '^[a-h][1-8]$' then
    return jsonb_build_object('error', 'bad_move');
  end if;

  update public.board_games
  set turn = case when v_row.turn = 'w' then 'b' else 'w' end,
      last_move = p_from || p_to || coalesce(p_promo, ''),
      last_move_at = now(),
      last_seen = now()
  where id = p_game_id
  returning * into v_row;

  return jsonb_build_object('status', 'ok', 'turn', v_row.turn, 'last_move', v_row.last_move);
end;
$function$;

CREATE OR REPLACE FUNCTION public.bg_resign(p_game_id uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
declare
  v_uid uuid := auth.uid();
  v_row public.board_games%rowtype;
begin
  if v_uid is null then
    raise exception 'Autentificare necesară';
  end if;

  select * into v_row from public.board_games where id = p_game_id for update;
  if v_row.id is null then
    return jsonb_build_object('error', 'not_found');
  end if;
  if v_row.status <> 'active' then
    return jsonb_build_object('status', v_row.status);
  end if;

  if v_row.white_id = v_uid then
    update public.board_games set status='finished', result='black', reason='resign', last_seen=now() where id = p_game_id;
    return jsonb_build_object('status', 'finished', 'winner', 'black');
  elsif v_row.black_id = v_uid then
    update public.board_games set status='finished', result='white', reason='resign', last_seen=now() where id = p_game_id;
    return jsonb_build_object('status', 'finished', 'winner', 'white');
  end if;

  return jsonb_build_object('error', 'not_player');
end;
$function$;

CREATE OR REPLACE FUNCTION public.bg_draw(p_game_id uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
declare
  v_uid uuid := auth.uid();
  v_row public.board_games%rowtype;
  v_other uuid;
begin
  if v_uid is null then
    raise exception 'Autentificare necesară';
  end if;

  select * into v_row from public.board_games where id = p_game_id for update;
  if v_row.id is null or v_row.status <> 'active' then
    return jsonb_build_object('error', 'not_active');
  end if;

  if v_row.white_id = v_uid then
    v_other := v_row.black_id;
  elsif v_row.black_id = v_uid then
    v_other := v_row.white_id;
  else
    return jsonb_build_object('error', 'not_player');
  end if;

  if v_row.draw_offer_by = v_other then
    update public.board_games set status='finished', result='draw', reason='agreement', last_seen=now() where id = p_game_id;
    return jsonb_build_object('status', 'finished', 'winner', 'draw');
  end if;

  update public.board_games set draw_offer_by = v_uid, last_seen = now() where id = p_game_id;
  return jsonb_build_object('status', 'offer_sent');
end;
$function$;

CREATE OR REPLACE FUNCTION public.bg_cancel(p_game_id uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
declare
  v_uid uuid := auth.uid();
begin
  if v_uid is null then
    raise exception 'Autentificare necesară';
  end if;

  delete from public.board_games
  where id = p_game_id and status = 'waiting' and creator = v_uid;
  if found then
    return jsonb_build_object('status', 'cancelled');
  end if;
  return jsonb_build_object('status', 'noop');
end;
$function$;

CREATE OR REPLACE FUNCTION public.bg_view(p_game_id uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
declare
  v_uid uuid := auth.uid();
  v_row public.board_games%rowtype;
  v_ms_left integer;
begin
  select * into v_row from public.board_games where id = p_game_id;
  if v_row.id is null then
    return jsonb_build_object('error', 'not_found');
  end if;

  if v_row.status = 'active' then
    v_ms_left := greatest(0, (extract(epoch from (now() - v_row.last_move_at)) * 1000)::integer);
    v_ms_left := greatest(0, 300000 - v_ms_left); -- 5 minute per mutare
  else
    v_ms_left := 0;
  end if;

  return jsonb_build_object(
    'id', v_row.id,
    'kind', v_row.kind,
    'status', v_row.status,
    'fen', v_row.fen,
    'turn', v_row.turn,
    'my_color', case when v_row.white_id = v_uid then 'white' when v_row.black_id = v_uid then 'black' else null end,
    'last_move', v_row.last_move,
    'last_move_at', (extract(epoch from v_row.last_move_at) * 1000)::bigint,
    'result', v_row.result,
    'reason', v_row.reason,
    'draw_offer', (v_row.draw_offer_by is not null and v_row.draw_offer_by <> v_uid),
    'opponent_connected', v_row.last_seen > now() - interval '30 seconds',
    'ms_left', v_ms_left,
    'created_at', (extract(epoch from v_row.created_at) * 1000)::bigint
  );
end;
$function$;

CREATE OR REPLACE FUNCTION public.bg_expire()
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
begin
  -- partide 'waiting' mai vechi de 5 minute -> expirate
  update public.board_games
  set status = 'finished', result = 'draw', reason = 'expired'
  where status = 'waiting' and created_at < now() - interval '5 minutes';

  -- partide active fără activitate 5 minute -> expirate
  update public.board_games
  set status = 'finished', result = 'draw', reason = 'timeout'
  where status = 'active'
    and last_move_at < now() - interval '5 minutes'
    and last_seen < now() - interval '30 seconds';
end;
$function$;

-- ======================= DUELURI (duel_*) =======================
-- Reguli: 10 calcule, 12s per întrebare + 2.5s pauză între întrebări.
-- Răspunsurile se validează pe server (comparație cu qs->cur->'a').

CREATE OR REPLACE FUNCTION public.duel_join()
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
declare
  v_uid uuid := auth.uid();
  v_row public.duel_games%rowtype;
  v_qs jsonb;
begin
  if v_uid is null then
    raise exception 'Autentificare necesară';
  end if;

  perform public.duel_tick();

  select * into v_row
  from public.duel_games g
  where g.status = 'waiting' and g.creator <> v_uid
  order by g.created_at asc
  limit 1;

  if v_row.id is not null then
    update public.duel_games
    set p2 = v_uid,
        status = 'active',
        qs = public.duel_questions(),
        cur = 0,
        q_start = now(),
        q_done = false,
        q_winner = 0,
        last_seen = now()
    where id = v_row.id
    returning * into v_row;

    return jsonb_build_object('id', v_row.id, 'role', 2, 'status', 'active');
  end if;

  insert into public.duel_games (creator, p1, status, last_seen)
  values (v_uid, v_uid, 'waiting', now())
  returning * into v_row;

  return jsonb_build_object('id', v_row.id, 'role', 1, 'status', 'waiting');
end;
$function$;

CREATE OR REPLACE FUNCTION public.duel_cancel(p_game_id uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
declare
  v_uid uuid := auth.uid();
begin
  if v_uid is null then
    raise exception 'Autentificare necesară';
  end if;

  delete from public.duel_games
  where id = p_game_id and status = 'waiting' and creator = v_uid;
  if found then
    return jsonb_build_object('status', 'cancelled');
  end if;
  return jsonb_build_object('status', 'noop');
end;
$function$;

CREATE OR REPLACE FUNCTION public.duel_answer(p_game_id uuid, p_ans integer)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
declare
  v_uid uuid := auth.uid();
  v_row public.duel_games%rowtype;
  v_role integer;
  v_correct integer;
begin
  if v_uid is null then
    raise exception 'Autentificare necesară';
  end if;

  perform public.duel_tick();

  select * into v_row from public.duel_games where id = p_game_id for update;
  if v_row.id is null or v_row.status <> 'active' then
    return jsonb_build_object('error', 'not_active');
  end if;

  if v_row.p1 = v_uid then
    v_role := 1;
  elsif v_row.p2 = v_uid then
    v_role := 2;
  else
    return jsonb_build_object('error', 'not_player');
  end if;

  if v_row.q_done then
    return jsonb_build_object('error', 'question_done');
  end if;

  v_correct := (v_row.qs -> v_row.cur ->> 'a')::integer;

  if p_ans = v_correct then
    if v_row.q_winner = 0 then
      update public.duel_games
      set q_winner = v_role,
          q_done = true,
          q_end = now(),
          s1 = s1 + case when v_role = 1 then 1 else 0 end,
          s2 = s2 + case when v_role = 2 then 1 else 0 end,
          last_seen = now()
      where id = p_game_id
      returning * into v_row;
      return jsonb_build_object('result', 'correct', 'winner', v_role, 's1', v_row.s1, 's2', v_row.s2);
    end if;
    return jsonb_build_object('result', 'too_late');
  end if;

  -- răspuns greșit: marchează jucătorul
  update public.duel_games
  set wrong1 = case when v_role = 1 then true else wrong1 end,
      wrong2 = case when v_role = 2 then true else wrong2 end,
      q_done = case when (v_role = 1 and wrong2) or (v_role = 2 and wrong1) then true else q_done end,
      q_end = case when (v_role = 1 and wrong2) or (v_role = 2 and wrong1) then now() else q_end end,
      last_seen = now()
  where id = p_game_id
  returning * into v_row;

  return jsonb_build_object('result', 'wrong', 's1', v_row.s1, 's2', v_row.s2, 'q_done', v_row.q_done);
end;
$function$;

CREATE OR REPLACE FUNCTION public.duel_leave(p_game_id uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
declare
  v_uid uuid := auth.uid();
  v_row public.duel_games%rowtype;
begin
  if v_uid is null then
    raise exception 'Autentificare necesară';
  end if;

  select * into v_row from public.duel_games where id = p_game_id for update;
  if v_row.id is null or v_row.status <> 'active' then
    return jsonb_build_object('status', 'noop');
  end if;

  if v_row.p1 = v_uid then
    update public.duel_games set status='finished', result=2, reason='forfeit', last_seen=now() where id = p_game_id;
    return jsonb_build_object('status', 'finished', 'winner', 2);
  elsif v_row.p2 = v_uid then
    update public.duel_games set status='finished', result=1, reason='forfeit', last_seen=now() where id = p_game_id;
    return jsonb_build_object('status', 'finished', 'winner', 1);
  end if;

  return jsonb_build_object('status', 'noop');
end;
$function$;

CREATE OR REPLACE FUNCTION public.duel_tick()
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
declare
  v_row public.duel_games%rowtype;
  v_q_end timestamptz;
begin
  perform public.bg_expire();

  for v_row in select * from public.duel_games where status = 'active' for update loop
    if v_row.q_start is null then
      update public.duel_games set q_start = now() where id = v_row.id;
      continue;
    end if;

    v_q_end := v_row.q_start + interval '12 seconds';

    if not v_row.q_done and now() > v_q_end then
      -- timp expirat pentru întrebarea curentă
      if v_row.q_winner = 0 then
        update public.duel_games
        set q_done = true, q_end = now(), last_seen = now()
        where id = v_row.id;
      end if;
    end if;

    -- după 2.5s de pauză, trecem la următoarea întrebare sau finalizăm
    if v_row.q_done and v_row.q_end is not null and now() > v_row.q_end + interval '2.5 seconds' then
      if v_row.cur >= 9 then
        update public.duel_games
        set status = 'finished',
            result = case when v_row.s1 > v_row.s2 then 1 when v_row.s2 > v_row.s1 then 2 else 0 end,
            reason = 'completed',
            last_seen = now()
        where id = v_row.id;
      else
        update public.duel_games
        set cur = v_row.cur + 1,
            q_start = now(),
            q_done = false,
            q_winner = 0,
            q_end = null,
            wrong1 = false,
            wrong2 = false,
            last_seen = now()
        where id = v_row.id;
      end if;
    end if;
  end loop;

  -- dueluri cu ambii jucători dispăruți (fără activitate 60s) -> expirate
  update public.duel_games
  set status = 'finished', result = 0, reason = 'expired'
  where status = 'active' and last_seen < now() - interval '60 seconds';
end;
$function$;

CREATE OR REPLACE FUNCTION public.duel_questions()
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE
AS $function$
declare
  v_qs jsonb := '[]'::jsonb;
  i integer;
  a integer;
  b integer;
  ans integer;
  opts jsonb;
  o integer;
  k integer;
  tmp integer;
begin
  for i in 1..10 loop
    a := 2 + floor(random() * 78)::int;
    b := 2 + floor(random() * 78)::int;
    ans := a * b;

    opts := jsonb_build_array(ans);
    while jsonb_array_length(opts) < 4 loop
      o := greatest(1, ans + (floor(random() * 41)::int - 20));
      if not (o = any (select jsonb_array_elements_text(opts)::int)) then
        opts := opts || jsonb_build_array(o);
      end if;
    end loop;

    -- amestecă opțiunile (Fisher-Yates simplu)
    for k in 0..3 loop
      o := floor(random() * 4)::int;
      tmp := (opts ->> k)::int;
      opts := jsonb_set(opts, array[k::text], to_jsonb((opts ->> o)::int));
      opts := jsonb_set(opts, array[o::text], to_jsonb(tmp));
    end loop;

    v_qs := v_qs || jsonb_build_array(jsonb_build_object('q', a || ' × ' || b, 'a', ans, 'opts', opts));
  end loop;

  return v_qs;
end;
$function$;

CREATE OR REPLACE FUNCTION public.duel_view(p_game_id uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
declare
  v_uid uuid := auth.uid();
  v_row public.duel_games%rowtype;
  v_role integer;
begin
  perform public.duel_tick();

  select * into v_row from public.duel_games where id = p_game_id;
  if v_row.id is null then
    return jsonb_build_object('error', 'not_found');
  end if;

  if v_row.p1 = v_uid then
    v_role := 1;
  elsif v_row.p2 = v_uid then
    v_role := 2;
  else
    v_role := 0;
  end if;

  return jsonb_build_object(
    'id', v_row.id,
    'status', v_row.status,
    'role', v_role,
    'cur', v_row.cur,
    'total', 10,
    'q', case when v_row.qs is not null then v_row.qs -> v_row.cur -> 'q' else null end,
    'opts', case when v_row.qs is not null then v_row.qs -> v_row.cur -> 'opts' else null end,
    'q_done', v_row.q_done,
    'q_winner', v_row.q_winner,
    's1', v_row.s1,
    's2', v_row.s2,
    'wrong1', v_row.wrong1,
    'wrong2', v_row.wrong2,
    'result', case
      when v_row.status = 'finished' then
        case when v_row.result = v_role then 'me'
             when v_row.result = 0 then 'draw'
             else 'opponent' end
      else null end,
    'ms_start', case when v_row.q_start is not null and not v_row.q_done
      then greatest(0, 12000 - (extract(epoch from (now() - v_row.q_start)) * 1000)::integer)
      else 0 end,
    'ms_left', case when v_row.q_start is not null and not v_row.q_done
      then greatest(0, 12000 - (extract(epoch from (now() - v_row.q_start)) * 1000)::integer)
      else 0 end
  );
end;
$function$;
