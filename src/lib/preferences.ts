"use client";

import { useEffect, useState } from "react";

export type AppLanguage = "fr" | "ln" | "sw";
export type AppCurrency = "CDF" | "USD";
export const DEMO_CDF_PER_USD = 2800;

const dictionary: Record<string, string> = Object.fromEntries([
  ["Espace 1 — Membre","Esika 1 — Mondimi"],
  ["Espace 2 — Président & Trésorier","Esika 2 — Mokambi & Mobombi mbongo"],
  ["Espace 3 — Admin Général","Esika 3 — Mokambi monene"],
  ["Espace 1 : Membre","Esika 1 : Mondimi"],
  ["Espace 2 : Président & Trésorier","Esika 2 : Bakambi"],
  ["Espace 3 : Admin Général","Esika 3 : Mokambi monene"],
  ["Tableau de bord","Etanda ya botali"], ["Mes tontines","Ba tontine na ngai"],
  ["Déclarer une cotisation","Kosakola lifuti"], ["Déclarer & Reçus","Kosakola & ba récépissés"],
  ["Échéances & Tours","Mikolo ya kofuta & ba tours"], ["Membres & Réclamations","Bandimi & mbela"],
  ["Accueil","Ndako"], ["Tontines","Ba tontine"], ["Cotiser","Kofuta"], ["Tours","Ba tours"],
  ["Membres","Bandimi"], ["Navigation Membre","Nzela ya mondimi"],
  ["Gestion de Groupe","Boyangeli ya etuluku"], ["Supervision Globale","Bolandi ya mobimba"],
  ["Vue Président","Botali ya mokambi"], ["Volet Trésorier","Mosala ya mobombi mbongo"],
  ["Trésorerie","Mbongo ya etuluku"], ["Opérations sensibles","Misala ya ntina mingi"],
  ["Gérer les groupes","Boyangeli ba etuluku"], ["Gestion des groupes","Boyangeli ya bituluku"],
  ["Groupes actifs","Bituluku oyo ezali kosala"], ["Membres à relancer","Bandimi ya kokundwela"],
  ["Contrôle des cotisations","Botali ya kofuta"], ["Confirmer","Kondimisa"], ["Rejeter","Koboya"],
  ["Double validation obligatoire","Bondimi mibale esengeli"], ["Administration générale","Boyangeli monene"],
  ["Supervision de TONTINE PLUS","Bolandi ya TONTINE PLUS"], ["Vue globale","Botali ya mobimba"],
  ["Utilisateurs","Basaleli"], ["Groupes","Bituluku"], ["Réclamations","Bambela"],
  ["Journal d'audit","Registre ya botali"], ["Paramètres","Bobongisi"], ["Tous","Nyonso"],
  ["Créer une tontine","Kosala tontine"], ["Rejoindre une tontine","Kokota na tontine"],
  ["Détails et tours","Makambo ya sikisiki mpe ba tours"], ["Montant versé (CDF)","Mbongo efutami (CDF)"],
  ["Référence de transaction","Référence ya transaction"], ["Envoyer la déclaration","Kotinda lisakola"],
  ["Déclaration enregistrée dans cette démonstration.","Lisakola ekomami na démonstration oyo."],
  ["Annuaire des membres","Liste ya bandimi"], ["Nouvelle réclamation","Mbela ya sika"],
  ["Objet de la réclamation","Motó ya mbela"], ["Décrivez votre problème...","Limbolá mokakatano na yo..."],
  ["Envoyer","Kotinda"], ["Mes réclamations","Bambela na ngai"], ["Membre actif","Mondimi oyo azali kosala"],
  ["En retard","Na retard"], ["Confirmée","Endimami"], ["Rejetée","Eboyami"], ["Déclarée","Esakolami"],
  ["En attente de validation","Ezali kozela bondimi"], ["Français","Lingala"], ["Devise :","Mbongo :"],
  ["Code invitation","Code ya libyangi"], ["Profil / Démo","Profil / Démo"], ["Notifications","Mayebisi"],
  ["Montant attendu","Mbongo oyo esengeli"], ["Bénéficiaire","Mopesi ya litomba"],
  ["Calendrier des échéances","Manaka ya mikolo ya kofuta"], ["Espace Responsable","Esika ya mokambi"],
  ["Espace Président","Esika ya mokambi"], ["Espace Trésorier","Esika ya mobombi mbongo"],
  ["Rechercher","Koluka"], ["Enregistrer","Kobomba"], ["Annuler","Kolongola"], ["Fermer","Kokanga"],
  ["Statut","Etat"], ["Date","Mokolo"], ["Montant","Mbongo"], ["Actions","Misala"],
  ["Créer un compte","Kosala compte"], ["Connectez-vous","Kota na compte"],
  ["Numéro de téléphone","Numéro ya telefone"], ["Mot de passe","Mot de passe"],
  ["Confirmer le mot de passe","Kondimisa mot de passe"],
  ["Adresse e-mail (facultatif)","Adresse e-mail (soki olingi)"],
  ["Se connecter","Kokota"], ["Créer mon compte","Kosala compte na ngai"],
  ["Vous avez déjà un compte ?","Ozali déjà na compte ?"],
  ["Vous n'avez pas encore de compte ?","Ozali naino na compte te ?"],
  ["Mot de passe oublié ?","Obosani mot de passe ?"], ["Retour à l'application","Kozonga na application"],
  ["Bon retour","Boyei malamu lisusu"], ["Rejoignez TONTINE PLUS","Yaka na TONTINE PLUS"],
  ["Transparence des cotisations","Polele ya mbongo ya lisungi"],
  ["Likelemba & cotisations en RDC","Likelemba mpe mbongo ya lisungi na RDC"],
  ["Suivez les déclarations, les validations et l'ordre des bénéficiaires dans un espace clair.","Landela masakola, bondimi mpe molongo ya bato oyo bazwaka mbongo."],
  ["Votre numéro de téléphone sera votre identifiant principal.","Numéro ya telefone na yo ekozala elembo ya kokota."],
  ["Retrouvez vos groupes, cotisations et échéances.","Zwa lisusu bituluku, mbongo ya lisungi mpe mikolo ya kofuta."],
  ["Indiquez votre numéro pour démarrer la récupération du compte.","Kotisa numéro na yo mpo na kobanda kozongisa compte."],
  ["Les deux mots de passe ne correspondent pas.","Ba mot de passe mibale ekokani te."],
  ["Le mot de passe doit contenir au moins 8 caractères.","Mot de passe esengeli kozala na bilembo ata 8."],
  ["Connexion de démonstration : l'authentification sera activée lors de l'intégration du serveur.","Connexion ya démonstration: authentification ekosalema tango serveur ekokɔtisama."],
  ["Inscription de démonstration : aucun compte réel n'a été créé.","Inscription ya démonstration: compte ya solo esalemi naino te."],
  ["Likelemba & Cotisations RDC","Likelemba mpe mbongo ya lisungi na RDC"],
  ["Membre • Kinshasa","Mondimi • Kinshasa"], ["Membre • Kinshasa, RDC","Mondimi • Kinshasa, RDC"],
  ["Ajoutez un justificatif fictif (référence Mobile Money / capture). La validation finale revient au trésorier.","Bakisa elembo ya kofuta (référence Mobile Money / foto). Mobombi mbongo nde akondimisa yango."],
  ["Groupe concerné","Etuluku oyo etali"], ["Canal de paiement","Nzela ya kofuta"],
  ["Justificatif fictif (Référence / Fichier)","Elembo ya kofuta (Référence / Fichier)"],
  ["Déclarer (Passe en attente de validation)","Kosakola (ekozela bondimi)"],
  ["État de mes cotisations & Reçus","Lolenge ya lifuti na ngai & ba récépissés"],
  ["Cliquez sur un reçu pour l'imprimer","Finá na récépissé mpo na konyata yango"],
  ["Calendrier des échéances & Bénéficiaires","Manaka ya kofuta & bato oyo bakozwa mbongo"],
  ["Suivez les dates limites et l'ordre de passage par groupe","Landela mikolo ya suka mpe molongo ya kozwa mbongo na etuluku"],
  ["Participants des groupes et suivi de vos réclamations","Bandimi ya bituluku mpe bolandi ya bambela na yo"],
  ["Gestion du groupe","Boyangeli ya etuluku"],
  ["Rôles distincts, cumul encadré par les règles du groupe et double validation pour opérations sensibles.","Misala ekabwani; kosangisa mikumba elandaka mibeko ya etuluku mpe misala ya ntina esengaka bondimi mibale."],
  ["Cumul Président + Trésorier :","Kosangisa mokambi + mobombi mbongo :"],
  ["Autorisé (selon règles)","Endimami (kolanda mibeko)"],
  ["Volet Trésorier (Validation)","Mosala ya mobombi mbongo (Bondimi)"],
  ["Règles, Tours & Opérations sensibles","Mibeko, ba tours & misala ya ntina"],
  ["Publier une annonce au groupe","Kobimisa nsango na etuluku"], ["Publier l'annonce","Kobimisa nsango"],
  ["Suivi des retards & Réclamations du groupe","Bolandi ya retard & bambela ya etuluku"],
  ["Recettes Déclarées (Non confirmées)","Mbongo esakolami (endimami naino te)"],
  ["Recettes Confirmées (Encaissées)","Mbongo endimami (eyambami)"],
  ["Déclarations à vérifier (Justificatifs)","Masakola ya kotala (bilembo ya kofuta)"],
  ["Opérations sensibles (Validation supplémentaire requise)","Misala ya ntina (bondimi mosusu esengeli)"],
  ["Changement d'ordre des bénéficiaires, modification du montant de cotisation ou décaissement du tour.","Kobongola molongo ya bato oyo bakozwa mbongo, motuya ya lifuti to kofuta tour."],
  ["Double contrôle","Botali mibale"], ["Supervision Plateforme","Bolandi ya plateforme"],
  ["Administrateur Général","Mokambi monene"],
  ["Supervise l'ensemble de la plateforme Tontine+ (distinct de la gestion d'un groupe par un président).","Atalaka plateforme Tontine+ mobimba, ekeseni na boyangeli ya etuluku na mokambi."],
  ["Statut : Opérationnel","Lolenge : Ezali kosala"], ["Utilisateurs actifs","Basaleli oyo bazali kosala"],
  ["Groupes enregistrés","Bituluku oyo ekomami"], ["Abonnements simulés","Ba abonnements ya ndakisa"],
  ["Signalements ouverts","Bilembo oyo efungwami"], ["Tous les groupes & Responsables","Bituluku nyonso & bakambi"],
  ["Signalements & Réclamations globales","Bilembo & bambela ya mobimba"],
  ["Langues & Catégories de tontines","Minoko & mitindo ya ba tontine"],
  ["Français (Actif)","Français (ezali kosala)"], ["Lingala (Actif)","Lingala (ezali kosala)"],
  ["Tontine rotative (Likelemba)","Tontine ya kobalusana (Likelemba)"],
  ["Cotisation organisation","Lifuti ya lisanga"], ["Cagnotte événement","Mbongo ya likita"],
  ["Journal d'activité plateforme","Buku ya misala ya plateforme"],
  ["Créer une tontine / cotisation","Kosala tontine / lifuti"], ["Nom du groupe","Kombo ya etuluku"],
  ["Type","Lolenge"], ["Montant (CDF)","Motuya (CDF)"], ["Fréquence","Mbala boni"],
  ["Mensuelle","Sanza na sanza"], ["Hebdomadaire","Pɔsɔ na pɔsɔ"], ["Bimensuelle","Mbala mibale na sanza"],
  ["Créer le groupe","Kosala etuluku"], ["Rejoindre avec un code d'invitation","Kokota na code ya libyangi"],
  ["Codes disponibles en démo :","Ba code oyo ezali na démonstration :"],
  ["Rejoindre le groupe","Kokota na etuluku"], ["Profil & Compte Démo","Profil & compte ya ndakisa"],
  ["Connexion rapide (profil fictif)","Connexion ya lombangu (profil ya ndakisa)"],
  ["Modifier / Créer un compte démo","Kobongisa / Kosala compte ya ndakisa"],
  ["Enregistrer le profil","Kobomba profil"], ["Envoyer une réclamation","Kotinda mbela"],
  ["Notifications simulées","Mayebisi ya ndakisa"], ["Reçu de démonstration","Récépissé ya ndakisa"],
  ["Imprimer / Enregistrer PDF","Konyata / Kobomba PDF"],
  ["Rejoindre (Code)","Kokota (Code)"], ["Cotisations confirmées (validées)","Ba cotisations endimami"],
  ["Argent vérifié par le trésorier","Mbongo etalelami na mobombi mbongo"],
  ["Déclarées / En attente de validation","Esakolami / Ezali kozela bondimi"],
  ["Non comptabilisé comme confirmé","Etángami naino te lokola endimami"],
  ["Prochain tour (Tontine Likelemba Famille)","Tour ekoya (Tontine Likelemba Famille)"],
  ["Comprendre les 5 statuts d'une cotisation","Kososola ba statut 5 ya cotisation"],
  ["Règle de transparence","Mobeko ya polele"],
  ["Une cotisation en attente n'est jamais affichée comme de l'argent déjà confirmé.","Cotisation oyo ezali kozela emonisamaka te lokola mbongo endimami."],
  ["Soumise avec justificatif.","Etindami na preuve."], ["Vérification trésorier.","Botali ya mobombi mbongo."],
  ["Validée et encaissée.","Endimami mpe ezwami."], ["Refusée avec motif.","Eboyami na ntina."],
  ["Échéance dépassée.","Mokolo ya kofuta eleki."], ["Déclarer cotisation","Kosakola cotisation"],
  ["Réclamation","Mbela"], ["Mes Tontines & Cotisations","Ba tontine mpe ba cotisations na ngai"],
  ["Voir tout","Talá nyonso"], ["Annonces des groupes","Mayebisi ya bituluku"],
  ["Mes tontines et groupes","Ba tontine mpe bituluku na ngai"],
  ["Consultez les cotisations, les membres et l'ordre des bénéficiaires.","Talá ba cotisations, bandimi mpe molongo ya ba bénéficiaires."],
  ["Créer","Kosala"], ["Filtrer les groupes","Kopona bituluku"], ["Organisations","Ba organisations"],
  ["Cagnottes","Ba cagnottes"], ["Échéance","Mokolo ya kofuta"],
  ["Aucun groupe ne correspond à ce filtre.","Etuluku moko te ekokani na filtre oyo."],
  ["Déclarez un paiement et suivez son statut. Une déclaration n'est pas encore une cotisation confirmée.","Sakolá kofuta mpe landá statut na yango. Lisakola ezali naino cotisation endimami te."],
  ["Justificatif (facultatif)","Preuve (soki olingi)"], ["Choisir une image ou un PDF","Pona elilingi to PDF"],
  ["Le fichier reste local dans cette démo.","Fichier etikali na appareil na démonstration oyo."],
  ["Historique de mes cotisations","Historique ya ba cotisations na ngai"], ["À régulariser","Esengeli kobongisa"],
  ["Échéances et ordre des bénéficiaires","Mikolo ya kofuta mpe molongo ya ba bénéficiaires"],
  ["Calendrier de démonstration des prochains versements et des tours.","Calendrier ya démonstration ya kofuta mpe ba tours ekoya."],
  ["Prochaine échéance","Mokolo ya kofuta ekoya"], ["Bénéficiaire prévu","Bénéficiaire oyo ekanisami"],
  ["Outils du président et du trésorier. Toutes les actions sont simulées.","Bisaleli ya mokambi mpe mobombi mbongo. Misala nyonso ezali simulation."],
  ["Groupes suivis","Bituluku oyo elandami"], ["Cotisations à vérifier","Ba cotisations ya kotala"],
  ["Vérifiez le montant et la référence avant de confirmer.","Talá mbongo mpe référence liboso ya kondimisa."],
  ["Pilotage global, suivi des comptes et contrôle des activités de démonstration.","Boyangeli ya mobimba, kolandela ba comptes mpe misala ya démonstration."],
  ["Statut plateforme","Statut ya plateforme"], ["Activité récente","Mosala ya sika"],
  ["Gestion des utilisateurs","Boyangeli basaleli"],
  ["Activation et suspension simulées, sans compte réel.","Activation mpe suspension ya simulation, compte ya solo te."],
  ["Tous les groupes","Bituluku nyonso"], ["Réclamations et signalements","Bambela mpe ba signalements"],
  ["Journal d'audit de démonstration","Journal ya audit ya démonstration"],
  ["Paramètres généraux","Bobongisi ya mobimba"], ["Nom de la plateforme","Kombo ya plateforme"],
  ["Devise de référence","Mbongo ya référence"], ["Langue principale","Monoko ya liboso"],
  ["Zone géographique","Esika"], ["Enregistrer les paramètres de démonstration","Kobomba bobongisi ya démonstration"],
  ["Paramètres enregistrés localement pour cette session.","Bobongisi ebombami na appareil mpo na session oyo."]
]);

