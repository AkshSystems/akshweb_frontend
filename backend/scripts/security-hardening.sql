-- REVIEW before executing in Supabase SQL Editor. Requires server-only secret/service role key.
-- Existing public API reads/writes are server-side; no direct browser database access is needed.
-- Transactional, idempotent, no data deletion outside expired security records.
begin;
do $$
declare t text;
begin
  foreach t in array array['admins','contacts','applications','blogs','jobs','services','testimonials'] loop
    execute format('alter table public.%I enable row level security',t);
    execute format('revoke all on table public.%I from public, anon, authenticated',t);
    execute format('grant select, insert, update, delete on table public.%I to service_role',t);
  end loop;
end $$;
create table if not exists public.security_sessions (
  id uuid primary key,
  admin_id uuid not null references public.admins(id) on delete cascade,
  expires_at timestamptz not null
);
create index if not exists security_sessions_expiry_idx on public.security_sessions(expires_at);
create table if not exists public.security_rate_limits (
  key text primary key,
  bucket bigint not null,
  count integer not null check (count>0)
);
create index if not exists security_rate_limits_bucket_idx on public.security_rate_limits(bucket);
create table if not exists public.security_totp_steps (
  admin_id uuid primary key references public.admins(id) on delete cascade,
  last_step bigint not null
);
create table if not exists public.security_events (
  id uuid primary key default gen_random_uuid(),
  admin_id uuid references public.admins(id) on delete set null,
  event text not null check(event in ('login_failed','login_throttled','mfa_setup_required','mfa_failed','login_success','logout','admin_write_attempt')),
  created_at timestamptz not null default now()
);
create index if not exists security_events_created_idx on public.security_events(created_at);
do $$
declare t text;
begin
  foreach t in array array['security_sessions','security_rate_limits','security_totp_steps','security_events'] loop
    execute format('alter table public.%I enable row level security',t);
    execute format('revoke all on table public.%I from public, anon, authenticated',t);
    execute format('grant select, insert, update, delete on table public.%I to service_role',t);
  end loop;
end $$;
-- Atomic fixed-window limits, shared by all function instances.
create or replace function public.security_take_limit(p_key text,p_limit integer)
returns boolean language plpgsql security invoker set search_path='' as $$
declare b bigint:=floor(extract(epoch from clock_timestamp())/600); accepted boolean;
begin
  if p_key !~ '^[0-9a-f]{64}$' or p_limit not between 1 and 1000 then return false; end if;
  delete from public.security_rate_limits where bucket < b-1;
  delete from public.security_sessions where expires_at < now();
  insert into public.security_rate_limits as r(key,bucket,count)
    values(p_key,b,1)
    on conflict(key) do update set bucket=excluded.bucket,
      count=case when r.bucket=excluded.bucket then r.count+1 else 1 end
      where r.bucket<excluded.bucket or (r.bucket=excluded.bucket and r.count<p_limit)
    returning true into accepted;
  return coalesce(accepted,false);
end $$;
create or replace function public.security_claim_totp(p_admin uuid,p_step bigint)
returns boolean language plpgsql security invoker set search_path='' as $$
declare accepted boolean;
begin
  insert into public.security_totp_steps as t(admin_id,last_step) values(p_admin,p_step)
    on conflict(admin_id) do update set last_step=excluded.last_step where t.last_step<excluded.last_step
    returning true into accepted;
  return coalesce(accepted,false);
end $$;
revoke all on function public.security_take_limit(text,integer) from public,anon,authenticated;
revoke all on function public.security_claim_totp(uuid,bigint) from public,anon,authenticated;
grant execute on function public.security_take_limit(text,integer) to service_role;
grant execute on function public.security_claim_totp(uuid,bigint) to service_role;
commit;
