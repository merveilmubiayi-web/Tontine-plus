"use client";

import { useEffect, useState } from "react";
import { swahiliDictionary } from "../i18n/sw";

export type AppLanguage = "fr" | "ln" | "sw";
export type AppCurrency = "CDF" | "USD";
export const DEFAULT_CDF_PER_USD = 2850;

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
  ["Montant versé (USD)","Mbongo efutami (USD)"], ["Montant (CDF)","Motuya (CDF)"],
  ["Montant (USD)","Motuya (USD)"], ["Référence de transaction","Référence ya transaction"],
  ["Envoyer la déclaration","Kotinda lisakola"], ["Déclaration enregistrée dans cette démonstration.","Lisakola ekomami na démonstration oyo."],
  ["Annuaire des membres","Liste ya bandimi"], ["Nouvelle réclamation","Mbela ya sika"],
  ["Objet de la réclamation","Motó ya mbela"], ["Décrivez votre problème...","Limbolá mokakatano na yo..."],
  ["Envoyer","Kotinda"], ["Mes réclamations","Bambela na ngai"], ["Membre actif","Mondimi oyo azali kosala"],
  ["En retard","Na retard"], ["Confirmée","Endimami"], ["Rejetée","Eboyami"], ["Déclarée","Esakolami"],
  ["En attente de validation","Ezali kozela bondimi"], ["Français","Français"], ["Lingala","Lingala"],
  ["Devise :","Mbongo :"], ["Code invitation","Code ya libyangi"], ["Profil / Démo","Profil / Démo"],
  ["Notifications","Mayebisi"], ["Montant attendu","Mbongo oyo esengeli"], ["Bénéficiaire","Mopesi ya litomba"],
  ["Calendrier des échéances","Manaka ya mikolo ya kofuta"], ["Espace Responsable","Esika ya mokambi"],
  ["Espace Président","Esika ya mokambi"], ["Espace Trésorier","Esika ya mobombi mbongo"],
  ["Rechercher","Koluka"], ["Enregistrer","Kobomba"], ["Annuler","Kolongola"], ["Fermer","Kokanga"],
  ["Statut","Etat"], ["Date","Mokolo"], ["Montant","Mbongo"], ["Actions","Misala"],
  ["Créer un compte","Kosala compte"], ["Connectez-vous","Kota na compte"],
  ["Numéro de téléphone","Numéro ya telefone"], ["Mot de passe","Mot de passe"],
  ["Confirmer le mot de passe","Kondimisa mot de passe"],
  ["Adresse e-mail (facultatif)","Adresse e-mail (soki olingi)"],
  ["Se connecter","Kokota"], ["Créer mon compte","Kosala compte na ngai"],
  ["Vous avez déjà un compte ?","Ozali déjà na compte ?"], ["Vous n'avez pas encore de compte ?","Ozali naino na compte te ?"],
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
  ["Autorisé (selon règles)","Endimami (kolanda mibeko)"], ["Volet Trésorier (Validation)","Mosala ya mobombi mbongo (Bondimi)"],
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
  ["Type","Lolenge"], ["Fréquence","Mbala boni"], ["Mensuelle","Sanza na sanza"],
  ["Hebdomadaire","Pɔsɔ na pɔsɔ"], ["Bimensuelle","Mbala mibale na sanza"],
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
  ["Une cotisation en attente n'est","Lifuti oyo ezali kozela"], ["jamais","ata mokolo moko te"],
  ["affichée comme de l'argent déjà confirmé.","emonisami lokola mbongo oyo endimami."],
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
  ["Paramètres enregistrés localement pour cette session.","Bobongisi ebombami na appareil mpo na session oyo."],
  ["Annonces & réclamations","Mayebisi mpe bambela"], ["Publier une annonce","Kobimisa mayebisi"],
  ["Informez les membres d’un groupe sur les échéances et les décisions","Yebisa bandimi ya etuluku mikolo ya kofuta mpe mikano"],
  ["Groupe","Etuluku"], ["Titre","Motó"], ["Message","Sango"], ["Publier l’annonce","Kobimisa mayebisi"],
  ["Votre message aux membres...","Sango na yo mpo na bandimi..."],
  ["Réclamations des membres","Bambela ya bandimi"],
  ["Suivez les demandes et clôturez celles qui sont traitées","Landela masengi mpe silisa oyo esili kosalema"],
  ["Marquer comme résolue","Kotya elembo ete esili"],
  ["Annonce publiée dans cette démonstration.","Mayebisi ebimisami na démonstration oyo."],
  ["Résolue","Esili"], ["En cours","Ezali kosalema"],
  ["Code :","Code :"], ["Président :","Mokambi :"], ["Trésorier :","Mobombi mbongo :"],
  ["Bénéficiaire :","Mopesi ya litomba :"], ["Ordre des membres et bénéficiaires","Molongo ya bandimi mpe bato oyo bakozwa mbongo"],
  ["Prochaine échéance :","Mokolo ya kofuta ekoya :"],
  ["Les statuts affichés proviennent des données de démonstration.","Ba statut oyo ezali komonana euti na ba données ya démonstration."],
  ["Important : seul le trésorier peut confirmer le paiement après vérification. Aucun transfert d'argent n'est exécuté par cette interface.","Ntina: mobombi mbongo kaka nde akoki kondimisa kofuta nsima ya botali. Interface oyo etindaka mbongo te."],
  ["Annuaire des participants et suivi des demandes envoyées.","Liste ya bandimi mpe bolandi ya masengi oyo etindami."],
  ["Une opération sensible ne peut être validée qu'après accord du président et du trésorier.","Mosala ya ntina endimami kaka nsima ya mokambi mpe mobombi mbongo kondima yango."],
  ["Validée","Endimami"], ["Accord Président :","Bondimi ya mokambi :"],
  ["Accord Trésorier :","Bondimi ya mobombi mbongo :"], ["Oui","Iyo"], ["Non","Te"],
  ["Double validation terminée dans la démo.","Bondimi mibale esili na démonstration."],
  ["Responsable","Mokambi"], ["Clôturer","Kokanga"], ["Clôturé","Ekangami"],
  ["à traiter","ya kosala"], ["Montant versé (USD)","Mbongo efutami (USD)"]
]);

