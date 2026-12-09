-- TONTINE PLUS: move privileged RPC implementations out of the exposed API schema.
-- Public RPC signatures remain available to authenticated clients as SECURITY INVOKER wrappers.

-- The two indexes had identical columns and predicates. Keep the canonical per-member name.
drop index if exists public.join_requests_one_pending_per_user;

-- A valid authenticated identity is required; anonymous Auth users must not pass this helper.
create or replace function private.is_non_anonymous_user()
returns boolean
language sql
stable
set search_path = ''
as $$
  select (select auth.uid()) is not null
     and coalesce((select auth.jwt() ->> 'is_anonymous'), 'false') <> 'true';
$$;

-- Move the seven privileged implementations to the non-exposed private schema.
alter function public.get_my_join_requests() set schema private;
alter function public.get_rotation_turn_obligations(uuid) set schema private;
alter function public.get_rotation_turn_progress(uuid) set schema private;
alter function public.lookup_tontine_by_invite_code(text) set schema private;
alter function public.record_tontine_payout(uuid, text) set schema private;
alter function public.start_tontine_rotation(uuid) set schema private;
alter function public.start_tontine_rotation_ordered(uuid, uuid[]) set schema private;

grant usage on schema private to authenticated;
grant execute on function private.get_my_join_requests() to authenticated;
grant execute on function private.get_rotation_turn_obligations(uuid) to authenticated;
grant execute on function private.get_rotation_turn_progress(uuid) to authenticated;
grant execute on function private.lookup_tontine_by_invite_code(text) to authenticated;
grant execute on function private.record_tontine_payout(uuid, text) to authenticated;
grant execute on function private.start_tontine_rotation(uuid) to authenticated;
grant execute on function private.start_tontine_rotation_ordered(uuid, uuid[]) to authenticated;

revoke all on function private.get_my_join_requests() from public, anon;
revoke all on function private.get_rotation_turn_obligations(uuid) from public, anon;
revoke all on function private.get_rotation_turn_progress(uuid) from public, anon;
revoke all on function private.lookup_tontine_by_invite_code(text) from public, anon;
revoke all on function private.record_tontine_payout(uuid, text) from public, anon;
revoke all on function private.start_tontine_rotation(uuid) from public, anon;
revoke all on function private.start_tontine_rotation_ordered(uuid, uuid[]) from public, anon;

-- Preserve the RPC contract while ensuring the exposed functions execute with caller privileges.
create function public.get_my_join_requests()
returns table(
  id uuid, tontine_id uuid, tontine_name text, status text, message text,
  decision_reason text, created_at timestamptz, decided_at timestamptz
)
language sql
stable
security invoker
set search_path = ''
as $$ select * from private.get_my_join_requests(); $$;

create function public.get_rotation_turn_obligations(p_turn_id uuid)
returns table(
  user_id uuid, display_name text, expected_amount numeric, due_date date,
  status text, declared_at timestamptz, declared_amount numeric
)
language sql
stable
security invoker
set search_path = ''
as $$ select * from private.get_rotation_turn_obligations(p_turn_id); $$;

create function public.get_rotation_turn_progress(p_turn_id uuid)
returns table(
  active_members integer, confirmed_members integer,
  required_amount numeric, confirmed_amount numeric
)
language sql
stable
security invoker
set search_path = ''
as $$ select * from private.get_rotation_turn_progress(p_turn_id); $$;

create function public.lookup_tontine_by_invite_code(p_invite_code text)
returns table(
  id uuid, name text, type text, description text, objective text,
  contribution_amount numeric, currency text, frequency text,
  max_members integer, active_members bigint, start_date date, status text
)
language sql
stable
security invoker
set search_path = ''
as $$ select * from private.lookup_tontine_by_invite_code(p_invite_code); $$;

create function public.record_tontine_payout(p_turn_id uuid, p_reference text)
returns void
language sql
security invoker
set search_path = ''
as $$ select private.record_tontine_payout(p_turn_id, p_reference); $$;