const swahiliDictionary: Record<string, string> = Object.fromEntries([
  ["Tableau de bord","Dashibodi"],["Mes tontines","Tontine zangu"],["Déclarer une cotisation","Wasilisha mchango"],["Déclarer & Reçus","Michango na risiti"],["Échéances & Tours","Tarehe za malipo na zamu"],["Membres & Réclamations","Wanachama na malalamiko"],
  ["Espace 1 — Membre","Eneo 1 — Mwanachama"],["Espace 2 — Président & Trésorier","Eneo 2 — Mwenyekiti na Mweka Hazina"],["Espace 3 — Admin Général","Eneo 3 — Msimamizi Mkuu"],["Accueil","Nyumbani"],["Tontines","Tontine"],["Cotiser","Changia"],["Membres","Wanachama"],
  ["Vue Président","Muhtasari wa mwenyekiti"],["Volet Trésorier","Sehemu ya mweka hazina"],["Trésorerie","Hazina"],["Opérations sensibles","Shughuli nyeti"],["Gestion des groupes","Usimamizi wa vikundi"],["Groupes actifs","Vikundi vinavyotumika"],["Membres à relancer","Wanachama wa kukumbushwa"],["Contrôle des cotisations","Ukaguzi wa michango"],
  ["Confirmer","Thibitisha"],["Rejeter","Kataa"],["Administration générale","Usimamizi mkuu"],["Supervision de TONTINE PLUS","Usimamizi wa TONTINE PLUS"],["Vue globale","Muhtasari wa jumla"],["Utilisateurs","Watumiaji"],["Groupes","Vikundi"],["Réclamations","Malalamiko"],["Journal d'audit","Rekodi ya ukaguzi"],["Paramètres","Mipangilio"],
  ["Créer une tontine","Unda tontine"],["Rejoindre une tontine","Jiunge na tontine"],["Détails et tours","Maelezo na zamu"],["Montant versé (CDF)","Kiasi kilicholipwa (CDF)"],["Référence de transaction","Nambari ya muamala"],["Envoyer la déclaration","Tuma taarifa"],["Annuaire des membres","Orodha ya wanachama"],["Nouvelle réclamation","Malalamiko mapya"],["Objet de la réclamation","Mada ya malalamiko"],["Décrivez votre problème...","Eleza tatizo lako..."],["Envoyer","Tuma"],["Mes réclamations","Malalamiko yangu"],
  ["En retard","Imechelewa"],["Confirmée","Imethibitishwa"],["Rejetée","Imekataliwa"],["Déclarée","Imewasilishwa"],["En attente de validation","Inasubiri uthibitisho"],["Code invitation","Msimbo wa mwaliko"],["Profil / Démo","Wasifu"],["Notifications","Arifa"],["Montant attendu","Kiasi kinachotarajiwa"],["Bénéficiaire","Mnufaika"],["Calendrier des échéances","Kalenda ya malipo"],
  ["Créer un compte","Fungua akaunti"],["Connectez-vous","Ingia"],["Numéro de téléphone","Nambari ya simu"],["Mot de passe","Nenosiri"],["Confirmer le mot de passe","Thibitisha nenosiri"],["Adresse e-mail (facultatif)","Barua pepe (si lazima)"],["Se connecter","Ingia"],["Créer mon compte","Fungua akaunti yangu"],["Vous avez déjà un compte ?","Tayari una akaunti?"],["Vous n'avez pas encore de compte ?","Bado huna akaunti?"],["Mot de passe oublié ?","Umesahau nenosiri?"],["Retour à l'application","Rudi kwenye programu"],["Bon retour","Karibu tena"],["Rejoignez TONTINE PLUS","Jiunge na TONTINE PLUS"],
  ["Rejoindre (Code)","Jiunge (msimbo)"],["Cotisations confirmées (validées)","Michango iliyothibitishwa"],["Argent vérifié par le trésorier","Fedha zilizokaguliwa na mweka hazina"],["Déclarées / En attente de validation","Zilizowasilishwa / Zinasubiri uthibitisho"],["Non comptabilisé comme confirmé","Haijahesabiwa kuwa imethibitishwa"],["Prochain tour (Tontine Likelemba Famille)","Zamu inayofuata (Tontine Likelemba Famille)"],["Comprendre les 5 statuts d'une cotisation","Elewa hali 5 za mchango"],["Règle de transparence","Kanuni ya uwazi"],["Soumise avec justificatif.","Imewasilishwa pamoja na uthibitisho."],["Vérification trésorier.","Ukaguzi wa mweka hazina."],["Validée et encaissée.","Imethibitishwa na kupokelewa."],["Refusée avec motif.","Imekataliwa kwa sababu."],["Échéance dépassée.","Tarehe ya mwisho imepita."],
  ["Mes Tontines & Cotisations","Tontine na michango yangu"],["Voir tout","Tazama yote"],["Annonces des groupes","Matangazo ya vikundi"],["Mes tontines et groupes","Tontine na vikundi vyangu"],["Consultez les cotisations, les membres et l'ordre des bénéficiaires.","Angalia michango, wanachama na mpangilio wa wanufaika."],["Créer","Unda"],["Filtrer les groupes","Chuja vikundi"],["Organisations","Mashirika"],["Cagnottes","Mifuko ya pamoja"],["Échéance","Tarehe ya malipo"],["Aucun groupe ne correspond à ce filtre.","Hakuna kikundi kinacholingana na kichujio hiki."],
  ["Déclarez un paiement et suivez son statut. Une déclaration n'est pas encore une cotisation confirmée.","Wasilisha malipo na ufuatilie hali yake. Taarifa bado si mchango uliothibitishwa."],["Groupe concerné","Kikundi husika"],["Canal de paiement","Njia ya malipo"],["Justificatif (facultatif)","Uthibitisho (si lazima)"],["Choisir une image ou un PDF","Chagua picha au PDF"],["Le fichier reste local dans cette démo.","Faili inabaki kwenye kifaa hiki katika onyesho hili."],["Historique de mes cotisations","Historia ya michango yangu"],["À régulariser","Inahitaji kurekebishwa"],["Échéances et ordre des bénéficiaires","Tarehe za malipo na mpangilio wa wanufaika"],["Calendrier de démonstration des prochains versements et des tours.","Kalenda ya mfano ya malipo na zamu zijazo."],["Prochaine échéance","Malipo yanayofuata"],["Bénéficiaire prévu","Mnufaika aliyepangwa"],
  ["Outils du président et du trésorier. Toutes les actions sont simulées.","Zana za mwenyekiti na mweka hazina. Vitendo vyote ni vya mfano."],["Groupes suivis","Vikundi vinavyofuatiliwa"],["Cotisations à vérifier","Michango ya kukaguliwa"],["Vérifiez le montant et la référence avant de confirmer.","Kagua kiasi na nambari ya muamala kabla ya kuthibitisha."],["Pilotage global, suivi des comptes et contrôle des activités de démonstration.","Uendeshaji wa jumla, ufuatiliaji wa akaunti na udhibiti wa shughuli za mfano."],["Statut plateforme","Hali ya jukwaa"],["Activité récente","Shughuli za hivi karibuni"],["Gestion des utilisateurs","Usimamizi wa watumiaji"],["Activation et suspension simulées, sans compte réel.","Uanzishaji na kusimamisha ni vya mfano, hakuna akaunti halisi."],["Tous les groupes","Vikundi vyote"],["Réclamations et signalements","Malalamiko na taarifa"],["Journal d'audit de démonstration","Rekodi ya ukaguzi ya mfano"],["Paramètres généraux","Mipangilio ya jumla"],["Nom de la plateforme","Jina la jukwaa"],["Devise de référence","Sarafu ya msingi"],["Langue principale","Lugha kuu"],["Zone géographique","Eneo la kijiografia"],["Enregistrer les paramètres de démonstration","Hifadhi mipangilio ya mfano"],["Paramètres enregistrés localement pour cette session.","Mipangilio imehifadhiwa kwenye kifaa kwa kipindi hiki."]
]);
const reverseSwahiliDictionary = Object.fromEntries(Object.entries(swahiliDictionary).map(([fr, sw]) => [sw, fr]));

