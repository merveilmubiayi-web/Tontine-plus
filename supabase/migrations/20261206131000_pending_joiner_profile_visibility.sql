-- Allow a group's officers to identify a person who has an outstanding join request.
-- Other members and unrelated users still cannot enumerate that profile.
create or replace function private.can_view_profile(p_profile_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select p_profile_id = (select auth.uid())
     or exists (
       select 1
       from public.tontine_members mine
       join public.tontine_members theirs on theirs.tontine_id = mine.tontine_id
       where mine.user_id = (select auth.uid())
         and theirs.user_id = p_profile_id
         and mine.status = 'active'
         and theirs.status = 'active'
     )
     or exists (
       select 1
       from public.join_requests jr
       join public.tontine_members officer on officer.tontine_id = jr.tontine_id
       where jr.user_id = p_profile_id
         and jr.status = 'pending'
         and officer.user_id = (select auth.uid())
         and officer.status = 'active'
         and officer.role in ('president','treasurer')
     );
$$;
