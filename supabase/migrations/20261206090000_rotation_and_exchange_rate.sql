-- TONTINE PLUS: real rotation workflow and auditable USD/CDF rate.
-- This file is staged in a feature branch. Do not apply to the production database
-- until the branch has passed review and a separate staging database has been tested.

alter table public.tontines
  add column if not exists exchange_rate_cdf_per_usd numeric(14,4) not null default 2850,
  add column if not exists exchange_rate_updated_at timestamptz,
  add column if not exists exchange_rate_updated_by uuid references auth.users(id);

alter table public.tontines
  add constraint tontines_exchange_rate_positive
  check (exchange_rate_cdf_per_usd > 0 and exchange_rate_cdf_per_usd <= 1000000);

alter table public.transactions
  add column if not exists exchange_rate_cdf_per_usd numeric(14,4),
  add column if not exists amount_cdf_equivalent numeric(18,2);

alter table public.contributions
  add column if not exists rotation_turn_id uuid,
  add column if not exists exchange_rate_cdf_per_usd numeric(14,4),
  add column if not exists amount_cdf_equivalent numeric(18,2),
  add column if not exists payment_method text,
  add column if not exists payment_reference text;

create table if not exists public.tontine_rotations (
  id uuid primary key default gen_random_uuid(),
  tontine_id uuid not null references public.tontines(id) on delete cascade,
  cycle_number integer not null default 1 check (cycle_number > 0),
  status text not null default 'active' check (status in ('active','completed','paused')),
  current_turn_id uuid,
  started_by uuid not null references auth.users(id),
  started_at timestamptz not null default now(),
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  unique (tontine_id, cycle_number)
);

create unique index if not exists tontine_one_active_rotation on public.tontine_rotations(tontine_id) where status = 'active';

create table if not exists public.tontine_rotation_turns (
  id uuid primary key default gen_random_uuid(),
  rotation_id uuid not null references public.tontine_rotations(id) on delete cascade,
  tontine_id uuid not null references public.tontines(id) on delete cascade,
  user_id uuid not null references auth.users(id),
  turn_number integer not null check (turn_number > 0),
  status text not null default 'upcoming' check (status in ('upcoming','current','paid','skipped')),
  due_date date,
  payout_amount numeric(18,2),
  payout_currency text check (payout_currency in ('CDF','USD')),
  payout_reference text,
  paid_at timestamptz,
  paid_by uuid references auth.users(id),
  created_at timestamptz not null default now(),
  unique (rotation_id, turn_number),
  unique (rotation_id, user_id),
  unique (id, tontine_id)
);

alter table public.tontine_rotations
  add constraint tontine_rotations_current_turn_fk
  foreign key (current_turn_id) references public.tontine_rotation_turns(id)
  deferrable initially deferred;

alter table public.contributions
  add constraint contributions_rotation_turn_fk
  foreign key (rotation_turn_id) references public.tontine_rotation_turns(id);

create unique index if not exists contributions_one_active_attempt_per_member_per_turn
  on public.contributions(rotation_turn_id, user_id)
  where rotation_turn_id is not null and status in ('declared','confirmed');

create table if not exists public.tontine_exchange_rate_history (
  id uuid primary key default gen_random_uuid(),
  tontine_id uuid not null references public.tontines(id) on delete cascade,
  old_rate numeric(14,4) not null,
  new_rate numeric(14,4) not null,
  changed_by uuid not null references auth.users(id),
  changed_at timestamptz not null default now()
);

create unique index if not exists rotation_one_current_turn on public.tontine_rotation_turns(rotation_id) where status = 'current';
create index if not exists rotation_turns_tontine_idx on public.tontine_rotation_turns(tontine_id, turn_number);
create index if not exists contributions_rotation_turn_idx on public.contributions(rotation_turn_id, status);

