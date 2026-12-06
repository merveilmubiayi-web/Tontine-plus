-- TONTINE PLUS: platform-wide Super Administrator security foundation.
-- Staged on security/super-admin-foundation. Do NOT apply to production until reviewed
-- and validated against a separate staging database.

create schema if not exists private;

create table if not exists private.platform_super_admins (
  user_id uuid primary key references auth.users(id) on delete restrict,
  is_active boolean not null default true,
  granted_by uuid references auth.users(id) on delete set null,
  granted_at timestamptz not null default now(),
  revoked_at timestamptz,
  note text,
  constraint platform_super_admins_revocation_state_check
    check ((is_active and revoked_at is null) or (not is_active and revoked_at is not null)),
  constraint platform_super_admins_note_length_check
    check (note is null or char_length(note) <= 500)
);

comment on table private.platform_super_admins is
  'Explicit allowlist of platform Super Administrators. Never populated by public signup or user metadata.';
comment on column private.platform_super_admins.user_id is
  'The only identity key. A platform role is never inferred from tontine membership or user-editable metadata.';

alter table private.platform_super_admins enable row level security;
alter table private.platform_super_admins force row level security;

-- No browser/API role can read or mutate the allowlist directly.
revoke all on table private.platform_super_admins from public, anon, authenticated, service_role;

create or replace function private.is_platform_super_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select
    (select auth.uid()) is not null
    and (select auth.jwt() ->> 'aal') = 'aal2'
    and exists (
      select 1
      from private.platform_super_admins as allowed_admin
      where allowed_admin.user_id = (select auth.uid())
        and allowed_admin.is_active = true
        and allowed_admin.revoked_at is null
    );
$$;

comment on function private.is_platform_super_admin() is
  'True only for an explicitly allowlisted, active platform admin whose current JWT has AAL2.';

revoke all on function private.is_platform_super_admin() from public, anon;
grant usage on schema private to authenticated;
grant execute on function private.is_platform_super_admin() to authenticated;

-- A narrow RPC is used by the server access gate. It reveals only a boolean
-- for the caller's own verified session and accepts no user id or role argument.
create or replace function public.is_platform_super_admin()
returns boolean
language sql
stable
security invoker
set search_path = ''
as $$
  select private.is_platform_super_admin();
$$;

comment on function public.is_platform_super_admin() is
  'Returns whether the current caller is an active platform Super Administrator with verified AAL2.';

revoke all on function public.is_platform_super_admin() from public, anon;
grant execute on function public.is_platform_super_admin() to authenticated;

-- No INSERT/UPDATE/DELETE policy is intentionally created.
-- Initial provisioning and revocation are performed only by a trusted database owner
-- through the Supabase SQL Editor after the identity has been independently verified.
