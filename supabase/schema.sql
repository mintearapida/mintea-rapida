-- ============================================================
-- Mintea Rapidă — schema completă (tabele + constrângeri + view-uri)
-- Extras din proiectul Supabase hqqdijquzafodbvxxlbl (PG 17), 2026-12-14
-- Autoritate: acest fișier se actualizează la fiecare schimbare de schemă.
-- ============================================================

-- ---------- profiles ----------
create table if not exists public.profiles (
  id uuid not null primary key references auth.users(id) on delete cascade,
  name text not null,
  avatar text not null check (char_length(avatar) >= 1 and char_length(avatar) <= 8),
  created_at timestamptz not null default now()
);

-- ---------- scores (istoricul complet al jocurilor solo + online) ----------
create table if not exists public.scores (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  game text not null check (char_length(game) >= 1 and char_length(game) <= 40),
  level integer not null check (level >= 0),
  score integer not null check (score >= 0),
  created_at timestamptz not null default now()
);
create index if not exists scores_game_level_score_idx on public.scores (game, level, score desc);
create index if not exists scores_user_idx on public.scores (user_id);

-- ---------- scores_backup_old (arhivă; fostul weekly_best materializat) ----------
create table if not exists public.scores_backup_old (
  user_id uuid not null references auth.users(id) on delete cascade,
  week date not null,
  game text not null,
  level integer not null check (level >= 0 and level <= 3),
  score integer not null check (score >= 0 and score <= 2000),
  primary key (user_id, week, game, level)
);

-- ---------- board_games (șah + dame online, mutate doar prin funcții bg_*) ----------
create table if not exists public.board_games (
  id uuid not null default gen_random_uuid() primary key,
  kind text not null check (kind in ('chess','checkers')),
  creator uuid not null references auth.users(id) on delete cascade,
  white_id uuid references auth.users(id) on delete cascade,
  black_id uuid references auth.users(id) on delete cascade,
  status text not null check (status in ('waiting','active','finished')),
  fen text not null,
  turn text not null check (turn in ('w','b')),
  last_move text,
  last_move_at timestamptz not null default now(),
  last_seen timestamptz not null default now(),
  result text check (result in ('white','black','draw')),
  reason text,
  draw_offer_by uuid,
  draw_tried text[] not null default '{}',
  created_at timestamptz not null default now()
);

-- ---------- duel_games (dueluri de calcul mintal, mutate doar prin funcții duel_*) ----------
create table if not exists public.duel_games (
  id uuid not null default gen_random_uuid() primary key,
  creator uuid not null references auth.users(id) on delete cascade,
  p1 uuid references auth.users(id) on delete cascade,
  p2 uuid references auth.users(id) on delete cascade,
  status text not null check (status in ('waiting','active','finished')),
  qs jsonb,
  cur integer not null default 0,
  q_start timestamptz,
  q_done boolean not null default false,
  q_winner integer not null default 0,
  q_end timestamptz,
  wrong1 boolean not null default false,
  wrong2 boolean not null default false,
  s1 integer not null default 0,
  s2 integer not null default 0,
  result integer,
  reason text,
  last_seen timestamptz not null default now(),
  created_at timestamptz not null default now()
);

-- ---------- user_progress (streak-uri, preferințe, favorite) ----------
create table if not exists public.user_progress (
  user_id uuid not null primary key references auth.users(id) on delete cascade,
  plays integer not null default 0 check (plays >= 0),
  total_points integer not null default 0 check (total_points >= 0),
  records_broken integer not null default 0 check (records_broken >= 0),
  perfect_rounds integer not null default 0 check (perfect_rounds >= 0),
  best_combo integer not null default 0 check (best_combo >= 0 and best_combo <= 200),
  games_played text[] not null default '{}',
  board_wins integer not null default 0 check (board_wins >= 0),
  duel_wins integer not null default 0 check (duel_wins >= 0),
  current_streak integer not null default 0 check (current_streak >= 0),
  best_streak integer not null default 0 check (best_streak >= 0),
  last_active_day date,
  favorites text[] not null default '{}' check (cardinality(favorites) <= 6),
  pref_countdown boolean not null default false,
  pref_sound boolean not null default true,
  pref_vibrate boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------- user_best_stars ----------
create table if not exists public.user_best_stars (
  user_id uuid not null references auth.users(id) on delete cascade,
  game_id text not null check (mr_is_valid_game(game_id, false)),
  level smallint not null check (level >= 0 and level <= 3),
  best_score integer not null default 0 check (best_score >= 0 and best_score <= 2000),
  best_stars smallint not null default 0 check (best_stars >= 0 and best_stars <= 3),
  updated_at timestamptz not null default now(),
  primary key (user_id, game_id, level)
);

-- ---------- user_daily_stats ----------
create table if not exists public.user_daily_stats (
  user_id uuid not null references auth.users(id) on delete cascade,
  day date not null,
  plays integer not null default 0 check (plays >= 0),
  records integer not null default 0 check (records >= 0),
  stars_earned integer not null default 0 check (stars_earned >= 0),
  best_by_game jsonb not null default '{}',
  updated_at timestamptz not null default now(),
  primary key (user_id, day)
);

-- ---------- user_recent_plays (păstrează ultimele 20 de runde per copil) ----------
create table if not exists public.user_recent_plays (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  game_id text not null check (mr_is_valid_game(game_id, false)),
  level smallint not null check (level >= 0 and level <= 3),
  score integer not null check (score >= 0 and score <= 2000),
  stars smallint not null check (stars >= 0 and stars <= 3),
  is_record boolean not null default false,
  correct_count integer not null default 0 check (correct_count >= 0 and correct_count <= 300),
  mistakes_count integer not null default 0 check (mistakes_count >= 0 and mistakes_count <= 300),
  max_combo integer not null default 0 check (max_combo >= 0 and max_combo <= 200),
  played_at timestamptz not null default now()
);

-- ---------- user_badges ----------
create table if not exists public.user_badges (
  user_id uuid not null references auth.users(id) on delete cascade,
  badge_id text not null check (badge_id in (
    'first_step','warmup_10','marathon_30','record_hunter','streak_3','combo_5',
    'sharpshooter','star_12','star_36','explorer_4','advanced_hero','strategist'
  )),
  unlocked_at timestamptz not null default now(),
  primary key (user_id, badge_id)
);

-- ============================================================
-- VIEW-URI (definiții exacte din DB)
-- ============================================================

create or replace view public.all_time_best as
 SELECT user_id,
    game,
    level,
    max(score) AS score
   FROM scores
  GROUP BY user_id, game, level;

create or replace view public.weekly_best as
 SELECT user_id,
    game,
    level,
    max(score) AS score,
    date_trunc('week'::text, (created_at AT TIME ZONE 'Europe/Chisinau'::text)) AS week
   FROM scores
  GROUP BY user_id, game, level, (date_trunc('week'::text, (created_at AT TIME ZONE 'Europe/Chisinau'::text)));
