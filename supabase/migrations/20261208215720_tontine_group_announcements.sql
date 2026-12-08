-- Real group announcements, readable only by active tontine members.
create table if not exists public.tontine_announcements (
  id uuid primary key default gen_random_uuid(),
  tontine_id uuid not null references public.tontines(id) on delete cascade,
  author_id uuid not null references auth.users(id) on delete restrict,
  title text not null check (char_length(btrim(title)) between 3 and 120),
  body text not null check (char_length(btrim(body)) between 1 and 3000),
  pinned boolean not null default false,
  expires_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists tontine_announcements_group_feed_idx
  on public.tontine_announcements (tontine_id, pinned desc, created_at desc);

alter table public.tontine_announcements enable row level security;
alter table public.tontine_announcements force row level security;
revoke all on table public.tontine_announcements from public, anon;
grant select, insert, update, delete on table public.tontine_announcements to authenticated;

drop policy if exists announcements_select_active_members on public.tontine_announcements;
create policy announcements_select_active_members
  on public.tontine_announcements for select to authenticated
  using (
    (select private.is_non_anonymous_user())
    and (select private.is_active_member(tontine_id))
    and (expires_at is null or expires_at > now())
  );

drop policy if exists announcements_insert_officers on public.tontine_announcements;
create policy announcements_insert_officers
  on public.tontine_announcements for insert to authenticated
  with check (
    (select private.is_non_anonymous_user())
    and author_id = (select auth.uid())
    and (select private.has_tontine_role(tontine_id, array['president','treasurer']::text[]))
  );

drop policy if exists announcements_update_officers on public.tontine_announcements;
create policy announcements_update_officers
  on public.tontine_announcements for update to authenticated
  using (
    (select private.is_non_anonymous_user())
    and (select private.has_tontine_role(tontine_id, array['president','treasurer']::text[]))
  )
  with check (
    (select private.is_non_anonymous_user())
    and author_id = (select auth.uid())
    and (select private.has_tontine_role(tontine_id, array['president','treasurer']::text[]))
  );

drop policy if exists announcements_delete_officers on public.tontine_announcements;
create policy announcements_delete_officers
  on public.tontine_announcements for delete to authenticated
  using (
    (select private.is_non_anonymous_user())
    and (select private.has_tontine_role(tontine_id, array['president','treasurer']::text[]))
  );
