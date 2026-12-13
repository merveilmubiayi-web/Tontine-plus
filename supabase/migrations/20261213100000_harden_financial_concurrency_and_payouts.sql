-- TONTINE+: serialize contribution declarations with payouts and harden accounting.
-- This migration is intentionally staged in Git; do not apply to production until
-- the matching staging database and end-to-end financial scenarios pass.

-- A payout reference must identify one payout only within a tontine. Refuse to
-- create the index if historical duplicates exist so no existing ledger is altered.
do $$
begin
  if exists (
    select 1
    from public.transactions
    where type = 'payout' and nullif(btrim(reference), '') is not null
    group by tontine_id, btrim(reference)
    having count(*) > 1
  ) then
    raise exception 'Duplicate payout references exist; reconcile the ledger before applying this migration.';
  end if;
end;
$$;

create unique index if not exists transactions_unique_payout_reference_per_tontine
  on public.transactions(tontine_id, (btrim(reference)))
  where type = 'payout' and nullif(btrim(reference), '') is not null;

-- Serialize membership mutations with rotation startup. The rotation starter
-- already locks the parent tontine row before reading its active members; this
-- trigger takes the same lock before allowing a membership change.
create or replace function private.guard_rotation_membership_change()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_tontine_id uuid;
  v_locked_group_id uuid;
begin
  v_tontine_id := case when tg_op = 'DELETE' then old.tontine_id else new.tontine_id end;

  if tg_op = 'UPDATE' and old.tontine_id is distinct from new.tontine_id then
    for v_locked_group_id in
      select t.id
      from public.tontines t
      where t.id in (old.tontine_id, new.tontine_id)
      order by t.id
    loop
      perform 1 from public.tontines where id = v_locked_group_id for update;
    end loop;

    if exists (
      select 1 from public.tontine_rotations r
      where r.tontine_id in (old.tontine_id, new.tontine_id)
        and r.status in ('active','paused')
    ) then
      raise exception 'La liste des membres est verrouillée pendant une rotation active';
    end if;
  else
    perform 1 from public.tontines where id = v_tontine_id for update;

    if exists (
      select 1 from public.tontine_rotations r
      where r.tontine_id = v_tontine_id and r.status in ('active','paused')
    ) then
      if tg_op in ('INSERT','DELETE') then
        raise exception 'La liste des membres est verrouillée pendant une rotation active';
      elsif tg_op = 'UPDATE' and (
        new.user_id is distinct from old.user_id
        or new.tontine_id is distinct from old.tontine_id
        or new.status is distinct from old.status
        or new.role is distinct from old.role
      ) then
        raise exception 'La liste des membres est verrouillée pendant une rotation active';
      end if;
    end if;
  end if;

  if tg_op = 'DELETE' then
    return old;
  end if;
  return new;
end;
$$;

-- Lock the current turn before accepting a contribution. This serializes the
-- insert with record_tontine_payout(): either the declaration commits first and
-- blocks payout, or payout commits first and the now-paid turn rejects the insert.
create or replace function private.guard_rotation_contribution()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_group public.tontines%rowtype;
  v_turn public.tontine_rotation_turns%rowtype;
begin
  if not private.is_non_anonymous_user() or new.user_id <> (select auth.uid()) then
    raise exception 'Session membre requise';
  end if;

  select * into v_group
  from public.tontines
  where id = new.tontine_id;
  if not found then
    raise exception 'Tontine introuvable';
  end if;

  if new.currency <> v_group.currency or new.amount <> v_group.contribution_amount then
    raise exception 'Le montant et la devise doivent correspondre à la cotisation prévue';
  end if;

  new.exchange_rate_cdf_per_usd := v_group.exchange_rate_cdf_per_usd;
  new.amount_cdf_equivalent := case
    when new.currency = 'USD' then round(new.amount * v_group.exchange_rate_cdf_per_usd, 2)
    else round(new.amount, 2)
  end;

  if v_group.type = 'rotative' then
    select r.current_turn_id into new.rotation_turn_id
    from public.tontine_rotations r
    where r.tontine_id = new.tontine_id and r.status = 'active';

    if new.rotation_turn_id is null then
      raise exception 'Le président doit démarrer la rotation avant les cotisations';
    end if;

    select * into v_turn
    from public.tontine_rotation_turns
    where id = new.rotation_turn_id
    for update;

    if not found
       or v_turn.tontine_id <> new.tontine_id
       or v_turn.status <> 'current' then
      raise exception 'Ce tour n’est plus le tour actif de cette tontine';
    end if;

    new.due_date := v_turn.due_date;
    new.period_label := 'Tour #' || v_turn.turn_number;
  elsif new.rotation_turn_id is not null then
    raise exception 'Cette tontine ne possède pas de rotation';
  end if;

  return new;
end;
$$;


