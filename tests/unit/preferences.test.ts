import assert from "node:assert/strict";
import test from "node:test";
import { formatCdf, translateText } from "../../src/lib/preferences";

test("les deux langues traduisent les libellés principaux et permettent le retour au français", () => {
  assert.equal(translateText("Tableau de bord", "ln"), "Etanda ya botali");
  assert.equal(translateText("Etanda ya botali", "fr"), "Tableau de bord");
  assert.equal(translateText("Mes tontines", "ln"), "Ba tontine na ngai");
});

test("les montants sont formatés dans la devise choisie sans modifier la valeur source", () => {
  assert.match(formatCdf(2800, "CDF"), /CDF$/);
  assert.match(formatCdf(2800, "USD"), /1/);
  assert.match(formatCdf(285000, "USD"), /USD$/);
});
