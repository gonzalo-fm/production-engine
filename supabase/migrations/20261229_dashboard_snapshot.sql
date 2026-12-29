-- Sample dashboard snapshot lives in Supabase so the app reads figures from Postgres.
-- Anonymous reads are allowed only while data_mode stays 'sample'.

insert into production_engine.app_meta (key, value)
values ('data_mode', 'sample')
on conflict (key) do nothing;

create or replace function production_engine.sample_mode()
returns boolean
language sql
stable
security definer
set search_path = production_engine
as $$
  select coalesce((select value from production_engine.app_meta where key = 'data_mode'), 'sample') = 'sample';
$$;

revoke all on function production_engine.sample_mode() from public;
grant execute on function production_engine.sample_mode() to anon, authenticated;

drop policy if exists pe_anon_sample_snapshot on production_engine.app_meta;
create policy pe_anon_sample_snapshot
  on production_engine.app_meta
  for select
  to anon
  using (
    key in ('dashboard_snapshot', 'data_mode')
    and production_engine.sample_mode()
  );

alter view public.pe_app_meta set (security_invoker = true);

grant usage on schema production_engine to anon, authenticated;
grant select on production_engine.app_meta to anon, authenticated;

revoke insert, update, delete, truncate on public.pe_app_meta from anon, authenticated;
grant select on public.pe_app_meta to anon, authenticated;
