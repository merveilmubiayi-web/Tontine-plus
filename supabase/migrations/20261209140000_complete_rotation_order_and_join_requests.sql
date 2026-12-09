-- Complete beneficiary ordering, real turn obligations, and duplicate-safe membership requests.

create unique index if not exists join_requests_one_pending_per_member
  on public.join_requests(tontine_id, user_id)
  where status = 'pending';

create or replace function private.can_request_join(p_tontine_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.tontines t
    where t.id = p_tontine_id
      and t.status = 'active'
      and (select count(*) from public.tontine_members m
           where m.tontine_id = t.id and m.status = 'active') < t.max_members
      and not exists (
        select 1 from public.tontine_members m
        where m.tontine_id = t.id and m.user_id = (select auth.uid()) and m.status = 'active'
      )
      and not exists (
        select 1 from public.join_requests jr
        where jr.tontine_id = t.id and jr.user_id = (select auth.uid()) and jr.status = 'pending'
      )
  );
$$;

create or replace function public.start_tontine_rotation_ordered(
  p_tontine_id uuid,
  p_member_order uuid[] default null
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user uuid := (select auth.uid());
  v_group public.tontines%rowtype;
  v_rotation_id uuid;
  v_first_turn uuid;
  v_active_ids uuid[];
  v_member_order uuid[];
  v_count integer;
  v_cycle integer;
  v_base_date date;
begin
  if v_user is null or not private.is_non_anonymous_user()
     or not private.has_tontine_role(p_tontine_id, array['president']::text[]) then
    raise exception 'Seul le président connecté peut démarrer la rotation';
  end if;

  select * into v_group
  from public.tontines
  where id = p_tontine_id and status = 'active'
  for update;
  if not found then raise exception 'Tontine active introuvable'; end if;
  if v_group.type <> 'rotative' then raise exception 'Cette tontine n’est pas de type rotatif'; end if;

  select array_agg(m.user_id order by m.joined_at, m.user_id), count(*)::integer
    into v_active_ids, v_count
  from public.tontine_members m
  where m.tontine_id = p_tontine_id and m.status = 'active';

  if v_count < 2 then raise exception 'Il faut au moins deux membres actifs'; end if;
  if exists(select 1 from public.tontine_rotations where tontine_id = p_tontine_id and status in ('active','paused')) then
    raise exception 'Une rotation est déjà en cours pour cette tontine';
  end if;

  v_member_order := coalesce(nullif(p_member_order, '{}'::uuid[]), v_active_ids);
  if cardinality(v_member_order) <> v_count
     or (select count(distinct member_id) from unnest(v_member_order) as requested(member_id)) <> v_count
     or exists(select 1 from unnest(v_member_order) requested(member_id)
               where not (requested.member_id = any(v_active_ids))) then
    raise exception 'L’ordre doit contenir chaque membre actif une seule fois';
  end if;

  select coalesce(max(cycle_number),0) + 1 into v_cycle
  from public.tontine_rotations where tontine_id = p_tontine_id;

  insert into public.tontine_rotations(tontine_id, cycle_number, started_by)
  values (p_tontine_id, v_cycle, v_user)
  returning id into v_rotation_id;

  v_base_date := greatest(coalesce(v_group.start_date,timezone('Africa/Kinshasa', now())::date),timezone('Africa/Kinshasa', now())::date);
  insert into public.tontine_rotation_turns(rotation_id,tontine_id,user_id,turn_number,status,due_date)
  select v_rotation_id, p_tontine_id, ordered.member_id, ordered.position::integer,
         case when ordered.position = 1 then 'current' else 'upcoming' end,
         case v_group.frequency
           when 'daily' then v_base_date + (ordered.position - 1)::integer
           when 'weekly' then v_base_date + ((ordered.position - 1)::integer * 7)
           when 'biweekly' then v_base_date + ((ordered.position - 1)::integer * 14)
           else (v_base_date + ((ordered.position - 1)::integer * interval '1 month'))::date
         end
  from unnest(v_member_order) with ordinality as ordered(member_id, position)
  order by ordered.position;

  select id into v_first_turn
  from public.tontine_rotation_turns
  where rotation_id = v_rotation_id and turn_number = 1;

  update public.tontine_rotations
  set current_turn_id = v_first_turn
  where id = v_rotation_id;

  return v_rotation_id;
end;
$$;

-- Keep the existing RPC signature working for older app versions.
create or replace function public.start_tontine_rotation(p_tontine_id uuid)
returns uuid
language sql
security definer
set search_path = ''
as $$
  select public.start_tontine_rotation_ordered(p_tontine_id, null::uuid[]);
$$;

create or replace function public.get_rotation_turn_obligations(p_turn_id uuid)
returns table(
  user_id uuid,
  display_name text,
  expected_amount numeric,
  due_date date,
  status text,
  declared_at timestamptz,
  declared_amount numeric,
  payment_reference text
)
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_tontine_id uuid;
begin
  if (select auth.uid()) is null or not private.is_non_anonymous_user() then
    raise exception 'Connexion requise';
  end if;

  select t.tontine_id into v_tontine_id
  from public.tontine_rotation_turns t
  where t.id = p_turn_id;

  if v_tontine_id is null or not private.is_active_member(v_tontine_id) then
    raise exception 'Accès refusé';
  end if;

  return query
  select
    m.user_id,
    coalesce(p.display_name, 'Membre')::text,
    g.contribution_amount,
    turn.due_date,
    case
      when latest.status = 'confirmed' then 'confirmed'
      when latest.status = 'declared' then 'pending'
      when latest.status = 'rejected' then 'rejected'
      when latest.status = 'late' then 'late'
      when turn.due_date < timezone('Africa/Kinshasa', now())::date then 'late'
      else 'due'
    end::text,
    latest.declared_at,
    latest.amount,
    latest.payment_reference
  from public.tontine_rotation_turns turn
  join public.tontines g on g.id = turn.tontine_id
  join public.tontine_members m on m.tontine_id = turn.tontine_id and m.status = 'active'
  left join public.profiles p on p.id = m.user_id
  left join lateral (
    select c.status, c.declared_at, c.amount, c.payment_reference
    from public.contributions c
    where c.rotation_turn_id = turn.id and c.user_id = m.user_id
    order by c.declared_at desc
    limit 1
  ) latest on true
  where turn.id = p_turn_id
  order by m.joined_at, m.user_id;
end;
$$;

revoke all on function public.start_tontine_rotation_ordered(uuid,uuid[]) from public, anon;
revoke all on function public.start_tontine_rotation(uuid) from public, anon;
revoke all on function public.get_rotation_turn_obligations(uuid) from public, anon;
grant execute on function public.start_tontine_rotation_ordered(uuid,uuid[]) to authenticated;
grant execute on function public.start_tontine_rotation(uuid) to authenticated;
grant execute on function public.get_rotation_turn_obligations(uuid) to authenticated;

create or replace function public.get_my_join_requests()
returns table(
  id uuid,
  tontine_id uuid,
  tontine_name text,
  status text,
  message text,
  decision_reason text,
  created_at timestamptz,
  decided_at timestamptz
)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if (select auth.uid()) is null or not private.is_non_anonymous_user() then
    raise exception 'Connexion requise';
  end if;

  return query
  select jr.id, jr.tontine_id, t.name::text, jr.status::text, jr.message,
         jr.decision_reason, jr.created_at, jr.decided_at
  from public.join_requests jr
  join public.tontines t on t.id = jr.tontine_id
  where jr.user_id = (select auth.uid())
  order by jr.created_at desc
  limit 20;
end;
$$;

revoke all on function public.get_my_join_requests() from public, anon;
grant execute on function public.get_my_join_requests() to authenticated;

create or replace function private.guard_join_request_update()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.id <> old.id or new.tontine_id <> old.tontine_id
     or new.user_id <> old.user_id or new.message is distinct from old.message
     or new.created_at <> old.created_at then
    raise exception 'Les données initiales de la demande ne peuvent pas être modifiées';
  end if;
  if old.status <> 'pending' or new.status not in ('accepted','rejected') then
    raise exception 'Transition de demande invalide';
  end if;
  if new.decision_by is distinct from (select auth.uid()) then
    raise exception 'Décideur invalide';
  end if;
  if new.status = 'rejected' and char_length(trim(coalesce(new.decision_reason,''))) < 5 then
    raise exception 'Un motif d’au moins 5 caractères est obligatoire pour refuser une demande';
  end if;
  if new.status = 'accepted' then
    new.decision_reason := null;
  end if;
  new.decided_at := coalesce(new.decided_at,now());
  return new;
end;
$$;
