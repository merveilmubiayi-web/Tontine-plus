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
  assert.match(formatCdf(2800, "CDF"), /CDF$/);
  assert.equal(formatCdf(2800, "USD"), "$1,00 USD");
  assert.equal(formatCdf(285000, "USD"), "$101,79 USD");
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


test("le swahili traduit les libellés principaux et permet le retour au français", () => {
  assert.equal(translateText("Tableau de bord", "sw"), "Dashibodi");
  assert.equal(translateText("Mes tontines", "sw"), "Vikundi vyangu vya tontine");
  assert.equal(translateText("Créer un compte", "sw"), "Fungua akaunti");
  assert.equal(translateText("Gestion des utilisateurs", "sw"), "Usimamizi wa watumiaji");
  assert.equal(translateText("Espace 2 — Président & Trésorier", "sw"), "Eneo la 2 — Mwenyekiti na mweka hazina");
  assert.equal(translateText("Annonce publiée dans cette démonstration.", "sw"), "Tangazo limechapishwa katika mfano huu.");
  assert.equal(translateText("Tontine rotative (Likelemba)", "sw"), "Tontine ya mzunguko (Likelemba)");
  assert.equal(translateText("Dashibodi", "fr"), "Tableau de bord");
  assert.equal(translateText("Fungua akaunti", "fr"), "Créer un compte");
  assert.equal(translateText("Tangazo limechapishwa katika mfano huu.", "fr"), "Annonce publiée dans cette démonstration.");
});
