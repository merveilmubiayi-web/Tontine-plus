"use client";

import { useEffect, useState } from "react";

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
  "Affichage en dollars US (taux démo : 1 USD = 2 800 CDF).":"Kolakisa na dollar US (taux ya démonstration: 1 USD = 2 800 CDF).",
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

const swahiliDictionary: Record<string, string> = {
  "Tableau de bord": "Dashibodi",
  "Mes tontines": "Vikundi vyangu vya tontine",
  "Déclarer une cotisation": "Tangaza mchango",
  "Déclarer & Reçus": "Tangaza na risiti",
  "Échéances & Tours": "Tarehe za malipo na zamu",
  "Membres & Réclamations": "Wanachama na malalamiko",
  "Accueil": "Nyumbani",
  "Tontines": "Tontine",
  "Cotiser": "Changia",
  "Tours": "Zamu",
  "Membres": "Wanachama",
  "Gestion de Groupe": "Usimamizi wa kikundi",
  "Supervision Globale": "Uangalizi wa jumla",
  "Vue Président": "Mwonekano wa mwenyekiti",
  "Volet Trésorier": "Sehemu ya mweka hazina",
  "Trésorerie": "Hazina",
  "Opérations sensibles": "Shughuli nyeti",
  "Gérer les groupes": "Simamia vikundi",
  "Gestion des groupes": "Usimamizi wa vikundi",
  "Groupes actifs": "Vikundi vinavyofanya kazi",
  "Membres à relancer": "Wanachama wa kukumbushwa",
  "Contrôle des cotisations": "Ukaguzi wa michango",
  "Confirmer": "Thibitisha",
  "Rejeter": "Kataa",
  "Double validation obligatoire": "Uthibitishaji wa mara mbili unahitajika",
  "Administration générale": "Usimamizi mkuu",
  "Supervision de TONTINE PLUS": "Uangalizi wa TONTINE PLUS",
  "Vue globale": "Muhtasari wa jumla",
  "Utilisateurs": "Watumiaji",
  "Groupes": "Vikundi",
  "Réclamations": "Malalamiko",
  "Journal d'audit": "Rekodi ya ukaguzi",
  "Paramètres": "Mipangilio",
  "Tous": "Zote",
  "Créer une tontine": "Unda tontine",
  "Rejoindre une tontine": "Jiunge na tontine",
  "Détails et tours": "Maelezo na zamu",
  "Montant versé (CDF)": "Kiasi kilicholipwa (CDF)",
  "Montant versé (USD)": "Kiasi kilicholipwa (USD)",
  "Montant (CDF)": "Kiasi (CDF)",
  "Montant (USD)": "Kiasi (USD)",
  "Référence de transaction": "Nambari ya muamala",
  "Envoyer la déclaration": "Tuma taarifa ya malipo",
  "Déclaration enregistrée dans cette démonstration.": "Taarifa ya malipo imehifadhiwa kwenye mfano huu.",
  "Annuaire des membres": "Orodha ya wanachama",
  "Nouvelle réclamation": "Malalamiko mapya",
  "Objet de la réclamation": "Mada ya malalamiko",
  "Décrivez votre problème...": "Eleza tatizo lako...",
  "Envoyer": "Tuma",
  "Mes réclamations": "Malalamiko yangu",
  "Membre actif": "Mwanachama hai",
  "En retard": "Umechelewa",
  "Confirmée": "Imethibitishwa",
  "Rejetée": "Imekataliwa",
  "Déclarée": "Imetangazwa",
  "En attente de validation": "Inasubiri uthibitisho",
  "Français": "Kifaransa",
  "Lingala": "Lingala",
  "Swahili": "Kiswahili",
  "Devise :": "Sarafu:",
  "Code invitation": "Msimbo wa mwaliko",
  "Profil / Démo": "Wasifu / Mfano",
  "Notifications": "Arifa",
  "Montant attendu": "Kiasi kinachotarajiwa",
  "Bénéficiaire": "Mnufaika",
  "Calendrier des échéances": "Kalenda ya tarehe za malipo",
  "Espace Responsable": "Eneo la msimamizi",
  "Espace Président": "Eneo la mwenyekiti",
  "Espace Trésorier": "Eneo la mweka hazina",
  "Rechercher": "Tafuta",
  "Enregistrer": "Hifadhi",
  "Annuler": "Ghairi",
  "Fermer": "Funga",
  "Statut": "Hali",
  "Date": "Tarehe",
  "Montant": "Kiasi",
  "Actions": "Vitendo",
  "Créer un compte": "Fungua akaunti",
  "Connectez-vous": "Ingia",
  "Numéro de téléphone": "Nambari ya simu",
  "Mot de passe": "Nenosiri",
  "Confirmer le mot de passe": "Thibitisha nenosiri",
  "Adresse e-mail (facultatif)": "Barua pepe (si lazima)",
  "Se connecter": "Ingia",
  "Créer mon compte": "Fungua akaunti yangu",
  "Vous avez déjà un compte ?": "Tayari una akaunti?",
  "Vous n'avez pas encore de compte ?": "Bado huna akaunti?",
  "Mot de passe oublié ?": "Umesahau nenosiri?",
  "Retour à l'application": "Rudi kwenye programu",
  "Bon retour": "Karibu tena",
  "Rejoignez TONTINE PLUS": "Jiunge na TONTINE PLUS",
  "Transparence des cotisations": "Uwazi wa michango",
  "Likelemba & cotisations en RDC": "Likelemba na michango nchini DRC",
  "Suivez les déclarations, les validations et l'ordre des bénéficiaires dans un espace clair.": "Fuatilia taarifa za malipo, uthibitishaji na mpangilio wa wanufaika katika sehemu moja iliyo wazi.",
  "Votre numéro de téléphone sera votre identifiant principal.": "Nambari yako ya simu itakuwa kitambulisho chako kikuu.",
  "Retrouvez vos groupes, cotisations et échéances.": "Pata vikundi vyako, michango na tarehe za malipo.",
  "Indiquez votre numéro pour démarrer la récupération du compte.": "Weka nambari yako ili kuanza kurejesha akaunti.",
  "Les deux mots de passe ne correspondent pas.": "Nenosiri hizi mbili hazilingani.",
  "Le mot de passe doit contenir au moins 8 caractères.": "Nenosiri lazima liwe na angalau herufi 8.",
  "Connexion de démonstration : l'authentification sera activée lors de l'intégration du serveur.": "Huu ni mfano wa kuingia: uthibitishaji utawezeshwa seva itakapounganishwa.",
  "Inscription de démonstration : aucun compte réel n'a été créé.": "Huu ni mfano wa usajili: hakuna akaunti halisi iliyoundwa.",
  "Groupe concerné": "Kikundi husika",
  "Canal de paiement": "Njia ya malipo",
  "Déclarer (Passe en attente de validation)": "Tangaza (itasubiri uthibitisho)",
  "État de mes cotisations & Reçus": "Hali ya michango yangu na risiti",
  "Cliquez sur un reçu pour l'imprimer": "Bofya risiti ili kuichapisha",
  "Calendrier des échéances & Bénéficiaires": "Kalenda ya malipo na wanufaika",
  "Suivez les dates limites et l'ordre de passage par groupe": "Fuatilia tarehe za mwisho na mpangilio wa zamu kwa kila kikundi",
  "Participants des groupes et suivi de vos réclamations": "Washiriki wa vikundi na ufuatiliaji wa malalamiko yako",
  "Gestion du groupe": "Usimamizi wa kikundi",
  "Rôles distincts, cumul encadré par les règles du groupe et double validation pour opérations sensibles.": "Majukumu yametenganishwa; kuunganisha majukumu kunafuata kanuni za kikundi na shughuli nyeti zinahitaji uthibitishaji mara mbili.",
  "Autorisé (selon règles)": "Inaruhusiwa (kulingana na kanuni)",
  "Publier une annonce": "Chapisha tangazo",
  "Suivi des retards & Réclamations du groupe": "Ufuatiliaji wa waliochelewa na malalamiko ya kikundi",
  "Recettes Déclarées (Non confirmées)": "Malipo yaliyotangazwa (hayajathibitishwa)",
  "Recettes Confirmées (Encaissées)": "Malipo yaliyothibitishwa (yaliyopokelewa)",
  "Déclarations à vérifier (Justificatifs)": "Taarifa za kukagua (uthibitisho)",
  "Opérations sensibles (Validation supplémentaire requise)": "Shughuli nyeti (uthibitisho wa ziada unahitajika)",
  "Double contrôle": "Ukaguzi wa mara mbili",
  "Supervision Plateforme": "Uangalizi wa mfumo",
  "Administrateur Général": "Msimamizi mkuu",
  "Statut : Opérationnel": "Hali: Inafanya kazi",
  "Utilisateurs actifs": "Watumiaji hai",
  "Groupes enregistrés": "Vikundi vilivyosajiliwa",
  "Abonnements simulés": "Usajili wa mfano",
  "Signalements ouverts": "Taarifa zilizo wazi",
  "Tous les groupes & Responsables": "Vikundi vyote na wasimamizi",
  "Signalements & Réclamations globales": "Taarifa na malalamiko ya jumla",
  "Langues & Catégories de tontines": "Lugha na aina za tontine",
  "Français (Actif)": "Kifaransa (kinafanya kazi)",
  "Lingala (Actif)": "Lingala (inafanya kazi)",
  "Journal d'activité plateforme": "Rekodi ya shughuli za mfumo",
  "Créer le groupe": "Unda kikundi",
  "Rejoindre avec un code d'invitation": "Jiunge kwa kutumia msimbo wa mwaliko",
  "Rejoindre le groupe": "Jiunge na kikundi",
  "Enregistrer le profil": "Hifadhi wasifu",
  "Envoyer une réclamation": "Tuma malalamiko",
  "Notifications simulées": "Arifa za mfano",
  "Imprimer / Enregistrer PDF": "Chapisha / Hifadhi PDF",
  "Cotisations confirmées (validées)": "Michango iliyothibitishwa",
  "Argent vérifié par le trésorier": "Fedha zilizokaguliwa na mweka hazina",
  "Déclarées / En attente de validation": "Yametangazwa / Yanasubiri uthibitisho",
  "Non comptabilisé comme confirmé": "Haijahesabiwa kama iliyothibitishwa",
  "Comprendre les 5 statuts d'une cotisation": "Elewa hali 5 za mchango",
  "Règle de transparence": "Kanuni ya uwazi",
  "Validée et encaissée.": "Imethibitishwa na kupokelewa.",
  "Refusée avec motif.": "Imekataliwa kwa sababu.",
  "Échéance dépassée.": "Tarehe ya mwisho imepita.",
  "Voir tout": "Tazama yote",
  "Annonces des groupes": "Matangazo ya vikundi",
  "Mes tontines et groupes": "Tontine na vikundi vyangu",
  "Consultez les cotisations, les membres et l'ordre des bénéficiaires.": "Angalia michango, wanachama na mpangilio wa wanufaika.",
  "Créer": "Unda",
  "Filtrer les groupes": "Chuja vikundi",
  "Organisations": "Mashirika",
  "Cagnottes": "Mifuko ya pamoja",
  "Échéance": "Tarehe ya mwisho",
  "Aucun groupe ne correspond à ce filtre.": "Hakuna kikundi kinacholingana na kichujio hiki.",
  "Justificatif (facultatif)": "Uthibitisho (si lazima)",
  "Choisir une image ou un PDF": "Chagua picha au PDF",
  "Le fichier reste local dans cette démo.": "Faili inabaki kwenye kifaa hiki katika mfano huu.",
  "Historique de mes cotisations": "Historia ya michango yangu",
  "À régulariser": "Inahitaji kurekebishwa",
  "Échéances et ordre des bénéficiaires": "Tarehe za malipo na mpangilio wa wanufaika",
  "Prochaine échéance": "Tarehe inayofuata ya malipo",
  "Bénéficiaire prévu": "Mnufaika anayetarajiwa",
  "Outils du président et du trésorier. Toutes les actions sont simulées.": "Zana za mwenyekiti na mweka hazina. Vitendo vyote ni vya mfano.",
  "Groupes suivis": "Vikundi vinavyofuatiliwa",
  "Cotisations à vérifier": "Michango ya kukagua",
  "Vérifiez le montant et la référence avant de confirmer.": "Kagua kiasi na nambari ya muamala kabla ya kuthibitisha.",
  "Pilotage global, suivi des comptes et contrôle des activités de démonstration.": "Usimamizi wa jumla, ufuatiliaji wa akaunti na ukaguzi wa shughuli za mfano.",
  "Statut plateforme": "Hali ya mfumo",
  "Activité récente": "Shughuli za hivi karibuni",
  "Gestion des utilisateurs": "Usimamizi wa watumiaji",
  "Tous les groupes": "Vikundi vyote",
  "Réclamations et signalements": "Malalamiko na taarifa",
  "Journal d'audit de démonstration": "Rekodi ya ukaguzi ya mfano",
  "Paramètres généraux": "Mipangilio ya jumla",
  "Nom de la plateforme": "Jina la mfumo",
  "Devise de référence": "Sarafu ya msingi",
  "Langue principale": "Lugha kuu",
  "Zone géographique": "Eneo la kijiografia",
  "Enregistrer les paramètres de démonstration": "Hifadhi mipangilio ya mfano",
  "Paramètres enregistrés localement pour cette session.": "Mipangilio imehifadhiwa kwenye kifaa hiki kwa kipindi hiki.",
  "Annonces & réclamations": "Matangazo na malalamiko",
  "Informez les membres d’un groupe sur les échéances et les décisions": "Wajulishe wanachama wa kikundi kuhusu tarehe za malipo na maamuzi",
  "Groupe": "Kikundi",
  "Titre": "Kichwa",
  "Message": "Ujumbe",
  "Publier l’annonce": "Chapisha tangazo",
  "Votre message aux membres...": "Ujumbe wako kwa wanachama...",
  "Réclamations des membres": "Malalamiko ya wanachama",
  "Suivez les demandes et clôturez celles qui sont traitées": "Fuatilia maombi na funga yale yaliyoshughulikiwa",
  "Marquer comme résolue": "Weka alama kuwa limetatuliwa",
  "Résolue": "Limetatuliwa",
  "En cours": "Inaendelea",
  "Président :": "Mwenyekiti:",
  "Trésorier :": "Mweka hazina:",
  "Ordre des membres et bénéficiaires": "Mpangilio wa wanachama na wanufaika",
  "Important : seul le trésorier peut confirmer le paiement après vérification. Aucun transfert d'argent n'est exécuté par cette interface.": "Muhimu: mweka hazina pekee ndiye anayeweza kuthibitisha malipo baada ya ukaguzi. Kiolesura hiki hakitumii pesa.",
  "Une opération sensible ne peut être validée qu'après accord du président et du trésorier.": "Shughuli nyeti inaweza kuthibitishwa tu baada ya mwenyekiti na mweka hazina kukubali.",
  "Oui": "Ndiyo",
  "Non": "Hapana",
  "Responsable": "Msimamizi",
  "Clôturer": "Funga",
  "Clôturé": "Imefungwa",
  "Supervision & Statistiques": "Uangalizi na takwimu",
  "Supervision": "Uangalizi",
  "Annonces": "Matangazo",
  "Opérations": "Shughuli",
  "Journal d’audit": "Rekodi ya ukaguzi",
  "Réclamations ouvertes": "Malalamiko yaliyo wazi",
  "Déclaration de cotisation reçue": "Taarifa ya mchango imepokelewa",
  "Membres en retard": "Wanachama waliochelewa",
  "Ex. MPESA-2026-00125": "Mfano MPESA-2026-00125",
  "Aujourd'hui": "Leo",
  "Langue": "Lugha",
  "Devise": "Sarafu",
  "Récupération": "Urejeshaji wa akaunti",
  "Continuer": "Endelea",
  "8 caractères minimum": "Angalau herufi 8",
  "Navigation principale": "Urambazaji mkuu",
  "Navigation responsable": "Urambazaji wa msimamizi",
  "Navigation administration": "Urambazaji wa usimamizi",
  "Cotisation": "Mchango",
  "Cycle": "Mzunguko",
  "Ordre de passage": "Mpangilio wa zamu",
  "Référence :": "Nambari:",
  "À vérifier": "Inahitaji ukaguzi",
  "Ouvert": "Wazi",
  "Ouverte": "Wazi",
  "Actif": "Hai",
  "Suspendu": "Imesimamishwa",
  "Modifier": "Hariri",
  "Ouvrir le menu": "Fungua menyu",
  "Fermer le menu": "Funga menyu",
  "Afficher le mot de passe": "Onyesha nenosiri",
  "Masquer le mot de passe": "Ficha nenosiri",
  "TONTINE+ | Épargne collaborative en RDC": "TONTINE+ | Akiba ya pamoja nchini DRC",
  "Gérez vos tontines, cotisations et tours de bénéficiaires avec TONTINE+.": "Simamia tontine, michango na zamu za wanufaika kwa TONTINE+."
};

