-- Applied to Supabase project chpedfpzskukxdjefjkf.
-- Schema production_engine keeps these tables apart from the existing public tables.

create schema if not exists production_engine;

create table if not exists production_engine.editors (
  id text primary key,
  name text not null,
  email text,
  role text,
  monday_user_id text,
  higgsfield_user_id text,
  ad_name_tokens text[] not null default '{}',
  weekly_target numeric,
  active_from date,
  active boolean not null default true
);

create table if not exists production_engine.tasks (
  id text primary key,
  batch_no text,
  name text not null,
  sprint text,
  batch_status text,
  type text,
  ad_result text,
  created_at timestamptz
);

create table if not exists production_engine.subtasks (
  id text primary key,
  task_id text references production_engine.tasks(id) on delete cascade,
  variation_no text,
  creative_key text,
  editor_id text references production_engine.editors(id),
  copywriter_id text,
  creator text,
  format text,
  content_type text,
  style text,
  status text,
  deadline date,
  brief_assigned date,
  brief_done date,
  created_at timestamptz,
  finished_at timestamptz,
  launched_at timestamptz,
  revision_rounds numeric not null default 0,
  name text
);

create table if not exists production_engine.stage_events (
  id text primary key,
  subtask_id text references production_engine.subtasks(id) on delete cascade,
  from_status text,
  to_status text,
  stage text,
  changed_at timestamptz,
  duration_s integer,
  changed_by text
);

create table if not exists production_engine.qc_comments (
  id text primary key,
  subtask_id text references production_engine.subtasks(id) on delete cascade,
  author_id text,
  body text,
  posted_at timestamptz,
  is_revision boolean not null default false,
  round_no integer,
  reason text
);

create table if not exists production_engine.creator_deals (
  id text primary key,
  creator text,
  status text,
  assigned_on date,
  due_on date,
  posted_on date,
  price_usd numeric,
  result text
);

create table if not exists production_engine.ads (
  ad_id text primary key,
  account_id text,
  ad_name text not null,
  creative_key text,
  subtask_id text,
  editor_id text,
  match_method text,
  format text,
  source text not null default 'sample'
);

create table if not exists production_engine.ads_daily (
  ad_id text not null references production_engine.ads(ad_id) on delete cascade,
  date date not null,
  spend numeric not null default 0,
  spend_eur numeric not null default 0,
  purchases numeric not null default 0,
  revenue numeric not null default 0,
  impressions numeric not null default 0,
  video_3s numeric,
  thruplays numeric,
  primary key (ad_id, date)
);

create table if not exists production_engine.ai_generations (
  id text primary key,
  user_id text,
  user_name text,
  model text,
  media_type text,
  status text,
  credits numeric,
  cost_usd numeric,
  creative_key text,
  created_at timestamptz
);

create table if not exists production_engine.ai_credit_snapshots (
  id bigserial primary key,
  org_id text,
  balance numeric,
  monthly_allotment numeric,
  usd_per_credit numeric,
  captured_at timestamptz not null default now()
);

create table if not exists production_engine.cost_lines (
  id text primary key,
  kind text not null check (kind in ('salary', 'tool', 'other')),
  name text not null,
  vendor text,
  amount_eur numeric not null,
  period_start date,
  period_end date,
  source text not null default 'manual',
  notes text
);

create table if not exists production_engine.score_config (
  id text primary key default 'default',
  spend_weight numeric not null default 40,
  output_weight numeric not null default 25,
  quality_weight numeric not null default 20,
  speed_weight numeric not null default 15,
  hit_spend_eur_per_day numeric not null default 1000,
  hit_cpa_eur numeric not null default 40
);

create table if not exists production_engine.stage_targets (
  stage text primary key,
  sla_days numeric,
  wip_limit integer
);

create table if not exists production_engine.sync_runs (
  id bigserial primary key,
  source text not null,
  started_at timestamptz not null default now(),
  ended_at timestamptz,
  rows integer,
  cursor text,
  status text not null default 'running',
  error text
);

create table if not exists production_engine.sync_alerts (
  id bigserial primary key,
  source text not null,
  message text not null,
  created_at timestamptz not null default now(),
  resolved_at timestamptz
);

create table if not exists production_engine.app_meta (
  key text primary key,
  value text not null
);