Object.assign(dictionary, {
  "Actif":"Ezali kosala",
  "Suspendu":"Etɛlɛmisi",
  "Modifier":"Kobongisa",
  "Ouvrir le menu":"Kofungola menu",
  "Fermer le menu":"Kokanga menu",
  "Afficher le mot de passe":"Komonisa mot de passe",
  "Masquer le mot de passe":"Kobomba mot de passe",
  "Titre (ex: Réunion mensuelle ou rappel tour #4)":"Motó (ndakisa: Likita ya sanza to kokundwela tour #4)",
  "Message aux membres...":"Sango mpo na bandimi...",
  "Affichage en dollars US (taux de référence initial : 1 USD = 2 850 CDF).":"Kolakisa na dollar US (taux ya démonstration: 1 USD = 2 850 CDF).",
  "Affichage en francs congolais.":"Kolakisa na franc congolais.",
  "Langue mise à jour : Français":"Monɔkɔ ebongwani: Français",
  "TONTINE+ | Épargne collaborative en RDC":"TONTINE+ | Kobomba mbongo elongo na RDC",
  "Gérez vos tontines, cotisations et tours de bénéficiaires avec TONTINE+.":"Boyangeli ba tontine, ba cotisations mpe ba tours ya TONTINE+."
});

Object.assign(dictionary, {
  "Mbote, Bienvenue 👋":"Mbote, Boyei malamu 👋",
  "Langue":"Monoko", "Devise":"Mbongo", "Récupération":"Kozongisa compte",
  "Continuer":"Kokoba", "8 caractères minimum":"Bilembo ata 8",
  "Navigation principale":"Nzela ya liboso", "Navigation responsable":"Nzela ya mokambi",
  "Navigation administration":"Nzela ya boyangeli", "Membre • Kinshasa":"Mondimi • Kinshasa",
  "Cotisation":"Lifuti", "Cycle":"Cycle", "Ordre de passage":"Molongo ya koleka",
  "Prochaine échéance :":"Mokolo ya kofuta ekoya :", "dans":"na", "jours":"mikolo",
  "Membres et réclamations":"Bandimi mpe bambela", "Référence :":"Référence :",
  "Journal d'audit de démonstration":"Buku ya audit ya démonstration",
  "Ex. Rappel de cotisation":"Ndakisa: Kokundwela lifuti",
  "Publier l’annonce":"Kobimisa nsango", "Annonces & réclamations":"Mayebisi mpe bambela",
  "Justificatif du tour #5 en attente":"Preuve ya tour #5 ezali kozela",
  "À vérifier":"Esengeli kotala", "Ouvert":"Efungwami", "Ouverte":"Efungwami",
  "Clôturer":"Kokanga", "Clôturé":"Ekangami", "Résolue":"Esili",
  "Actif":"Azali kosala", "Suspendu":"Etɛlɛmisi",
  "Paramètres généraux":"Bobongisi ya mobimba", "Devise de référence":"Mbongo ya référence",
  "Langue principale":"Monoko ya liboso", "Zone géographique":"Esika ya géographie",
  "Enregistrer les paramètres de démonstration":"Kobomba bobongisi ya démonstration",
  "Paramètres enregistrés localement pour cette session.":"Bobongisi ebombami na appareil mpo na session oyo.",
  "Rappel de cotisation":"Kokundwela lifuti", "Merci de payer avant le 15 décembre.":"Tosɛngi kofuta liboso ya mokolo 15 décembre.",
  "8XX XXX XXX":"+243 8XX XXX XXX", "exemple@email.com":"ndakisa@email.com"
});