-- Freeze the member list and the core financial terms once a rotation has begun.
create or replace function private.guard_rotation_membership_change()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare v_tontine_id uuid;
begin
  v_tontine_id := case when tg_op = 'DELETE' then old.tontine_id else new.tontine_id end;
  if exists (
    select 1 from public.tontine_rotations r
    where r.tontine_id = v_tontine_id and r.status in ('active','paused')
  ) then
    if tg_op in ('INSERT','DELETE') then
      raise exception 'La liste des membres est verrouillée pendant une rotation active';
    elsif tg_op = 'UPDATE' and (new.user_id is distinct from old.user_id
       or new.tontine_id is distinct from old.tontine_id
       or new.status is distinct from old.status
       or new.role is distinct from old.role) then
      raise exception 'La liste des membres est verrouillée pendant une rotation active';
    end if;
  end if;
  if tg_op = 'DELETE' then return old; end if;
  return new;
end;
$$;

drop trigger if exists tontine_rotation_membership_guard on public.tontine_members;
create trigger tontine_rotation_membership_guard
before insert or update or delete on public.tontine_members
for each row execute function private.guard_rotation_membership_change();

create or replace function private.guard_rotation_tontine_terms()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if exists (
    select 1 from public.tontine_rotations r
    where r.tontine_id = old.id and r.status in ('active','paused')
  ) and (
    new.contribution_amount is distinct from old.contribution_amount
    or new.currency is distinct from old.currency
    or new.frequency is distinct from old.frequency
    or new.max_members is distinct from old.max_members
    or new.type is distinct from old.type
    or new.exchange_rate_cdf_per_usd is distinct from old.exchange_rate_cdf_per_usd
  ) then
    raise exception 'Les conditions financières et la capacité sont verrouillées pendant la rotation';
  end if;
  return new;
end;
$$;

drop trigger if exists tontine_rotation_terms_guard on public.tontines;
create trigger tontine_rotation_terms_guard
before update on public.tontines
for each row execute function private.guard_rotation_tontine_terms();

create or replace function private.capture_tontine_exchange_rate()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.exchange_rate_cdf_per_usd is distinct from old.exchange_rate_cdf_per_usd then
    new.exchange_rate_updated_at := now();
    new.exchange_rate_updated_by := (select auth.uid());
    insert into public.tontine_exchange_rate_history(tontine_id, old_rate, new_rate, changed_by)
    values (new.id, old.exchange_rate_cdf_per_usd, new.exchange_rate_cdf_per_usd, (select auth.uid()));
    insert into public.notifications(user_id,title,body,type,metadata)
    select m.user_id,
           'Taux USD/CDF modifié',
           'Le président a fixé le taux de 1 USD à ' || new.exchange_rate_cdf_per_usd::text || ' CDF pour cette tontine.',
           'info',
           jsonb_build_object('event','exchange_rate_changed','tontine_id',new.id,'exchange_rate_cdf_per_usd',new.exchange_rate_cdf_per_usd)
    from public.tontine_members m
    where m.tontine_id = new.id and m.status = 'active';
  end if;
  return new;
end;
$$;

drop trigger if exists tontine_exchange_rate_audit on public.tontines;
create trigger tontine_exchange_rate_audit
before update of exchange_rate_cdf_per_usd on public.tontines
for each row execute function private.capture_tontine_exchange_rate();

-- Preserve the exact exchange-rate snapshot in the accounting ledger.
create or replace function private.record_confirmed_contribution()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if old.status <> 'confirmed' and new.status = 'confirmed' then
    insert into public.transactions
      (tontine_id,contribution_id,actor_id,type,amount,currency,description,exchange_rate_cdf_per_usd,amount_cdf_equivalent,reference)
    values
      (new.tontine_id,new.id,new.validated_by,'contribution',new.amount,new.currency,
       'Cotisation confirmée',new.exchange_rate_cdf_per_usd,new.amount_cdf_equivalent,new.payment_reference)
    on conflict (contribution_id) do nothing;
  end if;
  return new;
end;
$$;

