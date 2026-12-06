-- Integration test template for a disposable Supabase test database.
-- Run only after applying the platform admin migration to that test database.
-- The entire test rolls back and creates no lasting users.

begin;

do $$
declare
  v_member uuid := '10000000-0000-4000-8000-000000000001';
  v_president uuid := '10000000-0000-4000-8000-000000000002';
  v_unauthorized uuid := '10000000-0000-4000-8000-000000000003';
  v_super_admin uuid := '10000000-0000-4000-8000-000000000004';
  v_tontine_id uuid;
begin
  insert into auth.users (
    id, aud, role, email, encrypted_password, email_confirmed_at,
    raw_app_meta_data, raw_user_meta_data, created_at, updated_at
  )
  values
    (v_member, 'authenticated', 'authenticated', 'security-member@example.invalid', '', now(), '{}'::jsonb, '{}'::jsonb, now(), now()),
    (v_president, 'authenticated', 'authenticated', 'security-president@example.invalid', '', now(), '{}'::jsonb, '{}'::jsonb, now(), now()),
    (v_unauthorized, 'authenticated', 'authenticated', 'security-unauthorized@example.invalid', '', now(), '{}'::jsonb, '{}'::jsonb, now(), now()),
    (v_super_admin, 'authenticated', 'authenticated', 'security-super-admin@example.invalid', '', now(), '{}'::jsonb, '{}'::jsonb, now(), now())
  on conflict (id) do nothing;

  insert into public.tontines (name, contribution_amount, frequency, max_members, creator_id)
  values ('Security test tontine', 1000, 'weekly', 5, v_president)
  returning id into v_tontine_id;

  insert into public.tontine_members (tontine_id, user_id, role, status)
  values (v_tontine_id, v_member, 'member', 'active')
  on conflict do nothing;

  insert into private.platform_super_admins (user_id, note)
  values (v_super_admin, 'Disposable security test fixture')
  on conflict (user_id) do update
    set is_active = true, revoked_at = null;
end;
$$;

set local role authenticated;

do $$
declare
  v_allowed boolean;
begin
  perform set_config('request.jwt.claims',
    '{"sub":"10000000-0000-4000-8000-000000000001","role":"authenticated","aal":"aal2"}', true);
  select public.is_platform_super_admin() into v_allowed;
  if v_allowed is distinct from false then raise exception 'Member must be denied'; end if;

  perform set_config('request.jwt.claims',
    '{"sub":"10000000-0000-4000-8000-000000000002","role":"authenticated","aal":"aal2"}', true);
  select public.is_platform_super_admin() into v_allowed;
  if v_allowed is distinct from false then raise exception 'President must be denied even with AAL2'; end if;

  perform set_config('request.jwt.claims',
    '{"sub":"10000000-0000-4000-8000-000000000003","role":"authenticated","aal":"aal2"}', true);
  select public.is_platform_super_admin() into v_allowed;
  if v_allowed is distinct from false then raise exception 'Unauthorized user must be denied'; end if;

  perform set_config('request.jwt.claims',
    '{"sub":"10000000-0000-4000-8000-000000000004","role":"authenticated","aal":"aal1"}', true);
  select public.is_platform_super_admin() into v_allowed;
  if v_allowed is distinct from false then raise exception 'Super Admin without MFA must be denied'; end if;

  perform set_config('request.jwt.claims',
    '{"sub":"10000000-0000-4000-8000-000000000004","role":"authenticated","aal":"aal2"}', true);
  select public.is_platform_super_admin() into v_allowed;
  if v_allowed is distinct from true then raise exception 'Authorized Super Admin with AAL2 must be allowed'; end if;

  begin
    perform 1 from private.platform_super_admins;
    raise exception 'Authenticated role must not read the private allowlist';
  exception when insufficient_privilege then
    null;
  end;
end;
$;

reset role;
update private.platform_super_admins
  set is_active = false, revoked_at = now()
  where user_id = '10000000-0000-4000-8000-000000000004';

set local role authenticated;

do $
declare
  v_allowed boolean;
begin
  perform set_config('request.jwt.claims',
    '{"sub":"10000000-0000-4000-8000-000000000004","role":"authenticated","aal":"aal2"}', true);
  select public.is_platform_super_admin() into v_allowed;
  if v_allowed is distinct from false then raise exception 'Revoked Super Admin must be denied'; end if;
end;
$;

rollback;