Object.assign(dictionary, {
  "Espaces de la plateforme":"Bisika ya plateforme",
  "Cotisations Confirmées (Validées)":"Ba cotisations endimami",
  "Mes Groupes":"Bituluku na ngai",
  "Codes d'invitation, montants, membres et ordre des bénéficiaires":"Ba code ya libyangi, motuya, bandimi mpe molongo ya ba bénéficiaires",
  "Mes réclamations envoyées":"Bambela oyo natindi",
  "Président & Trésorier":"Mokambi mpe mobombi mbongo",
  "Autorisé (selon règles)":"Endimami (kolanda mibeko)",
  "Tontine rotative":"Tontine ya kobalusana",
  "Sous-titre":"Motó moke",
  "1. Déclarée":"1. Esakolami", "2. En attente":"2. Ezali kozela",
  "3. Confirmée":"3. Endimami", "4. Rejetée":"4. Eboyami", "5. En retard":"5. Na retard",
  "Kinshasa, RDC":"Kinshasa, RDC", "Créer":"Kosala",
  "Code :":"Code :", "Profil / Démo":"Profil / Démo",
  "Rejoindre (Code)":"Kokota (Code)", "Membres et réclamations":"Bandimi mpe bambela"
});

Object.assign(dictionary, {
  "Connexion | TONTINE PLUS":"Kokota | TONTINE PLUS",
  "Inscription | TONTINE PLUS":"Komikoma | TONTINE PLUS",
  "Récupération du mot de passe | TONTINE PLUS":"Kozongisa mot de passe | TONTINE PLUS",
  "Gérez vos tontines, cotisations et tours de bénéficiaires avec TONTINE+.":"Boyangeli ba tontine, ba cotisations mpe molongo ya ba bénéficiaires na TONTINE+."
});

Object.assign(dictionary, {
  "Cotisation déclarée avec justificatif (en attente de validation).":"Lifuti esakolami na elembo ya kofuta (ezali kozela bondimi).",
  "Règle de cumul mise à jour.":"Mobeko ya kosangisa mikumba ebongisami.",
  "Interdit (rôles séparés)":"Epekisami (mikumba ekabwani)",
  "Cotisation confirmée et ajoutée aux recettes confirmées.":"Lifuti endimami mpe ebakisami na mbongo endimami.",
  "Déclaration rejetée avec motif.":"Lisakola eboyami na ntina.",
  "Double validation complète : opération sensible exécutée !":"Bondimi mibale esili: mosala ya ntina esalemi!",
  "Visa enregistré. Deuxième validation requise.":"Bondimi ya liboso ekomami. Bondimi ya mibale esengeli.",
  "Réclamation marquée comme résolue.":"Mbela etyami elembo ete esili.",
  "Annonce publiée aux membres.":"Nsango etindami epai ya bandimi.",
  "Signalement clôturé par l'administrateur général.":"Signalement ekangami na mokambi monene.",
  "Profil de démonstration mis à jour.":"Profil ya démonstration ebongisami.",
  "Réclamation enregistrée.":"Mbela ekomami.",
  "Vous avez rejoint le groupe avec le code":"Okoti na etuluku na code",
  "Connecté en tant que":"Okoti lokola"
});

