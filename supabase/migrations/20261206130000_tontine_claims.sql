-- Real member claims and officer follow-up.
create table if not exists public.tontine_claims (
  id uuid primary key default gen_random_uuid(),
  tontine_id uuid not null references public.tontines(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete restrict,
  subject text not null check (char_length(trim(subject)) between 5 and 160),
  message text not null check (char_length(trim(message)) between 10 and 5000),
  status text not null default 'open' check (status in ('open','in_review','resolved','rejected')),
  assigned_to uuid references public.profiles(id) on delete set null,
  resolution text check (resolution is null or char_length(trim(resolution)) between 5 and 1800),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  resolved_at timestamptz
);

create index if not exists tontine_claims_group_status_idx
  on public.tontine_claims(tontine_id,status,created_at desc);
create index if not exists tontine_claims_member_idx
  on public.tontine_claims(user_id,created_at desc);

alter table public.tontine_claims enable row level security;

drop policy if exists claims_select_member_or_officer on public.tontine_claims;
create policy claims_select_member_or_officer on public.tontine_claims
for select to authenticated
using (
  (select private.is_non_anonymous_user())
  and (
    user_id = (select auth.uid())
    or (select private.has_tontine_role(tontine_claims.tontine_id,array['president','treasurer']::text[]))
  )
);

drop policy if exists claims_insert_active_member on public.tontine_claims;
create policy claims_insert_active_member on public.tontine_claims
for insert to authenticated
with check (
  (select private.is_non_anonymous_user())
  and user_id = (select auth.uid())
  and status = 'open'
  and assigned_to is null
  and resolution is null
  and resolved_at is null
  and (select private.is_active_member(tontine_claims.tontine_id))
);

drop policy if exists claims_update_officer on public.tontine_claims;
create policy claims_update_officer on public.tontine_claims
for update to authenticated
using (
  (select private.is_non_anonymous_user())
  and status in ('open','in_review')
  and (select private.has_tontine_role(tontine_claims.tontine_id,array['president','treasurer']::text[]))
)
with check (
  (select private.is_non_anonymous_user())
  and status in ('in_review','resolved','rejected')
  and assigned_to = (select auth.uid())
  and (select private.has_tontine_role(tontine_claims.tontine_id,array['president','treasurer']::text[]))
);

create or replace function private.guard_tontine_claim_update()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.id is distinct from old.id
     or new.tontine_id is distinct from old.tontine_id
     or new.user_id is distinct from old.user_id
     or new.subject is distinct from old.subject
     or new.message is distinct from old.message
     or new.created_at is distinct from old.created_at then
    raise exception 'Une réclamation déposée ne peut pas être réécrite';
  end if;
  if new.status not in ('in_review','resolved','rejected') then
    raise exception 'Statut de réclamation invalide';
  end if;
  if new.status in ('resolved','rejected') and nullif(trim(new.resolution),'') is null then
    raise exception 'Une réponse est obligatoire pour clôturer une réclamation';
  end if;
  if new.status = 'in_review' then
    new.resolution := null;
    new.resolved_at := null;
  else
    new.resolved_at := now();
  end if;
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists tontine_claim_guard_update on public.tontine_claims;
create trigger tontine_claim_guard_update
before update on public.tontine_claims
for each row execute function private.guard_tontine_claim_update();

create or replace function private.notify_tontine_claim_event()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare v_group_name text;
begin
  select name into v_group_name from public.tontines where id = new.tontine_id;
  if tg_op = 'INSERT' then
    insert into public.notifications(user_id,title,body,type,metadata)
    select m.user_id,'Nouvelle réclamation',
      'Une réclamation a été déposée dans ' || coalesce(v_group_name,'votre tontine') || '.',
      'warning',jsonb_build_object('event','claim_created','claim_id',new.id,'tontine_id',new.tontine_id)
    from public.tontine_members m
    where m.tontine_id = new.tontine_id and m.status = 'active'
      and m.role in ('president','treasurer') and m.user_id <> new.user_id;
  elsif old.status is distinct from new.status then
    insert into public.notifications(user_id,title,body,type,metadata)
    values (
      new.user_id,
      case new.status when 'in_review' then 'Réclamation prise en charge' when 'resolved' then 'Réclamation résolue' else 'Réclamation clôturée' end,
      case new.status when 'in_review' then 'Votre réclamation est en cours de traitement.' else coalesce(new.resolution,'Une mise à jour est disponible sur votre réclamation.') end,
      case new.status when 'resolved' then 'success' when 'rejected' then 'warning' else 'info' end,
      jsonb_build_object('event','claim_' || new.status,'claim_id',new.id,'tontine_id',new.tontine_id)
    );
  end if;
  return new;
end;
$$;

drop trigger if exists tontine_claim_notify on public.tontine_claims;
create trigger tontine_claim_notify
after insert or update of status on public.tontine_claims
for each row execute function private.notify_tontine_claim_event();

grant select,insert on public.tontine_claims to authenticated;
grant update (status,assigned_to,resolution) on public.tontine_claims to authenticated;
