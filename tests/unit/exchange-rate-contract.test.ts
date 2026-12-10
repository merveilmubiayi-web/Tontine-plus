import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

test("le taux de change est modifiable uniquement par le président hors rotation active ou en pause", () => {
  const source = readFileSync("src/features/members/components/RealTontineOperations.tsx", "utf8");
  assert.match(source, /group\.role!=="president"/);
  assert.match(source, /\.in\("status",\["active","paused"\]\)/);
  assert.match(source, /update\(\{exchange_rate_cdf_per_usd:rate\}\)/);
  assert.match(source, /Seul le président peut modifier ce taux/);
});

test("la base conserve le taux de référence initial et historise chaque changement", () => {
  const migration = readFileSync("supabase/migrations/20261206120000_rotation_and_exchange_rate.sql", "utf8");
  assert.match(migration, /exchange_rate_cdf_per_usd numeric\(14,4\) not null default 2850/);
  assert.match(migration, /insert into public\.tontine_exchange_rate_history/);
  assert.match(migration, /new\.exchange_rate_cdf_per_usd is distinct from old\.exchange_rate_cdf_per_usd/);
  assert.match(migration, /new\.exchange_rate_cdf_per_usd/);
});

test("les conditions financières, dont le taux, sont verrouillées pendant une rotation", () => {
  const migration = readFileSync("supabase/migrations/20261206120000_rotation_and_exchange_rate.sql", "utf8");
  assert.match(migration, /r\.status in \('active','paused'\)/);
  assert.match(migration, /new\.exchange_rate_cdf_per_usd is distinct from old\.exchange_rate_cdf_per_usd/);
  assert.match(migration, /conditions financières et la capacité sont verrouillées/);
});
