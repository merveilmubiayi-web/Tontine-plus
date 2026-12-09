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

test("les montants de la plateforme restent toujours affichés en CDF", () => {
  assert.equal(formatCdf(2850, "CDF"), "2 850 CDF");
  assert.equal(formatCdf(2850, "USD"), "1,00 USD");
  assert.equal(formatCdf(285000, "USD"), "100,00 USD");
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


test("Tshiluba et Kikongo sont pris en charge dans les deux sens", () => {
  assert.equal(translateText("Tableau de bord", "lua"), "Lutulu lua kulolesha");
  assert.equal(translateText("Tableau de bord", "kg"), "Lutiti lua kutala");
  assert.equal(translateText("Kota", "fr", "kg"), "Se connecter");
  assert.equal(translateText("Kuingila", "fr", "lua"), "Se connecter");
});


test("les erreurs de vérification et notifications sont traduites dans les cinq langues", () => {
  for (const language of ["ln", "sw", "lua", "kg"] as const) {
    assert.notEqual(translateText("Vérifiez votre numéro", language), "Vérifiez votre numéro");
    assert.notEqual(translateText("Cotisation à vérifier", language), "Cotisation à vérifier");
  }
});


test("les notifications métier et les erreurs de chargement sont traduites dans les cinq langues", () => {
  for (const language of ["ln", "sw", "lua", "kg"] as const) {
    assert.notEqual(translateText("Demande acceptée", language), "Demande acceptée");
    assert.notEqual(translateText("Votre demande pour rejoindre la tontine a été acceptée.", language), "Votre demande pour rejoindre la tontine a été acceptée.");
    assert.notEqual(translateText("Votre cotisation a été confirmée.", language), "Votre cotisation a été confirmée.");
    assert.notEqual(translateText("Impossible de charger vos tontines. Réessayer", language), "Impossible de charger vos tontines. Réessayer");
  }
});

test("les messages de vérification sont traduits dans les cinq langues", () => {
  for (const language of ["ln", "sw", "lua", "kg"] as const) {
    assert.notEqual(translateText("Entrez le numéro international utilisé lors de l’inscription.", language), "Entrez le numéro international utilisé lors de l’inscription.");
    assert.notEqual(translateText("Le code a été accepté, mais aucune session n’a été créée. Essayez de vous connecter.", language), "Le code a été accepté, mais aucune session n’a été créée. Essayez de vous connecter.");
    assert.notEqual(translateText("Un nouveau code SMS a été demandé. Respectez le délai anti-spam avant une autre demande.", language), "Un nouveau code SMS a été demandé. Respectez le délai anti-spam avant une autre demande.");
  }
});


test("les traductions ajoutées tardivement restent réversibles lors du changement de langue", () => {
  assert.equal(translateText("Kobima elongi te. Meka lisusu.", "fr", "ln"), "La déconnexion a échoué. Réessayez.");
  assert.equal(translateText("Imeshindikana kutoka. Jaribu tena.", "fr", "sw"), "La déconnexion a échoué. Réessayez.");
});

// Keep the five-language preference and notification regression suite in CI.
