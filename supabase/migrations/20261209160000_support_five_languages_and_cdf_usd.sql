-- TONTINE PLUS: French + four national languages of the DRC.
-- fr=French, ln=Lingala, sw=Swahili, lua=Tshiluba, kg=Kikongo.
update public.profiles
set preferred_language = 'fr'
where preferred_language is not null
  and preferred_language not in ('fr', 'ln', 'sw', 'lua', 'kg');

alter table public.profiles
  drop constraint if exists profiles_preferred_language_check;
alter table public.profiles
  add constraint profiles_preferred_language_check
  check (preferred_language in ('fr', 'ln', 'sw', 'lua', 'kg'));

-- Retain the existing CDF/USD allow-list checks and remove the later CDF-only
-- constraints that contradicted the product's two-currency requirement.
alter table public.tontines drop constraint if exists tontines_currency_cdf_only;
alter table public.contributions drop constraint if exists contributions_currency_cdf_only;
alter table public.transactions drop constraint if exists transactions_currency_cdf_only;
alter table public.profiles drop constraint if exists profiles_preferred_currency_cdf_only;
alter table public.tontine_rotation_turns drop constraint if exists rotation_turns_payout_currency_cdf_only;