-- A validated contribution is immutable. Without this transition guard, an
-- already-confirmed contribution could be changed to rejected/late while its
-- accounting transaction remained in the ledger.
create or replace function private.guard_contribution_update()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.id <> old.id or new.tontine_id <> old.tontine_id or new.user_id <> old.user_id
     or new.amount <> old.amount or new.currency <> old.currency
     or new.due_date is distinct from old.due_date
     or new.period_label is distinct from old.period_label
     or new.proof_path is distinct from old.proof_path
     or new.rotation_turn_id is distinct from old.rotation_turn_id
     or new.exchange_rate_cdf_per_usd is distinct from old.exchange_rate_cdf_per_usd
     or new.amount_cdf_equivalent is distinct from old.amount_cdf_equivalent
     or new.payment_method is distinct from old.payment_method
     or new.payment_reference is distinct from old.payment_reference
     or new.declared_at <> old.declared_at or new.created_at <> old.created_at then
    raise exception 'Une déclaration de cotisation ne peut pas être réécrite';
  end if;

  if old.status <> 'declared' then
    raise exception 'Une cotisation déjà traitée ne peut plus être modifiée';
  end if;

  if new.status not in ('confirmed','rejected','late') then
    raise exception 'Statut de validation invalide';
  end if;

  if not private.has_tontine_role(new.tontine_id, array['president','treasurer']::text[]) then
    raise exception 'Seul le président ou le trésorier peut traiter une cotisation';
  end if;

  if new.validated_by is distinct from (select auth.uid()) then
    raise exception 'Validateur invalide';
  end if;

  new.validated_at := now();
  if new.status = 'confirmed' then
    new.rejection_reason := null;
  elsif new.status = 'rejected' and nullif(trim(new.rejection_reason),'') is null then
    raise exception 'Un motif est requis pour rejeter une cotisation';
  end if;

  return new;
end;
$$;

-- The existing contribution_guard_update trigger already invokes this function.
-- Fail safely if the expected trigger is missing; do not attach a duplicate trigger.
do $
begin
  if not exists (
    select 1
    from pg_trigger t
    join pg_class c on c.oid = t.tgrelid
    join pg_namespace n on n.oid = c.relnamespace
    where not t.tgisinternal
      and n.nspname = 'public'
      and c.relname = 'contributions'
      and t.tgname = 'contribution_guard_update'
  ) then
    raise exception 'Expected contribution_guard_update trigger is missing; refusing to install an unattached immutability guard.';
  end if;
end;
$$;

-- Recheck every active member, not just the raw number of confirmed rows.
-- The total actually confirmed must equal the contractual pot exactly.
create or replace function public.record_tontine_payout(p_turn_id uuid, p_reference text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user uuid := (select auth.uid());
  v_turn public.tontine_rotation_turns%rowtype;
  v_rotation public.tontine_rotations%rowtype;
  v_group public.tontines%rowtype;
  v_members integer;
  v_confirmed_members integer;
  v_confirmed_total numeric(18,2);
  v_next uuid;
  v_reference text := nullif(btrim(p_reference), '');
begin
  if v_user is null or not private.is_non_anonymous_user() or v_reference is null then
    raise exception 'Connexion et référence de décaissement requises';
  end if;

  select * into v_turn
  from public.tontine_rotation_turns
  where id = p_turn_id
  for update;
  if not found then
    raise exception 'Tour introuvable';
  end if;

  if not private.has_tontine_role(v_turn.tontine_id, array['president','treasurer']::text[]) then
    raise exception 'Seul le président ou le trésorier peut enregistrer le décaissement';
  end if;

  select * into v_rotation
  from public.tontine_rotations
  where id = v_turn.rotation_id
  for update;

  if v_rotation.status <> 'active'
     or v_rotation.current_turn_id <> p_turn_id
     or v_turn.status <> 'current' then
    raise exception 'Ce n’est pas le tour actif';
  end if;

  select * into v_group
  from public.tontines
  where id = v_turn.tontine_id;

  if exists (
    select 1
    from public.transactions
    where tontine_id = v_turn.tontine_id
      and type = 'payout'
      and btrim(reference) = v_reference
  ) then
    raise exception 'Cette référence de décaissement a déjà été utilisée';
  end if;

  select count(*) into v_members
  from public.tontine_members
  where tontine_id = v_turn.tontine_id and status = 'active';

  select
    count(distinct c.user_id)::integer,
    coalesce(sum(c.amount), 0)::numeric(18,2)
  into v_confirmed_members, v_confirmed_total
  from public.contributions c
  join public.tontine_members m
    on m.tontine_id = c.tontine_id
   and m.user_id = c.user_id
   and m.status = 'active'
  where c.rotation_turn_id = p_turn_id
    and c.status = 'confirmed'
    and c.currency = v_group.currency
    and c.amount = v_group.contribution_amount;

  if v_members < 2
     or v_confirmed_members <> v_members
     or v_confirmed_total <> (v_members * v_group.contribution_amount) then
    raise exception 'Le décaissement est bloqué : chaque membre actif doit avoir une cotisation confirmée au montant et à la devise prévus';
  end if;

  update public.tontine_rotation_turns
  set status = 'paid',
      payout_amount = v_confirmed_total,
      payout_currency = v_group.currency,
      payout_reference = v_reference,
      paid_at = now(),
      paid_by = v_user
  where id = p_turn_id;

  insert into public.transactions
    (tontine_id,actor_id,type,amount,currency,description,reference,exchange_rate_cdf_per_usd,amount_cdf_equivalent)
  values
    (v_turn.tontine_id,v_user,'payout',v_confirmed_total,v_group.currency,
     'Décaissement du tour #' || v_turn.turn_number,v_reference,
     v_group.exchange_rate_cdf_per_usd,
     case
       when v_group.currency = 'USD' then round(v_confirmed_total * v_group.exchange_rate_cdf_per_usd, 2)
       else round(v_confirmed_total, 2)
     end);

  select id into v_next
  from public.tontine_rotation_turns
  where rotation_id = v_turn.rotation_id
    and turn_number = v_turn.turn_number + 1;

  if v_next is null then
    update public.tontine_rotations
    set status = 'completed', current_turn_id = null, completed_at = now()
    where id = v_rotation.id;
  else
    update public.tontine_rotation_turns
    set status = 'current'
    where id = v_next;

    update public.tontine_rotations
    set current_turn_id = v_next
    where id = v_rotation.id;
  end if;
end;
$$;

revoke all on function public.record_tontine_payout(uuid, text) from public, anon;
grant execute on function public.record_tontine_payout(uuid, text) to authenticated;