-- A contribution snapshots the group's exchange rate and cannot be altered after submission.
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
  select * into v_group from public.tontines where id = new.tontine_id;
  if not found then raise exception 'Tontine introuvable'; end if;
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
    select * into v_turn from public.tontine_rotation_turns where id = new.rotation_turn_id;
    if not found or v_turn.tontine_id <> new.tontine_id or v_turn.status <> 'current' then
      raise exception 'Ce tour n’est pas le tour actif de cette tontine';
    end if;
    new.due_date := v_turn.due_date;
    new.period_label := 'Tour #' || v_turn.turn_number;
  elsif new.rotation_turn_id is not null then
    raise exception 'Cette tontine ne possède pas de rotation';
  end if;
  return new;
end;
$$;

drop trigger if exists contribution_rotation_snapshot on public.contributions;
create trigger contribution_rotation_snapshot
before insert on public.contributions
for each row execute function private.guard_rotation_contribution();

-- Keep the financial/rotation snapshot immutable during validation.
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
  if new.status not in ('confirmed','rejected','late') then
    raise exception 'Statut de validation invalide';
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

create or replace function public.start_tontine_rotation(p_tontine_id uuid)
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
  v_count integer;
  v_cycle integer;
begin
  if v_user is null or not private.is_non_anonymous_user()
     or not private.has_tontine_role(p_tontine_id, array['president']::text[]) then
    raise exception 'Seul le président connecté peut démarrer la rotation';
  end if;
  select * into v_group from public.tontines where id = p_tontine_id and status = 'active' for update;
  if not found then raise exception 'Tontine active introuvable'; end if;
  if v_group.type <> 'rotative' then raise exception 'Cette tontine n’est pas de type rotatif'; end if;
  select count(*) into v_count from public.tontine_members
    where tontine_id = p_tontine_id and status = 'active';
  if v_count < 2 then raise exception 'Il faut au moins deux membres actifs'; end if;
  if exists(select 1 from public.tontine_rotations where tontine_id = p_tontine_id and status in ('active','paused')) then
    raise exception 'Une rotation est déjà en cours pour cette tontine';
  end if;
  select coalesce(max(cycle_number),0) + 1 into v_cycle
    from public.tontine_rotations where tontine_id = p_tontine_id;
  insert into public.tontine_rotations(tontine_id, cycle_number, started_by)
  values (p_tontine_id, v_cycle, v_user) returning id into v_rotation_id;

  insert into public.tontine_rotation_turns(rotation_id,tontine_id,user_id,turn_number,status,due_date)
  select v_rotation_id, p_tontine_id, ranked.user_id, ranked.turn_number,
         case when ranked.turn_number = 1 then 'current' else 'upcoming' end,
         greatest(coalesce(v_group.start_date,current_date),current_date) +
           case v_group.frequency
             when 'daily' then (ranked.turn_number - 1) * interval '1 day'
             when 'weekly' then (ranked.turn_number - 1) * interval '1 week'
             when 'biweekly' then (ranked.turn_number - 1) * interval '2 weeks'
             else (ranked.turn_number - 1) * interval '1 month'
           end
    from (
      select m.user_id, row_number() over(order by m.joined_at, m.user_id)::integer as turn_number
      from public.tontine_members m
      where m.tontine_id = p_tontine_id and m.status = 'active'
    ) ranked
    order by ranked.turn_number;

  select id into v_first_turn from public.tontine_rotation_turns
    where rotation_id = v_rotation_id and turn_number = 1;
  update public.tontine_rotations set current_turn_id = v_first_turn where id = v_rotation_id;
  return v_rotation_id;
end;
$$;

