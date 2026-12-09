-- TONTINE PLUS uses CDF as its only supported currency.
-- Historical USD exchange-rate columns are retained for audit compatibility,
-- but new and updated financial records must be denominated in CDF.
alter table public.tontines
  add constraint tontines_currency_cdf_only check (currency = 'CDF');

alter table public.contributions
  add constraint contributions_currency_cdf_only check (currency = 'CDF');

alter table public.transactions
  add constraint transactions_currency_cdf_only check (currency = 'CDF');

alter table public.profiles
  add constraint profiles_preferred_currency_cdf_only check (preferred_currency = 'CDF');

alter table public.tontine_rotation_turns
  add constraint rotation_turns_payout_currency_cdf_only
  check (payout_currency is null or payout_currency = 'CDF');
