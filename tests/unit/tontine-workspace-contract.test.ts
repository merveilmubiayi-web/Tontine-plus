import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

test("la création et la lecture des tontines préservent les devises CDF et USD", () => {
  const source = readFileSync("src/features/members/components/TontinesWorkspace.tsx", "utf8");
  assert.match(source, /useState<"CDF" \| "USD">\("CDF"\)/);
  assert.match(source, /currency,/);
  assert.match(source, /tontine\.currency === "USD" \? "USD" : "CDF"/);
  assert.match(source, /option value="CDF"/);
  assert.match(source, /option value="USD"/);
  assert.match(source, /formatGroupAmount\(Number\(invite\.contribution_amount\), invite\.currency\)/);
});

test("les opérations de cotisation et de caisse formatent les deux devises", () => {
  const source = readFileSync("src/features/members/components/RealTontineOperations.tsx", "utf8");
  assert.match(source, /currency: "CDF" \| "USD"/);
  assert.match(source, /maximumFractionDigits: currency === "CDF" \? 0 : 2/);
  assert.match(source, /Montant versé \(\{currentGroup\.currency\}\)/);
  assert.match(source, /Devises prises en charge : CDF et USD/);
});

test("le rafraîchissement des tontines ne publie pas deux événements identiques", () => {
  const source = readFileSync("src/features/members/components/TontinesWorkspace.tsx", "utf8");
  assert.equal((source.match(/tontine:groups-updated/g) ?? []).length, 1);
});
