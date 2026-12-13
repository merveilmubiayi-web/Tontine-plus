import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const migration = readFileSync(
  "supabase/migrations/20261213100000_harden_financial_concurrency_and_payouts.sql",
  "utf8",
);

test("une déclaration verrouille le tour courant avant de vérifier son statut", () => {
  assert.match(migration, /from public\.tontine_rotation_turns[\s\S]*?for update/i);
  assert.match(migration, /v_turn\.status <> 'current'/);
});

test("un décaissement exige une cotisation confirmée exacte par membre actif", () => {
  assert.match(migration, /count\(distinct c\.user_id\)/i);
  assert.match(migration, /c\.status = 'confirmed'/);
  assert.match(migration, /c\.currency = v_group\.currency/);
  assert.match(migration, /c\.amount = v_group\.contribution_amount/);
  assert.match(migration, /v_confirmed_members <> v_members/);
  assert.match(migration, /v_confirmed_total <> \(v_members \* v_group\.contribution_amount\)/);
});

test("une référence de décaissement normalisée ne peut pas être réutilisée", () => {
  assert.match(migration, /transactions_unique_payout_reference_per_tontine/);
  assert.match(migration, /group by tontine_id, btrim\(reference\)/);
  assert.match(migration, /on public\.transactions\(tontine_id, \(btrim\(reference\)\)\)/);
  assert.match(migration, /btrim\(reference\) = v_reference/);
});

test("le décaissement conserve le taux et l'équivalent CDF dans le journal", () => {
  assert.match(migration, /exchange_rate_cdf_per_usd/);
  assert.match(migration, /amount_cdf_equivalent/);
  assert.match(migration, /insert into public\.transactions/);
});

test("une cotisation traitée devient immuable et exige un président ou trésorier", () => {
  assert.match(migration, /old\.status <> 'declared'/);
  assert.match(migration, /Une cotisation déjà traitée ne peut plus être modifiée/);
  assert.match(migration, /private\.has_tontine_role\(new\.tontine_id, array\['president','treasurer'\]/);
});

test("les changements de membres sont sérialisés avec le démarrage d'une rotation", () => {
  assert.match(migration, /create or replace function private\.guard_rotation_membership_change/);
  assert.match(migration, /perform 1 from public\.tontines where id = v_tontine_id for update/);
  assert.match(migration, /r\.status in \('active','paused'\)/);
});

test("la garde d'immuabilité réutilise le déclencheur déjà installé", () => {
  assert.match(migration, /create or replace function private\.guard_contribution_update/);
  assert.match(migration, /t\.tgname = 'contribution_guard_update'/);
  assert.doesNotMatch(migration, /create trigger contribution_immutable_guard/i);
});

test("les fonctions PL/pgSQL ont des délimiteurs dollar valides", () => {
  assert.doesNotMatch(migration, /^as \$(?:\r?\n)(?:declare|begin)/im);
  assert.doesNotMatch(migration, /^\$;$/m);
  assert.match(migration, /create or replace function public\.record_tontine_payout\(/i);
});

test("le décaissement reste exposé via le RPC public attendu par le frontend", () => {
  assert.match(migration, /grant execute on function public\.record_tontine_payout\(uuid, text\) to authenticated/i);
  assert.doesNotMatch(migration, /create or replace function private\.record_tontine_payout\(/i);
});

const hardeningMigration = readFileSync(
  "supabase/migrations/20261213113000_add_fk_indexes_and_restrict_trigger_exec.sql",
  "utf8",
);

test("les clés étrangères sans index disposent d'index dédiés", () => {
  for (const indexName of [
    "contributions_validated_by_idx",
    "join_requests_decision_by_idx",
    "tontine_announcements_author_id_idx",
    "tontine_claims_assigned_to_idx",
    "tontine_exchange_rate_history_changed_by_idx",
    "tontine_exchange_rate_history_tontine_id_idx",
    "tontine_rotation_turns_paid_by_idx",
    "tontine_rotation_turns_user_id_idx",
    "tontine_rotations_current_turn_id_idx",
    "tontine_rotations_started_by_idx",
    "tontines_creator_id_idx",
    "tontines_exchange_rate_updated_by_idx",
    "transactions_actor_id_idx",
    "platform_admin_audit_log_actor_id_idx",
    "platform_super_admins_granted_by_idx",
  ]) {
    assert.match(hardeningMigration, new RegExp(`create index if not exists ${indexName}`, "i"));
  }
});

test("les fonctions déclencheurs SECURITY DEFINER ne sont pas exposées en RPC", () => {
  assert.match(hardeningMigration, /revoke all on function private\\.guard_rotation_contribution\\(\\) from public, anon, authenticated/i);
  assert.match(hardeningMigration, /revoke all on function private\\.record_confirmed_contribution\\(\\) from public, anon, authenticated/i);
  assert.doesNotMatch(hardeningMigration, /grant execute on function private\\./i);
});