create or replace function public.get_rotation_turn_progress(p_turn_id uuid)
returns table(active_members integer, confirmed_members integer, required_amount numeric, confirmed_amount numeric)
language plpgsql
stable
security definer
set search_path = ''
as $$
declare v_tontine_id uuid;
begin
  if auth.uid() is null or not private.is_non_anonymous_user() then
    raise exception 'Connexion requise';
  end if;
  select t.tontine_id into v_tontine_id
  from public.tontine_rotation_turns t where t.id = p_turn_id;
  if v_tontine_id is null or not private.is_active_member(v_tontine_id) then
    raise exception 'Accès refusé';
  end if;
  return query
  select
    count(distinct m.user_id)::integer,
    count(distinct m.user_id) filter (where c.status = 'confirmed')::integer,
    (count(distinct m.user_id) * g.contribution_amount)::numeric,
    coalesce(sum(c.amount) filter (where c.status = 'confirmed'),0)::numeric
  from public.tontine_members m
  join public.tontines g on g.id = m.tontine_id
  left join public.contributions c
    on c.rotation_turn_id = p_turn_id and c.user_id = m.user_id
  where m.tontine_id = v_tontine_id and m.status = 'active'
  group by g.contribution_amount;
end;
$$;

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
  v_confirmed integer;
  v_total numeric(18,2);
  v_next uuid;
begin
  if v_user is null or not private.is_non_anonymous_user() or nullif(trim(p_reference),'') is null then
    raise exception 'Connexion et référence de décaissement requises';
  end if;
  select * into v_turn from public.tontine_rotation_turns where id = p_turn_id for update;
  if not found then raise exception 'Tour introuvable'; end if;
  if not private.has_tontine_role(v_turn.tontine_id, array['president','treasurer']::text[]) then
    raise exception 'Seul le président ou le trésorier peut enregistrer le décaissement';
  end if;
  select * into v_rotation from public.tontine_rotations where id = v_turn.rotation_id for update;
  if v_rotation.status <> 'active' or v_rotation.current_turn_id <> p_turn_id or v_turn.status <> 'current' then
    raise exception 'Ce n’est pas le tour actif';
  end if;
  select * into v_group from public.tontines where id = v_turn.tontine_id;
  select count(*) into v_members from public.tontine_members
    where tontine_id = v_turn.tontine_id and status = 'active';
  select count(*) into v_confirmed from public.contributions
    where rotation_turn_id = p_turn_id and status = 'confirmed';
  if v_confirmed <> v_members then
    raise exception 'Le décaissement est bloqué : toutes les cotisations doivent être confirmées';
  end if;
  v_total := v_members * v_group.contribution_amount;
  update public.tontine_rotation_turns
    set status = 'paid', payout_amount = v_total, payout_currency = v_group.currency,
        payout_reference = trim(p_reference), paid_at = now(), paid_by = v_user
    where id = p_turn_id;
  insert into public.notifications(user_id,title,body,type,metadata)
  select m.user_id,'Décaissement du tour enregistré',
         'Le versement du tour #' || v_turn.turn_number::text || ' a été enregistré pour ' || v_group.name || '.',
         'success',jsonb_build_object('event','rotation_payout','turn_id',v_turn.id,'tontine_id',v_turn.tontine_id)
  from public.tontine_members m
  where m.tontine_id=v_turn.tontine_id and m.status='active';
  insert into public.transactions(tontine_id,actor_id,type,amount,currency,description,reference,exchange_rate_cdf_per_usd,amount_cdf_equivalent)
  values (v_turn.tontine_id,v_user,'payout',v_total,v_group.currency,
          'Décaissement du tour #' || v_turn.turn_number,p_reference,v_group.exchange_rate_cdf_per_usd,
          case when v_group.currency = 'USD' then round(v_total * v_group.exchange_rate_cdf_per_usd,2) else round(v_total,2) end);

  select id into v_next from public.tontine_rotation_turns
    where rotation_id = v_turn.rotation_id and turn_number = v_turn.turn_number + 1;
  if v_next is null then
    update public.tontine_rotations set status = 'completed', current_turn_id = null, completed_at = now()
      where id = v_rotation.id;
  else
    update public.tontine_rotation_turns set status = 'current' where id = v_next;
    update public.tontine_rotations set current_turn_id = v_next where id = v_rotation.id;
  end if;
