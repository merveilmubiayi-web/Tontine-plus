import assert from "node:assert/strict";
import test from "node:test";
import { formatCdf, translateText } from "../../src/lib/preferences";

test("le français et le lingala traduisent les libellés principaux", () => {
  assert.equal(translateText("Tableau de bord", "ln"), "Etanda ya botali");
  assert.equal(translateText("Etanda ya botali", "fr"), "Tableau de bord");
  assert.equal(translateText("Vous avez rejoint le groupe avec le code KIN-2026.", "ln"), "Okoti na etuluku na code KIN-2026.");
  assert.equal(translateText("Okoti na etuluku na code KIN-2026.", "fr"), "Vous avez rejoint le groupe avec le code KIN-2026.");
  assert.equal(translateText("Mes tontines", "ln"), "Ba tontine na ngai");
  assert.equal(translateText("Tableau de bord", "ln"), "Etanda ya botali");
  assert.equal(translateText("Etanda ya botali", "fr"), "Tableau de bord");
});

test("les montants sont formatés dans la devise choisie sans modifier la valeur source", () => {
  assert.match(formatCdf(2850, "CDF"), /CDF$/);
  assert.equal(formatCdf(2850, "USD"), "$1,00 USD");
  assert.equal(formatCdf(285000, "USD"), "$100,00 USD");
});


test("les nouveaux intitulés de navigation administration sont traduits dans les deux sens", () => {
  assert.equal(translateText("Supervision & Statistiques", "ln"), "Bolandi mpe mituya");
  assert.equal(translateText("Bolandi mpe mituya", "fr"), "Supervision & Statistiques");
  assert.equal(translateText("Journal d’audit", "ln"), "Buku ya audit");
  assert.equal(translateText("Buku ya audit", "fr"), "Journal d’audit");
});


test("les libellés mobiles du bureau et de l'administration sont traduits", () => {
  assert.equal(translateText("Annonces", "ln"), "Mayebisi");
  assert.equal(translateText("Opérations", "ln"), "Misala");
  assert.equal(translateText("Réclamations ouvertes", "ln"), "Bambela oyo efungwami");
  assert.equal(translateText("Mayebisi", "fr"), "Annonces");
});



test("le swahili est traduit dans les deux sens et utilise les libellés d’authentification", () => {
  assert.equal(translateText("Tableau de bord", "sw"), "Dashibodi");
  assert.equal(translateText("Dashibodi", "fr", "sw"), "Tableau de bord");
  assert.equal(translateText("Créer un compte", "sw"), "Fungua akaunti");
  assert.equal(translateText("Numéro de téléphone", "sw"), "Nambari ya simu");
});