create function public.start_tontine_rotation(p_tontine_id uuid)
returns uuid
language sql
security invoker
set search_path = ''
as $$ select private.start_tontine_rotation(p_tontine_id); $$;

create function public.start_tontine_rotation_ordered(
  p_tontine_id uuid,
  p_member_order uuid[] default null
)
returns uuid
language sql
security invoker
set search_path = ''
as $$ select private.start_tontine_rotation_ordered(p_tontine_id, p_member_order); $$;

revoke all on function public.get_my_join_requests() from public, anon;
revoke all on function public.get_rotation_turn_obligations(uuid) from public, anon;
revoke all on function public.get_rotation_turn_progress(uuid) from public, anon;
revoke all on function public.lookup_tontine_by_invite_code(text) from public, anon;
revoke all on function public.record_tontine_payout(uuid, text) from public, anon;
revoke all on function public.start_tontine_rotation(uuid) from public, anon;
revoke all on function public.start_tontine_rotation_ordered(uuid, uuid[]) from public, anon;

grant execute on function public.get_my_join_requests() to authenticated;
grant execute on function public.get_rotation_turn_obligations(uuid) to authenticated;
grant execute on function public.get_rotation_turn_progress(uuid) to authenticated;
grant execute on function public.lookup_tontine_by_invite_code(text) to authenticated;
grant execute on function public.record_tontine_payout(uuid, text) to authenticated;
grant execute on function public.start_tontine_rotation(uuid) to authenticated;
grant execute on function public.start_tontine_rotation_ordered(uuid, uuid[]) to authenticated;

comment on function public.get_my_join_requests() is 'SECURITY INVOKER RPC wrapper; implementation and ownership checks are in private schema.';
comment on function public.get_rotation_turn_obligations(uuid) is 'SECURITY INVOKER RPC wrapper; implementation and membership checks are in private schema.';
comment on function public.get_rotation_turn_progress(uuid) is 'SECURITY INVOKER RPC wrapper; implementation and membership checks are in private schema.';
comment on function public.lookup_tontine_by_invite_code(text) is 'SECURITY INVOKER RPC wrapper; implementation and identity checks are in private schema.';
comment on function public.record_tontine_payout(uuid, text) is 'SECURITY INVOKER RPC wrapper; payout validation is enforced in private schema.';
comment on function public.start_tontine_rotation(uuid) is 'SECURITY INVOKER RPC wrapper; president authorization is enforced in private schema.';
comment on function public.start_tontine_rotation_ordered(uuid, uuid[]) is 'SECURITY INVOKER RPC wrapper; president authorization and member ordering are enforced in private schema.';

-- Reconcile the previously unrecorded rotation-order migration only after asserting
-- that every object from that migration is already present in the live schema.
do $$
begin
  if to_regprocedure('private.can_request_join(uuid)') is null
     or to_regprocedure('private.guard_join_request_update()') is null
     or to_regprocedure('public.start_tontine_rotation_ordered(uuid,uuid[])') is null
     or to_regprocedure('public.start_tontine_rotation(uuid)') is null
     or to_regprocedure('public.get_rotation_turn_obligations(uuid)') is null
     or to_regprocedure('public.get_my_join_requests()') is null
     or not exists (
       select 1 from pg_indexes
       where schemaname = 'public'
         and tablename = 'join_requests'
         and indexname = 'join_requests_one_pending_per_member'
     )
     or not exists (
       select 1 from pg_trigger t
       join pg_class c on c.oid = t.tgrelid
       join pg_namespace n on n.oid = c.relnamespace
       where n.nspname = 'public' and c.relname = 'join_requests'
         and t.tgname = 'join_request_guard_update' and not t.tgisinternal
     ) then
    raise exception 'Rotation/join-request migration is incomplete; history was not reconciled.';
  end if;

  insert into supabase_migrations.schema_migrations(version, name)
  values ('20261209140000', 'complete_rotation_order_and_join_requests')
  on conflict (version) do nothing;
end;
$$;