Object.assign(dictionary, {
  "Supervision & Statistiques": "Bolandi mpe mituya",
  "Supervision": "Bolandi",
  "Annonces": "Mayebisi",
  "Opérations": "Misala",
  "Journal d’audit": "Buku ya audit",
  "Administration générale": "Boyangeli monene",
  "Gestion des utilisateurs": "Boyangeli basaleli",
  "Tous les groupes": "Bituluku nyonso",
  "Paramètres généraux": "Bobongisi ya mobimba",
  "Publier une annonce": "Kobimisa nsango",
  "Réclamations des membres": "Bambela ya bandimi"
});

Object.assign(dictionary, {
  "Réclamations ouvertes": "Bambela oyo efungwami",
  "Statut plateforme": "Lolenge ya plateforme",
  "Déclaration de cotisation reçue": "Lisakola ya lifuti eyambami",
  "Annonce publiée dans Tontine Likelemba Famille": "Nsango ebimisami na Tontine Likelemba Famille",
  "Cotisation confirmée par le trésorier": "Lifuti endimami na mobombi mbongo",
  "Membres en retard": "Bandimi oyo batindi nsima",
  "Membres à relancer": "Bandimi ya kokundwela",
  "Groupes actifs": "Bituluku oyo ezali kosala",
  "Type": "Lolenge",
  "Membres": "Bandimi",
  "Responsable": "Mokambi",
  "Ex. MPESA-2026-00125": "Ndakisa MPESA-2026-00125",
  "Aujourd'hui": "Lelo",
  "Opérations": "Misala",
  "Annonces": "Mayebisi"
});

Object.assign(dictionary, {
  "Compte connecté": "Compte ekangami",
  "Compte membre": "Compte ya mondimi",
  "Déclarer une cotisation": "Kosakola lifuti",
  "Historique réel de mes cotisations": "Lisolo ya solo ya lifuti na ngai",
  "Aucune déclaration enregistrée.": "Lisakola moko ekomami naino te.",
  "Échéances et rotation des bénéficiaires": "Mikolo ya kofuta mpe molongo ya bato bakozwa mbongo",
  "Ordre, tour actif, cotisations confirmées et décaissements enregistrés en base de données.": "Molongo, tour oyo ezali kosala, lifuti endimami mpe mbongo oyo ebimisi ekomami na base ya ba données.",
  "Aucune tontine rotative active.": "Tontine ya kobalusana oyo ezali kosala ezali te.",
  "Aucune rotation active.": "Rotation oyo ezali kosala ezali te.",
  "Démarrer le cycle réel": "Kobanda cycle ya solo",
  "Démarrer cycle suivant": "Kobanda cycle oyo elandi",
  "Rotation non démarrée": "Rotation ebandi naino te",
  "Avancement du cycle": "Nzela ya cycle",
  "tours payés": "ba tours oyo efutami",
  "Cotisations confirmées pour ce tour": "Ba lifuti endimami mpo na tour oyo",
  "Collecté confirmé": "Mbongo oyo endimami",
  "Référence du décaissement externe": "Référence ya mbongo oyo epesami na libanda",
  "Enregistrer le versement à": "Kobomba kofuta epai ya",
  "Ordre officiel des bénéficiaires": "Molongo ya solo ya bato bakozwa mbongo",
  "Le paiement est effectué hors application.": "Kofuta esalemaka libanda ya application.",
  "Membres de mes tontines": "Bandimi ya ba tontine na ngai",
  "Annuaire issu des adhésions actives enregistrées.": "Liste oyo euti na bandimi oyo bakomi mpe bazali kosala.",
  "Aucun membre à afficher.": "Mondimi moko te ya kolakisa.",
  "Gestion réelle des tontines": "Boyangeli ya solo ya ba tontine",
  "Données lues et modifiées dans Supabase, selon votre rôle dans chaque groupe.": "Ba données etangami mpe ebongolami na Supabase kolanda mokumba na yo na etuluku moko na moko.",
  "Caisse & opérations": "Sanduku ya mbongo mpe misala",
  "Journal comptable réel": "Buku ya solo ya comptabilité",
  "Aucune écriture comptable enregistrée pour le moment.": "Ecriture moko ya comptabilité ekomami naino te.",
  "Notifications réelles": "Mayebisi ya solo",
  "Aucune notification enregistrée.": "Mayebisi moko ekomami naino te.",
  "Taux USD / CDF par tontine": "Taux USD / CDF na tontine moko na moko",
  "Le président peut modifier le taux convenu pour son groupe.": "Mokambi akoki kobongola taux oyo bayokanaki mpo na etuluku na ye.",
  "Seul le président peut modifier le taux de cette tontine.": "Mokambi kaka nde akoki kobongola taux ya tontine oyo.",
  "Cotisation confirmée. L’écriture comptable est créée automatiquement.": "Lifuti endimami. Ecriture ya comptabilité esalemi yango moko.",
  "Déclaration rejetée avec motif.": "Lisakola eboyami elongo na ntina.",
  "Les annonces de groupe seront affichées ici lorsqu’elles seront connectées à une table réelle.": "Ba nsango ya etuluku ekomonana awa soki ekangami na table ya solo."
});
 