Object.assign(swahiliDictionary, {
  "1. Déclarée": "1. Imetangazwa",
  "3. Confirmée": "3. Imethibitishwa",
  "8XX XXX XXX": "+243 8XX XXX XXX",
  "Accord Président :": "Idhini ya mwenyekiti:",
  "Accord Trésorier :": "Idhini ya mweka hazina:",
  "Activation et suspension simulées, sans compte réel.": "Uwezeshaji na kusimamisha ni mifano tu; hakuna akaunti halisi.",
  "Affichage en dollars US (taux démo : 1 USD = 2 800 CDF).": "Onyesha kwa dola za Marekani (kiwango cha mfano: 1 USD = 2,800 CDF).",
  "Affichage en francs congolais.": "Onyesha kwa faranga za Kongo.",
  "Ajoutez un justificatif fictif (référence Mobile Money / capture). La validation finale revient au trésorier.": "Ongeza uthibitisho wa mfano (nambari ya Mobile Money / picha). Mweka hazina ndiye atakayethibitisha mwisho.",
  "Annonce publiée aux membres.": "Tangazo limetumwa kwa wanachama.",
  "Annonce publiée dans Tontine Likelemba Famille": "Tangazo limechapishwa katika Tontine Likelemba Famille",
  "Annonce publiée dans cette démonstration.": "Tangazo limechapishwa katika mfano huu.",
  "Annuaire des participants et suivi des demandes envoyées.": "Orodha ya washiriki na ufuatiliaji wa maombi yaliyotumwa.",
  "Bimensuelle": "Mara mbili kwa mwezi",
  "Bénéficiaire :": "Mnufaika:",
  "Cagnotte événement": "Mfuko wa tukio",
  "Calendrier de démonstration des prochains versements et des tours.": "Kalenda ya mfano ya malipo yajayo na zamu.",
  "Changement d'ordre des bénéficiaires, modification du montant de cotisation ou décaissement du tour.": "Kubadilisha mpangilio wa wanufaika, kiasi cha mchango au kutoa fedha za zamu.",
  "Code :": "Msimbo:",
  "Codes d'invitation, montants, membres et ordre des bénéficiaires": "Misimbo ya mwaliko, kiasi, wanachama na mpangilio wa wanufaika",
  "Codes disponibles en démo :": "Misimbo inayopatikana kwenye mfano:",
  "Connecté en tant que": "Umeingia kama",
  "Connexion rapide (profil fictif)": "Kuingia kwa haraka (wasifu wa mfano)",
  "Connexion | TONTINE PLUS": "Kuingia | TONTINE PLUS",
  "Cotisation confirmée et ajoutée aux recettes confirmées.": "Mchango umethibitishwa na kuongezwa kwenye mapato yaliyothibitishwa.",
  "Cotisation confirmée par le trésorier": "Mchango umethibitishwa na mweka hazina",
  "Cotisation déclarée avec justificatif (en attente de validation).": "Mchango umetangazwa pamoja na uthibitisho (unasubiri kuthibitishwa).",
  "Cotisation organisation": "Mchango wa shirika",
  "Cotisations Confirmées (Validées)": "Michango iliyothibitishwa",
  "Créer une tontine / cotisation": "Unda tontine / mchango",
  "Cumul Président + Trésorier :": "Kuunganisha majukumu ya mwenyekiti na mweka hazina:",
  "Double validation complète : opération sensible exécutée !": "Uthibitishaji wa mara mbili umekamilika: shughuli nyeti imefanyika!",
  "Double validation terminée dans la démo.": "Uthibitishaji wa mara mbili umekamilika kwenye mfano.",
  "Déclaration rejetée avec motif.": "Taarifa ya malipo imekataliwa kwa sababu.",
  "Déclarer cotisation": "Tangaza mchango",
  "Déclarez un paiement et suivez son statut. Une déclaration n'est pas encore une cotisation confirmée.": "Tangaza malipo na ufuatilie hali yake. Taarifa ya malipo bado si mchango uliothibitishwa.",
  "Espace 1 : Membre": "Eneo la 1: Mwanachama",
  "Espace 1 — Membre": "Eneo la 1 — Mwanachama",
  "Espace 2 : Président & Trésorier": "Eneo la 2: Mwenyekiti na mweka hazina",
  "Espace 2 — Président & Trésorier": "Eneo la 2 — Mwenyekiti na mweka hazina",
  "Espace 3 : Admin Général": "Eneo la 3: Msimamizi mkuu",
  "Espace 3 — Admin Général": "Eneo la 3 — Msimamizi mkuu",
  "Espaces de la plateforme": "Maeneo ya mfumo",
  "Ex. Rappel de cotisation": "Mfano: Kikumbusho cha mchango",
  "Fréquence": "Marudio",
  "Hebdomadaire": "Kila wiki",
  "Inscription | TONTINE PLUS": "Usajili | TONTINE PLUS",
  "Interdit (rôles séparés)": "Hairuhusiwi (majukumu tofauti)",
  "Justificatif du tour #5 en attente": "Uthibitisho wa zamu ya 5 unasubiri",
  "Justificatif fictif (Référence / Fichier)": "Uthibitisho wa mfano (nambari / faili)",
  "Kinshasa, RDC": "Kinshasa, DRC",
  "Langue mise à jour : Français": "Lugha imebadilishwa: Kifaransa",
  "Les statuts affichés proviennent des données de démonstration.": "Hali zinazoonyeshwa zinatokana na data za mfano.",
  "Likelemba & Cotisations RDC": "Likelemba na michango DRC",
  "Mbote, Bienvenue 👋": "Habari, karibu 👋",
  "Membre • Kinshasa": "Mwanachama • Kinshasa",
  "Membre • Kinshasa, RDC": "Mwanachama • Kinshasa, DRC",
  "Membres et réclamations": "Wanachama na malalamiko",
  "Mensuelle": "Kila mwezi",
  "Mes Groupes": "Vikundi vyangu",
  "Mes Tontines & Cotisations": "Tontine na michango yangu",
  "Mes réclamations envoyées": "Malalamiko yangu yaliyotumwa",
  "Message aux membres...": "Ujumbe kwa wanachama...",
  "Modifier / Créer un compte démo": "Hariri / Unda akaunti ya mfano",
  "Navigation Membre": "Urambazaji wa mwanachama",
  "Nom du groupe": "Jina la kikundi",
  "Prochain tour (Tontine Likelemba Famille)": "Zamu inayofuata (Tontine Likelemba Famille)",
  "Prochaine échéance :": "Tarehe inayofuata ya malipo:",
  "Profil & Compte Démo": "Wasifu na akaunti ya mfano",
  "Profil de démonstration mis à jour.": "Wasifu wa mfano umesasishwa.",
  "Président & Trésorier": "Mwenyekiti na mweka hazina",
  "Publier l'annonce": "Chapisha tangazo",
  "Publier une annonce au groupe": "Chapisha tangazo kwa kikundi",
  "Rappel de cotisation": "Kikumbusho cha mchango",
  "Rejoindre (Code)": "Jiunge (Msimbo)",
  "Reçu de démonstration": "Risiti ya mfano",
  "Règle de cumul mise à jour.": "Kanuni ya kuunganisha majukumu imesasishwa.",
  "Règles, Tours & Opérations sensibles": "Kanuni, zamu na shughuli nyeti",
  "Réclamation": "Malalamiko",
  "Réclamation enregistrée.": "Malalamiko yamehifadhiwa.",
  "Réclamation marquée comme résolue.": "Malalamiko yamewekewa alama kuwa yametatuliwa.",
  "Récupération du mot de passe | TONTINE PLUS": "Kurejesha nenosiri | TONTINE PLUS",
  "Signalement clôturé par l'administrateur général.": "Taarifa imefungwa na msimamizi mkuu.",
  "Soumise avec justificatif.": "Imewasilishwa pamoja na uthibitisho.",
  "Sous-titre": "Kichwa kidogo",
  "Supervise l'ensemble de la plateforme Tontine+ (distinct de la gestion d'un groupe par un président).": "Anasimamia mfumo mzima wa Tontine+ (tofauti na usimamizi wa kikundi unaofanywa na mwenyekiti).",
  "Titre (ex: Réunion mensuelle ou rappel tour #4)": "Kichwa (mfano: Mkutano wa kila mwezi au kumbusho la zamu #4)",
  "Tontine rotative": "Tontine ya mzunguko",
  "Tontine rotative (Likelemba)": "Tontine ya mzunguko (Likelemba)",
  "Type": "Aina",
  "Une cotisation en attente n'est": "Mchango unaosubiri",
  "Validée": "Imethibitishwa",
  "Visa enregistré. Deuxième validation requise.": "Idhini ya kwanza imehifadhiwa. Uthibitishaji wa pili unahitajika.",
  "Volet Trésorier (Validation)": "Sehemu ya mweka hazina (uthibitishaji)",
  "Vous avez rejoint le groupe avec le code": "Umejiunga na kikundi kwa kutumia msimbo",
  "Vérification trésorier.": "Ukaguzi wa mweka hazina.",
  "affichée comme de l'argent déjà confirmé.": "hauonyeshwi kama fedha iliyothibitishwa tayari.",
  "jamais": "kamwe",
  "à traiter": "ya kushughulikiwa"
});