const reverseDictionary = Object.fromEntries(Object.entries(dictionary).map(([fr, ln]) => [ln, fr]));
const getLanguage = (): AppLanguage => { if (typeof window === "undefined") return "fr"; const saved = window.localStorage.getItem("tontine-language"); return saved === "ln" || saved === "sw" ? saved : "fr"; };
const getCurrency = (): AppCurrency => typeof window !== "undefined" && window.localStorage.getItem("tontine-currency") === "USD" ? "USD" : "CDF";

export function translateText(value: string, language: AppLanguage) {
  const clean = value.trim();
  if (!clean) return value;
  const french = reverseDictionary[clean] ?? reverseSwahiliDictionary[clean] ?? clean;
  const translated = language === "fr" ? french : language === "ln"
    ? (dictionary[clean] ?? dictionary[french] ?? clean)
    : (swahiliDictionary[clean] ?? swahiliDictionary[french] ?? clean);
  return translated === clean ? value : value.replace(clean, translated);
}

export function applyLanguageToDocument(language: AppLanguage) {
  if (typeof document === "undefined") return;
  document.documentElement.lang = language;
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  let node: Node | null;
  while ((node = walker.nextNode())) {
    if (node.parentElement?.closest("script,style,svg,[data-no-translate]")) continue;
    const current = node.nodeValue ?? "";
    const next = translateText(current, language);
    if (next !== current) node.nodeValue = next;
  }
  document.querySelectorAll<HTMLElement>("input[placeholder],textarea[placeholder],button[aria-label],*[title]").forEach((element) => {
    for (const attr of ["placeholder", "aria-label", "title"]) {
      const value = element.getAttribute(attr);
      if (value) element.setAttribute(attr, translateText(value, language));
    }
  });
  window.localStorage.setItem("tontine-language", language);
  window.dispatchEvent(new CustomEvent("tontine:language-change", { detail: language }));
}