Object.assign(dictionary, {
  "Déposer une réclamation": "Kotinda mbela",
  "Votre message sera visible par les responsables de la tontine concernée.": "Nsango na yo ekomonana epai ya bakambi ya tontine yango.",
  "Objet": "Motó ya likambo",
  "Description": "Ndimbola",
  "Réponse du bureau :": "Eyano ya biro :",
  "Prendre en charge": "Kozwa na maboko",
  "Réponse au membre": "Eyano epai ya mondimi",
  "Résoudre": "Kosilisa",
  "Clôturer sans suite": "Kokanga kozanga kosilisa",
  "Ouverte": "Efongwami",
  "En traitement": "Ezali kosalema",
  "Résolue": "Esilisami",
  "Clôturée": "Ekangami",
  "Aucune réclamation à traiter.": "Mbela moko te ya kosalela.",
  "Réponse envoyée au membre et réclamation clôturée.": "Eyano etindami epai ya mondimi mpe mbela ekangami."
});

const reverseDictionary = Object.fromEntries(Object.entries(dictionary).map(([fr, translated]) => [translated, fr]));
const reverseSwahiliDictionary = Object.fromEntries(Object.entries(swahiliDictionary).map(([fr, translated]) => [translated, fr]));
const getLanguage = (): AppLanguage => {
  const saved = typeof window !== "undefined" ? window.localStorage.getItem("tontine-language") : null;
  return saved === "ln" || saved === "sw" ? saved : "fr";
};
const getCurrency = (): AppCurrency => typeof window !== "undefined" && window.localStorage.getItem("tontine-currency") === "USD" ? "USD" : "CDF";

function replaceWithDictionary(value: string, map: Record<string, string>) {
  if (!value.trim()) return value;
  const clean = value.trim();
  if (map[clean]) return value.replace(clean, map[clean]);
  let output = value;
  const entries = Object.entries(map).filter(([source, target]) => source !== target).sort(([a], [b]) => b.length - a.length);
  const isWordCharacter = (character: string) => /[A-Za-zÀ-ÿ0-9]/.test(character);
  for (const [source, target] of entries) {
    let cursor = 0;
    while (cursor < output.length) {
      const index = output.indexOf(source, cursor);
      if (index < 0) break;
      const before = index > 0 ? output[index - 1] : "";
      const afterIndex = index + source.length;
      const after = afterIndex < output.length ? output[afterIndex] : "";
      if ((!before || !isWordCharacter(before)) && (!after || !isWordCharacter(after))) {
        output = output.slice(0, index) + target + output.slice(afterIndex);
        cursor = index + target.length;
      } else cursor = afterIndex;
    }
  }
  return output;
}

function replaceWithDictionary(value: string, map: Record<string, string>) {
  if (!value.trim()) return value;
  const clean = value.trim();
  if (map[clean]) return value.replace(clean, map[clean]);
  let output = value;
  const entries = Object.entries(map).filter(([source, target]) => source !== target).sort(([a], [b]) => b.length - a.length);
  const isWordCharacter = (character: string) => /[A-Za-zÀ-ÿ0-9]/.test(character);
  for (const [source, target] of entries) {
    let cursor = 0;
    while (cursor < output.length) {
      const index = output.indexOf(source, cursor);
      if (index < 0) break;
      const before = index > 0 ? output[index - 1] : "";
      const afterIndex = index + source.length;
      const after = afterIndex < output.length ? output[afterIndex] : "";
      if ((!before || !isWordCharacter(before)) && (!after || !isWordCharacter(after))) {
        output = output.slice(0, index) + target + output.slice(afterIndex);
        cursor = index + target.length;
      } else cursor = afterIndex;
    }
  }
  return output;
}