end;
$$;

-- Real notifications are generated by database events, never by demo fixtures.
create or replace function private.notify_new_contribution()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare v_group_name text;
begin
  select name into v_group_name from public.tontines where id = new.tontine_id;
  insert into public.notifications(user_id,title,body,type,metadata)
  select m.user_id,
         'Cotisation à vérifier',
         'Une cotisation de ' || new.amount::text || ' ' || new.currency || ' a été déclarée dans ' || coalesce(v_group_name,'votre tontine') || '.',
         'info',
         jsonb_build_object('tontine_id',new.tontine_id,'contribution_id',new.id)
  from public.tontine_members m
  where m.tontine_id = new.tontine_id and m.status = 'active'
    and m.role in ('president','treasurer') and m.user_id <> new.user_id;
  return new;
end;
$$;

create or replace function private.notify_contribution_validation()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare v_group_name text;
begin
  if old.status is distinct from new.status and new.status in ('confirmed','rejected','late') then
    select name into v_group_name from public.tontines where id = new.tontine_id;
    insert into public.notifications(user_id,title,body,type,metadata)
    values (
      new.user_id,
      case new.status when 'confirmed' then 'Cotisation confirmée' when 'rejected' then 'Cotisation rejetée' else 'Cotisation en retard' end,
      case new.status
        when 'confirmed' then 'Votre cotisation dans ' || coalesce(v_group_name,'votre tontine') || ' a été confirmée.'
        when 'rejected' then 'Votre cotisation dans ' || coalesce(v_group_name,'votre tontine') || ' a été rejetée. Motif : ' || coalesce(new.rejection_reason,'non précisé')
        else 'Votre cotisation dans ' || coalesce(v_group_name,'votre tontine') || ' a été marquée en retard.'
      end,
      case new.status when 'confirmed' then 'success' when 'rejected' then 'error' else 'warning' end,
      jsonb_build_object('tontine_id',new.tontine_id,'contribution_id',new.id)
    );
  end if;
  return new;
end;
$$;

create or replace function private.notify_rotation_turn_status()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_group_name text;
  v_beneficiary_name text;
  v_title text;
  v_body text;
begin
  if tg_op = 'INSERT' then
    if new.status <> 'current' then return new; end if;
  elsif tg_op = 'UPDATE' then
    if old.status is not distinct from new.status or new.status not in ('current','paid') then return new; end if;
  else
    return new;
  end if;
  select name into v_group_name from public.tontines where id = new.tontine_id;
    select display_name into v_beneficiary_name from public.profiles where id = new.user_id;
    if new.status = 'paid' then
      v_title := 'Tour payé';
      v_body := 'Le tour #' || new.turn_number::text || ' de ' || coalesce(v_group_name,'votre tontine') || ' a été enregistré comme payé à ' || coalesce(v_beneficiary_name,'un membre') || '.';
    else
      v_title := 'Nouveau tour actif';
      v_body := 'Le tour #' || new.turn_number::text || ' de ' || coalesce(v_group_name,'votre tontine') || ' est ouvert pour ' || coalesce(v_beneficiary_name,'un membre') || '.';
    end if;
    insert into public.notifications(user_id,title,body,type,metadata)
    select m.user_id,v_title,v_body,case new.status when 'paid' then 'success' else 'info' end,
           jsonb_build_object('tontine_id',new.tontine_id,'rotation_turn_id',new.id)
    from public.tontine_members m
    where m.tontine_id = new.tontine_id and m.status = 'active';
  end if;
  return new;
end;
$$;

-- Enable Supabase Realtime for the authenticated notification inbox.
do $
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'notifications'
  ) then
    alter publication supabase_realtime add table public.notifications;
  end if;
end;
$$;

alter table public.tontine_rotations enable row level security;
alter table public.tontine_rotation_turns enable row level security;
alter table public.tontine_exchange_rate_history enable row level security;