const reverseDictionary = Object.fromEntries([...Object.entries(dictionary), ...Object.entries(swahiliDictionary)].map(([fr, translated]) => [translated, fr]));
const getLanguage = (): AppLanguage => { const saved = typeof window !== "undefined" ? window.localStorage.getItem("tontine-language") : null; return saved === "ln" || saved === "sw" ? saved : "fr"; };
const getCurrency = (): AppCurrency => typeof window !== "undefined" && window.localStorage.getItem("tontine-currency") === "USD" ? "USD" : "CDF";

export function translateText(value: string, language: AppLanguage) {
  if (!value.trim()) return value;
  const map = language === "ln" ? dictionary : language === "sw" ? swahiliDictionary : reverseDictionary;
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
      } else {
        cursor = afterIndex;
      }
    }
  }
  return output;
}

function translateAttributes(root: ParentNode, language: AppLanguage, sourceLanguage: AppLanguage = "fr") {
  root.querySelectorAll<HTMLElement>("input[placeholder],textarea[placeholder],button[aria-label],*[title]").forEach((element) => {
    for (const attr of ["placeholder", "aria-label", "title"]) {
      const value = element.getAttribute(attr);
      if (value) {
        const sourceText = sourceLanguage === "fr" ? value : translateText(value, "fr");
        const translated = translateText(sourceText, language);
        if (translated !== value) element.setAttribute(attr, translated);
      }
    }
  });
}

export function applyLanguageToDocument(language: AppLanguage) {
  if (typeof document === "undefined") return;
  const previousLanguage = (document.documentElement.lang === "ln" || document.documentElement.lang === "sw" ? document.documentElement.lang : "fr") as AppLanguage;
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
    const frenchText = previousLanguage === "fr" ? current : translateText(current, "fr");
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
