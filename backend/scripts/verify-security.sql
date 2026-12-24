-- Run only against a disposable PostgreSQL database after schema.sql and security-hardening.sql.
-- Simulates Supabase's API roles; the service role must have BYPASSRLS.
do $$
declare t text;
begin
  foreach t in array array['admins','contacts','applications','blogs','jobs','services','testimonials',
      'security_sessions','security_rate_limits','security_totp_steps','security_events'] loop
    if not (select relrowsecurity from pg_class where oid=('public.'||t)::regclass) then
      raise exception 'RLS absent on %',t;
    end if;
    if has_table_privilege('anon','public.'||t,'select') or has_table_privilege('authenticated','public.'||t,'insert') then
      raise exception 'Unexpected direct access to %',t;
    end if;
    if not has_table_privilege('service_role','public.'||t,'select, insert, update, delete') then
      raise exception 'Missing service access to %',t;
    end if;
  end loop;
  if has_function_privilege('anon','public.security_take_limit(text,integer)','execute') then raise exception 'Public rate function'; end if;
  if has_function_privilege('authenticated','public.security_claim_totp(uuid,bigint)','execute') then raise exception 'Public OTP function'; end if;
end $$;
set role service_role;
insert into public.admins(id,email,password_hash) values('11111111-1111-4111-8111-111111111111','fixture@example.invalid','not-a-real-hash');
do $$
begin
  if not public.security_take_limit(repeat('a',64),2) then raise exception 'first request denied'; end if;
  if not public.security_take_limit(repeat('a',64),2) then raise exception 'second request denied'; end if;
  if public.security_take_limit(repeat('a',64),2) then raise exception 'third request allowed'; end if;
  if not public.security_claim_totp('11111111-1111-4111-8111-111111111111',100) then raise exception 'OTP claim denied'; end if;
  if public.security_claim_totp('11111111-1111-4111-8111-111111111111',100) then raise exception 'OTP replay allowed'; end if;
end $$;
insert into public.security_sessions(id,admin_id,expires_at) values('22222222-2222-4222-8222-222222222222','11111111-1111-4111-8111-111111111111',now()+interval '30 minutes');
delete from public.security_sessions where id='22222222-2222-4222-8222-222222222222';
reset role;