let observer: MutationObserver | undefined;
export function observeLanguageChanges() {
  if (typeof document === "undefined" || observer) return;
  observer = new MutationObserver((records) => {
    const language = getLanguage();
    for (const record of records) {
      if (record.type === "characterData" && record.target.nodeType === Node.TEXT_NODE) {
        const textNode = record.target as Text;
        const next = translateText(textNode.nodeValue ?? "", language);
        if (next !== textNode.nodeValue) textNode.nodeValue = next;
      }
      record.addedNodes.forEach((added) => {
        if (added.nodeType === Node.TEXT_NODE) {
          const next = translateText(added.nodeValue ?? "", language);
          if (next !== added.nodeValue) added.nodeValue = next;
        } else if (added instanceof HTMLElement) {
          const walker = document.createTreeWalker(added, NodeFilter.SHOW_TEXT);
          let child: Node | null;
          while ((child = walker.nextNode())) {
            const next = translateText(child.nodeValue ?? "", language);
            if (next !== child.nodeValue) child.nodeValue = next;
          }
        }
      });
    }
  });
  observer.observe(document.body, { subtree: true, childList: true, characterData: true });
}

export function formatCdf(amountCdf: number, currency: AppCurrency = getCurrency()) {
  const amount = currency === "USD" ? amountCdf / DEMO_CDF_PER_USD : amountCdf;
  const formatted = amount.toLocaleString("fr-FR", { minimumFractionDigits: currency === "USD" ? 2 : 0, maximumFractionDigits: currency === "USD" ? 2 : 0 });
  return currency === "USD" ? `$${formatted} USD` : `${formatted} CDF`;
}

export function useAppCurrency() {
  const [currency, setCurrency] = useState<AppCurrency>("CDF");
  useEffect(() => {
    setCurrency(getCurrency());
    const update = (event: Event) => {
      const detail = (event as CustomEvent<AppCurrency | { currency?: AppCurrency }>).detail;
      setCurrency(typeof detail === "string" ? detail : detail?.currency ?? getCurrency());
    };
    window.addEventListener("tontine:currency-change", update);
    return () => window.removeEventListener("tontine:currency-change", update);
  }, []);
  return currency;
}

export function setAppCurrency(currency: AppCurrency) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem("tontine-currency", currency);
  window.dispatchEvent(new CustomEvent("tontine:currency-change", { detail: currency }));
}