export function translateText(value: string, language: AppLanguage, sourceLanguage: AppLanguage = "fr") {
  if (!value.trim()) return value;
  const sourceMap = sourceLanguage === "ln" ? reverseDictionary : sourceLanguage === "sw" ? reverseSwahiliDictionary : null;
  const frenchValue = sourceMap ? replaceWithDictionary(value, sourceMap) : value;
  const targetMap = language === "ln" ? dictionary : language === "sw" ? swahiliDictionary : null;
  return targetMap ? replaceWithDictionary(frenchValue, targetMap) : frenchValue;
}

function translateAttributes(root: ParentNode, language: AppLanguage, sourceLanguage: AppLanguage = "fr") {
  root.querySelectorAll<HTMLElement>("input[placeholder],textarea[placeholder],button[aria-label],*[title]").forEach((element) => {
    for (const attr of ["placeholder", "aria-label", "title"]) {
      const value = element.getAttribute(attr);
      if (value) {
        const sourceText = sourceLanguage === "fr" ? value : translateText(value, "fr", sourceLanguage);
        const translated = translateText(sourceText, language);
        if (translated !== value) element.setAttribute(attr, translated);
      }
    }
  });
}

export function applyLanguageToDocument(language: AppLanguage) {
  if (typeof document === "undefined") return;
  const previousLanguage = (["ln", "sw"].includes(document.documentElement.lang) ? document.documentElement.lang : "fr") as AppLanguage;
  document.documentElement.lang = language;
  const frenchTitle = previousLanguage === "fr" ? document.title : translateText(document.title, "fr");
  document.title = translateText(frenchTitle, language);
  const description = document.querySelector<HTMLMetaElement>('meta[name="description"]');
  if (description?.content) {
    const frenchDescription = previousLanguage === "fr" ? description.content : translateText(description.content, "fr");
    description.content = translateText(frenchDescription, language);
  }
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  let node: Node | null;
  while ((node = walker.nextNode())) {
    if (node.parentElement?.closest("script,style,svg,[data-no-translate]")) continue;
    const current = node.nodeValue ?? "";
    const frenchText = previousLanguage === "fr" ? current : translateText(current, "fr", previousLanguage);
    const next = translateText(frenchText, language);
    if (next !== current) node.nodeValue = next;
  }
  translateAttributes(document, language, previousLanguage);
  window.localStorage.setItem("tontine-language", language);
  window.dispatchEvent(new CustomEvent("tontine:language-change", { detail: language }));
}

let observer: MutationObserver | undefined;
export function observeLanguageChanges() {
  if (typeof document === "undefined" || observer) return;
  observer = new MutationObserver((records) => {
    const language = getLanguage();
    for (const record of records) {
      if (record.type === "attributes" && record.target instanceof HTMLElement) {
        const attr = record.attributeName;
        const value = attr ? record.target.getAttribute(attr) : null;
        if (attr && value) {
          const translated = translateText(value, language);
          if (translated !== value) record.target.setAttribute(attr, translated);
        }
      }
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
          translateAttributes(added, language);
        }
      });
    }
  });
  observer.observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ["placeholder", "aria-label", "title"] });
}

export function formatCdf(amountCdf: number, currency: AppCurrency = getCurrency()) {
  const amount = currency === "USD" ? amountCdf / DEFAULT_CDF_PER_USD : amountCdf;
  const formatted = amount.toLocaleString("fr-FR", { minimumFractionDigits: currency === "USD" ? 2 : 0, maximumFractionDigits: currency === "USD" ? 2 : 0 });
  return currency === "USD" ? `$${formatted} USD` : `${formatted} CDF`;
}

export function useAppLanguage() {
  const [language, setLanguage] = useState<AppLanguage>("fr");
  useEffect(() => {
    setLanguage(getLanguage());
    const update = (event: Event) => {
      const detail = (event as CustomEvent<AppLanguage>).detail;
      setLanguage(detail === "ln" || detail === "sw" ? detail : "fr");
    };
    window.addEventListener("tontine:language-change", update);
    return () => window.removeEventListener("tontine:language-change", update);
  }, []);
  return language;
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
