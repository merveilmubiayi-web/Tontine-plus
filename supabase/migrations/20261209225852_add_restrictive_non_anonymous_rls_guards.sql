-- Defense in depth: require a permanent authenticated identity for every browser operation.
-- Restrictive policies are AND-ed with permissive policies, preventing future permissive
-- policies from accidentally granting anonymous Auth users access.
do $$
declare
  v_table text;
  v_tables text[] := array[
    'contributions','join_requests','notifications','profiles',
    'tontine_announcements','tontine_claims','tontine_exchange_rate_history',
    'tontine_members','tontine_rotation_turns','tontine_rotations','tontines','transactions'
  ];
begin
  foreach v_table in array v_tables loop
    execute format('drop policy if exists %I on public.%I', 'require_permanent_auth_user', v_table);
    execute format(
      'create policy %I on public.%I as restrictive for all to authenticated using ((select private.is_non_anonymous_user())) with check ((select private.is_non_anonymous_user()))',
      'require_permanent_auth_user', v_table
    );
  end loop;
end;
$$;

drop policy if exists require_permanent_auth_user on storage.objects;
create policy require_permanent_auth_user on storage.objects
as restrictive for all to authenticated
using ((select private.is_non_anonymous_user()))
with check ((select private.is_non_anonymous_user()));