drop trigger if exists contribution_notify_officers on public.contributions;
create trigger contribution_notify_officers
after insert on public.contributions
for each row execute function private.notify_new_contribution();

drop trigger if exists contribution_notify_member on public.contributions;
create trigger contribution_notify_member
after update of status on public.contributions
for each row execute function private.notify_contribution_validation();

create or replace function private.notify_join_request_created()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.notifications(user_id,title,body,type,metadata)
  select m.user_id,'Nouvelle demande d’adhésion','Une personne souhaite rejoindre votre tontine.',
         'info',jsonb_build_object('event','join_request_created','join_request_id',new.id,'tontine_id',new.tontine_id)
  from public.tontine_members m
  where m.tontine_id=new.tontine_id and m.status='active'
    and m.role in ('president','treasurer') and m.user_id<>new.user_id;
  return new;
end;
$$;

drop trigger if exists join_request_notify_officers on public.join_requests;
create trigger join_request_notify_officers after insert on public.join_requests
for each row execute function private.notify_join_request_created();

create or replace function private.notify_join_request_decision()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if old.status is distinct from new.status and new.status in ('accepted','rejected') then
    insert into public.notifications(user_id,title,body,type,metadata)
    values (
      new.user_id,
      case new.status when 'accepted' then 'Demande acceptée' else 'Demande refusée' end,
      case new.status when 'accepted' then 'Votre demande pour rejoindre la tontine a été acceptée.' else 'Votre demande pour rejoindre la tontine a été refusée.' end,
      case new.status when 'accepted' then 'success' else 'warning' end,
      jsonb_build_object('event','join_request_' || new.status,'join_request_id',new.id,'tontine_id',new.tontine_id)
    );
  end if;
  return new;
end;
$$;

drop trigger if exists join_request_notify_member on public.join_requests;
create trigger join_request_notify_member after update of status on public.join_requests
for each row execute function private.notify_join_request_decision();

drop trigger if exists rotation_turn_notify_members on public.tontine_rotation_turns;
create trigger rotation_turn_notify_members
after insert or update of status on public.tontine_rotation_turns
for each row execute function private.notify_rotation_turn_status();

drop policy if exists rotations_select_members on public.tontine_rotations;
create policy rotations_select_members on public.tontine_rotations
for select to authenticated
using ((select private.is_non_anonymous_user()) and (select private.is_active_member(tontine_rotations.tontine_id)));

drop policy if exists rotation_turns_select_members on public.tontine_rotation_turns;
create policy rotation_turns_select_members on public.tontine_rotation_turns
for select to authenticated
using ((select private.is_non_anonymous_user()) and (select private.is_active_member(tontine_rotation_turns.tontine_id)));

drop policy if exists exchange_rate_history_select_members on public.tontine_exchange_rate_history;
create policy exchange_rate_history_select_members on public.tontine_exchange_rate_history
for select to authenticated
using ((select private.is_non_anonymous_user()) and (select private.is_active_member(tontine_exchange_rate_history.tontine_id)));

grant select on public.tontine_rotations, public.tontine_rotation_turns, public.tontine_exchange_rate_history to authenticated;
grant select, insert on public.contributions to authenticated;
grant update (exchange_rate_cdf_per_usd) on public.tontines to authenticated;

revoke all on function public.start_tontine_rotation(uuid) from public, anon;
revoke all on function public.get_rotation_turn_progress(uuid) from public, anon;
revoke all on function public.record_tontine_payout(uuid,text) from public, anon;
grant execute on function public.start_tontine_rotation(uuid) to authenticated;
grant execute on function public.get_rotation_turn_progress(uuid) to authenticated;
grant execute on function public.record_tontine_payout(uuid,text) to authenticated;

-- Only president/treasurer may see every declaration in a group; each member sees their own.
-- Existing contributions_select_own_or_officer policy remains the source of row access.
