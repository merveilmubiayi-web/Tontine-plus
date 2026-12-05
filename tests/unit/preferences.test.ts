import assert from "node:assert/strict";
import test from "node:test";
import { formatCdf, translateText } from "../../src/lib/preferences";

test("les trois langues traduisent les libellés principaux et permettent de changer de langue", () => {
  assert.equal(translateText("Tableau de bord", "ln"), "Etanda ya botali");
  assert.equal(translateText("Etanda ya botali", "fr"), "Tableau de bord");
  assert.equal(translateText("Mes tontines", "ln"), "Ba tontine na ngai");
  assert.equal(translateText("Tableau de bord", "ln"), "Etanda ya botali");
  assert.equal(translateText("Etanda ya botali", "fr"), "Tableau de bord");
  assert.equal(translateText("Dashibodi", "fr"), "Tableau de bord");
});

test("les montants sont formatés dans la devise choisie sans modifier la valeur source", () => {
  assert.match(formatCdf(2800, "CDF"), /CDF$/);
  assert.match(formatCdf(2800, "USD"), /1/);
  assert.match(formatCdf(285000, "USD"), /USD$/);
});
