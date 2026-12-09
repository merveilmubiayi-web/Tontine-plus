"use client";

import { useEffect, useState } from "react";
import { swahiliDictionary } from "../i18n/sw";
import { kikongoDictionary, tshilubaDictionary } from "../i18n/rdc-national-languages";

export type AppLanguage = "fr" | "ln" | "sw" | "lua" | "kg";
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
  ["à traiter","ya kosala"], ["Montant versé (USD)","Mbongo efutami (USD)"],
  ["Vérifiez votre numéro","Tala numéro na yo"],
  ["Saisissez le code à 6 chiffres envoyé par SMS pour confirmer que ce numéro vous appartient.","Koma code ya mituya motoba oyo batindeli yo na SMS mpo na kondimisa ete numéro oyo ezali ya yo."],
  ["Code de vérification","Code ya bondimi"], ["Saisissez le code reçu par SMS","Koma code oyo ozwi na SMS"],
  ["Vérifier le numéro","Kondimisa numéro"], ["Renvoyer le code SMS","Tinda lisusu code ya SMS"],
  ["Numéro vérifié. Votre session est ouverte.","Numéro endimami. Session na yo efungwami."],
  ["Entrez le numéro international utilisé lors de l’inscription.","Koma numéro international oyo osalelaki tango ya kokomisa compte."],
  ["Le code doit contenir exactement 6 chiffres.","Code esengeli kozala na mituya motoba kaka."],
  ["Le code a été accepté, mais aucune session n’a été créée. Essayez de vous connecter.","Code endimami, kasi session esalemi te. Meká kokota lisusu."],
  ["Impossible de vérifier ce code.","Ekoki te kondimisa code oyo."],
  ["Un nouveau code SMS a été demandé. Respectez le délai anti-spam avant une autre demande.","Code ya sika esengami na SMS. Zela mwa tango liboso ya kosenga lisusu."],
  ["Impossible de renvoyer le code.","Ekoki te kotinda code lisusu."],
  ["Vérification…","Kondimisa…"], ["Numéro saisi :","Numéro oyo okomaki :"],
  ["Nouvelle demande d’adhésion","Bosengi ya sika ya kokota"],
  ["Une personne souhaite rejoindre votre tontine.","Moto moko alingi kokota na tontine na yo."],
  ["Votre demande pour rejoindre la tontine a été acceptée.","Bosengi na yo ya kokota na tontine endimami."],
  ["Votre demande pour rejoindre la tontine a été refusée.","Bosengi na yo ya kokota na tontine eboyami."],
  ["Cotisation à vérifier","Lifuti ya kotala"], ["Votre cotisation a été confirmée.","Lifuti na yo endimami."],
  ["Votre cotisation a été rejetée.","Lifuti na yo eboyami."],
  ["Votre réclamation a été mise à jour.","Likambo na yo ebongisami."],
  ["Une nouvelle annonce a été publiée dans votre tontine.","Sango ya sika ebimisami na tontine na yo."],
  ["Nouveau tour actif","Tour ya sika ebandi"], ["Tour payé","Tour efutami"],
  ["Demande acceptée","Bosengi endimami"], ["Demande refusée","Bosengi eboyami"],
  ["Taux USD/CDF modifié","Taux USD/CDF ebongwani"],
  ["Le président a fixé le taux de 1 USD à","Mokambi atiaki taux ya 1 USD na"],
  ["Décaissement du tour","Kobimisa mbongo ya tour"]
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


Object.assign(dictionary, {
  "Vérification sécurisée des autorisations…": "Kotala na bokebi ndingisa ya kokota…",
  "Accès réservé": "Eneo limewekewa ruhusa maalum",
  "Cet espace est réservé au compte Super Administrateur explicitement autorisé, après vérification multifacteur.": "Eneo hili ni la akaunti ya Msimamizi Mkuu iliyoidhinishwa wazi, baada ya uthibitishaji wa hatua nyingi.",
  "Votre session ne possède pas les autorisations requises. Les données globales et les paramètres de la plateforme restent inaccessibles.": "Kikao chako hakina ruhusa zinazohitajika. Taarifa za jumla na mipangilio ya jukwaa bado hazipatikani.",
  "Chargement des indicateurs réels de TONTINE PLUS…": "Kozwa ba indicateurs ya solo ya TONTINE PLUS…",
  "Console vérifiée, données indisponibles": "Console etalelami, ba données ezali te",
  "Les statistiques globales ne sont pas disponibles pour le moment.": "Ba statistiques ya mobimba ezali te sikoyo.",
  "La réponse du tableau de bord est invalide.": "Eyano ya tableau de bord ezali malamu te.",
  "Impossible de charger les données réelles de la plateforme.": "Ekoki te kozwa ba données ya solo ya plateforme.",
  "Réessayer": "Meka lisusu",
  "Vue générale 360°": "Botali ya mobimba 360°",
  "Indicateurs consolidés issus des tables réelles de la plateforme. Consultation uniquement.": "Ba indicateurs esangisi euti na ba tables ya solo ya plateforme. Botali kaka.",
  "Comptes et communauté": "Ba comptes mpe lisanga",
  "Données globales calculées depuis les profils et adhésions enregistrés.": "Ba données ya mobimba etangami na ba profils mpe ba adhésions oyo ekomami.",
  "Comptes inscrits": "Ba comptes oyo ekomami",
  "Profils enregistrés": "Ba profils oyo ekomami",
  "Membres actifs": "Bandimi oyo bazali kosala",
  "Adhésions actives aux tontines": "Ba adhésions ya solo na ba tontines",
  "Demandes en attente": "Masengi oyo ezali kozela",
  "À traiter par les responsables de groupe": "Bakambi ya etuluku basengeli kosalela yango",
  "Réclamations ouvertes": "Bambela oyo efungwami",
  "Suivi global, traitement par groupe": "Bolandi ya mobimba, kosalela na etuluku",
  "Activité des tontines": "Misala ya ba tontines",
  "Les responsables de chaque tontine conservent la gestion de leur groupe et de leurs fonds.": "Bakambi ya tontine moko na moko nde batambwisaka etuluku mpe mbongo na bango.",
  "Tontines créées": "Ba tontines oyo esalemi",
  "Tontines actives": "Ba tontines oyo ezali kosala",
  "Rotations actives ou en pause": "Ba rotations oyo ezali kosala to etelemisi",
  "Annonces publiées": "Ba nsango oyo ebimisami",
  "Cotisations et réclamations": "Ba cotisations mpe bambela",
  "Une cotisation en attente n’est jamais comptée comme confirmée.": "Cotisation oyo ezali kozela etangamaka ata moke te lokola endimami.",
  "Cotisations déclarées": "Ba cotisations oyo esakolami",
  "Confirmées": "Endimami",
  "En attente": "Ezali kozela",
  "Rejetées / en retard": "Eboyami / na retard",
  "Volume de cotisations confirmées (équivalent CDF)": "Motango ya ba cotisations endimami (na CDF)",
  "Indicateur agrégé uniquement. Le Super Administrateur ne reçoit aucun pouvoir de transfert ou de décaissement.": "Elembo ya motango kaka. Super Administrateur azali na ndingisa te ya kotinda to kobimisa mbongo.",
  "Journal d’activité administrative": "Buku ya misala ya boyangeli",
  "Les consultations de cette console sont consignées. Les événements affichés proviennent du journal privé.": "Botali ya console oyo ekomami. Makambo oyo ezali komonana euti na buku ya sekele.",
  "Consultation de la vue générale": "Botali ya tableau ya mobimba",
  "Aucun événement enregistré.": "Likambo moko te ekomami.",
  "Sécurité et paramètres": "Bokengi mpe bobongisi",
  "État des protections d’accès et périmètre des responsabilités de l’administration générale.": "Lolenge ya bokengi ya kokota mpe ndelo ya mikumba ya boyangeli monene.",
  "Authentification renforcée": "Bondimi ya bokengi makasi",
  "L’accès à cette console exige une identité explicitement autorisée et une session AAL2 confirmée par Supabase Auth.": "Kokota na console oyo esengaka compte oyo epesami ndingisa mpe session AAL2 oyo Supabase Auth endimisi.",
  "Séparation des responsabilités": "Kokabola mikumba",
  "L’administration générale supervise la plateforme. Elle ne valide pas les cotisations, ne détient pas les fonds et ne réalise aucun décaissement pour les tontines.": "Boyangeli monene etalaka plateforme. Endimisaka ba cotisations te, ebombaka mbongo te mpe ebimisaka mbongo te mpo na ba tontines.",
  "Indicateurs financiers": "Ba indicateurs ya mbongo",
  "Seuls des totaux consolidés en équivalent CDF sont affichés. Les opérations individuelles restent dans l’espace de chaque tontine.": "Motango ya mobimba na CDF nde emonisami. Misala ya moto na moto etikalaka na esika ya tontine na ye.",
  "Contrôle encore requis": "Botali mosusu esengeli",
  "La protection contre les mots de passe compromis reste à activer dans les paramètres Auth de Supabase. Les tests avec de vrais comptes membre et président restent nécessaires.": "Bokengi ya ba mots de passe oyo ebukani esengeli kofungolama na paramètres Auth ya Supabase. Ba tests na ba comptes ya solo ya mondimi mpe mokambi esengeli kosalema.",
  "Source : base Supabase de production connectée • aucune donnée de démonstration": "Euti na base Supabase ya production • ba données ya démonstration ezali te",
  "Mis à jour :": "Ebongisami :",
  "Actualiser": "Kozongisa sika",
  "Échéances et rotation des bénéficiaires": "Mikolo ya kofuta mpe molongo ya bato bakozwa mbongo",
  "Ordre, tour actif, cotisations confirmées et décaissements enregistrés en base de données.": "Molongo, tour oyo ezali kosala, ba cotisations endimami mpe mbongo ebimisami ekomami na base ya ba données.",
  "Aucune tontine rotative active. Créez une tontine de type Likelemba pour configurer une rotation.": "Tontine ya kobalusana ezali te. Salá tontine ya Likelemba mpo na kobongisa rotation.",
  "Aucune rotation active.": "Rotation oyo ezali kosala ezali te.",
  "Le président doit figer l’ordre des membres actifs pour démarrer le prochain cycle.": "Mokambi asengeli kokangisa molongo ya bandimi oyo bazali kosala mpo na kobanda cycle ekoya.",
  "Démarrer le cycle réel": "Kobanda cycle ya solo",
  "Démarrer cycle suivant": "Kobanda cycle oyo elandi",
  "Rotation terminée": "Rotation esili",
  "Aucun tour actif": "Tour oyo ezali kosala ezali te",
  "En cours": "Ezali kosalema",
  "Terminée": "Esili",
  "Avancement du cycle": "Nzela ya cycle",
  "tours payés": "ba tours oyo efutami",
  "Cotisations confirmées pour ce tour": "Ba cotisations endimami mpo na tour oyo",
  "Collecté confirmé :": "Mbongo endimami :",
  "Référence du décaissement externe": "Référence ya mbongo oyo epesami na libanda",
  "Enregistrer le versement à": "Kobomba kofuta epai ya",
  "Le versement ne peut être enregistré que lorsque toutes les cotisations du tour sont confirmées. Le paiement est effectué hors application.": "Versement ekoki kokomama kaka soki ba cotisations nyonso ya tour endimami. Kofuta esalemaka libanda ya application.",
  "Ordre officiel des bénéficiaires": "Molongo ya solo ya bato bakozwa mbongo",
  "Date à confirmer": "Mokolo esengeli kondimisama",
  "Payé": "Efutami",
  "À venir": "Ekoya",
  "Le paiement est effectué hors application.": "Kofuta esalemaka libanda ya application.",
  "Déclarer une cotisation": "Kosakola lifuti",
  "Les déclarations et confirmations proviennent maintenant de Supabase. Une déclaration n’est jamais comptée comme encaissée.": "Masakola mpe bondimi euti sikoyo na Supabase. Lisakola etangamaka te lokola mbongo oyo eyambami.",
  "Montant attendu :": "Mbongo oyo esengeli :",
  "Montant versé (": "Mbongo oyo efutami (",
  "Canal utilisé (déclaration uniquement)": "Nzela esalelami (lisakola kaka)",
  "Référence du paiement (facultatif)": "Référence ya kofuta (soki olingi)",
  "Référence reçue de l’opérateur": "Référence oyo euti na opérateur",
  "Joindre un justificatif": "Bakisa elembo ya kofuta",
  "Image ou PDF · 5 Mo maximum · stockage privé": "Foto to PDF · 5 Mo koleka te · ebombami na sekele",
  "Envoyer la déclaration": "Kotinda lisakola",
  "Enregistrement…": "Ezali kobomba…",
  "Historique réel de mes cotisations": "Lisolo ya solo ya ba cotisations na ngai",
  "Chargement…": "Ezali kozwa…",
  "Aucune déclaration enregistrée.": "Lisakola moko ekomami naino te.",
  "Formats acceptés : JPG, PNG ou PDF.": "Ba formats oyo endimami: JPG, PNG to PDF.",
  "Le justificatif ne peut pas dépasser 5 Mo.": "Elembo ya kofuta esengeli koleka 5 Mo te.",
  "Le montant attendu est exactement ": "Mbongo oyo esengeli ezali mpenza ",
  "Déclaration enregistrée. Elle reste en attente jusqu’à la vérification par le président ou le trésorier.": "Lisakola ekomami. Ezali kozela botali ya mokambi to mobombi mbongo.",
  "Déclarations à vérifier": "Masakola ya kotala",
  "Aucune déclaration en attente dans vos tontines.": "Lisakola moko te ezali kozela na ba tontines na yo.",
  "Confirmer": "Kondimisa",
  "Rejeter avec motif": "Koboya elongo na ntina",
  "Motif de rejet": "Ntina ya koboya",
  "Obligatoire si rejet": "Esengeli soki oboyi",
  "Indiquez un motif avant de rejeter la déclaration.": "Komá ntina liboso ya koboya lisakola.",
  "Cotisation confirmée. L’écriture comptable est créée automatiquement.": "Cotisation endimami. Ecriture ya comptabilité esalemi yango moko.",
  "Déclaration rejetée avec motif.": "Lisakola eboyami elongo na ntina.",
  "Demandes d’adhésion": "Masengi ya kokota na etuluku",
  "en attente": "ezali kozela",
  "Aucune demande d’adhésion à traiter.": "Lisengi ya kokota moko te ya kosalela.",
  "Accepter": "Kondima",
  "Refuser": "Koboya",
  "Demande acceptée : le membre a été ajouté à la tontine.": "Lisengi endimami: mondimi akotisami na tontine.",
  "Demande d’adhésion refusée.": "Lisengi ya kokota eboyami.",
  "Les données initiales de la demande ne peuvent pas être modifiées": "Ba données ya liboso ya lisengi ekoki kobongolama te",
  "Le paiement est effectué en dehors de l’application.": "Kofuta esalemaka libanda ya application.",
  "Vue générale": "Botali ya mobimba",
  "Cotisations à valider": "Ba cotisations ya kondimisa",
  "Taux de change": "Taux ya mbongwana",
  "Caisse & opérations": "Sanduku ya mbongo mpe misala",
  "Tontines gérées": "Ba tontines oyo otambwisaka",
  "Contrôle actif": "Botali ezali kosala",
  "Validation par rôle et règles RLS": "Bondimi kolanda mokumba mpe mibeko ya RLS",
  "Aucune tontine où vous êtes président ou trésorier. Les actions de gestion sont limitées à vos rôles réels.": "Ozali mokambi to mobombi mbongo te na tontine moko. Misala ya boyangeli ezali kaka kolanda mikumba na yo ya solo.",
  "Journal comptable réel": "Buku ya solo ya comptabilité",
  "Aucune écriture comptable enregistrée pour le moment.": "Ecriture moko ya comptabilité ekomami naino te.",
  "Notifications réelles": "Mayebisi ya solo",
  "Aucune notification enregistrée.": "Mayebisi moko ekomami naino te.",
  "Réclamations des membres": "Bambela ya bandimi",
  "Voir le justificatif": "Komona elembo ya kofuta",
  "Prendre en charge": "Kozwa na maboko",
  "Réponse au membre": "Eyano epai ya mondimi",
  "Résoudre": "Kosilisa",
  "Clôturer sans suite": "Kokanga kozanga kosilisa",
  "Le président doit démarrer le premier tour avant que les membres puissent déclarer leurs cotisations.": "Mokambi asengeli kobanda tour ya liboso liboso bandimi basakola ba cotisations.",
  "Seul le président connecté peut démarrer la rotation": "Mokambi oyo akoti kaka nde akoki kobanda rotation",
  "Il faut au moins deux membres actifs": "Esengeli kozala na bandimi mibale oyo bazali kosala",
  "Le décaissement est bloqué : toutes les cotisations doivent être confirmées": "Kobimisa mbongo ekangami: ba cotisations nyonso esengeli kondimama",
  "Une référence de décaissement est obligatoire.": "Référence ya kobimisa mbongo esengeli."
});


Object.assign(dictionary, {
  "Choisir l’ordre des bénéficiaires": "Kopona molongo ya bato bakozwa mbongo",
  "Statut réel des cotisations du tour": "Lolenge ya solo ya ba cotisations ya tour",
  "Échéance :": "Mokolo ya suka :",
  "Aucune déclaration": "Lisakola ezali te",
  "À payer": "Esengeli kofuta",
  "Monter le bénéficiaire": "Komatisa bénéficiaire",
  "Descendre le bénéficiaire": "Kokitisa bénéficiaire",
  "Seul le président peut modifier l’ordre et démarrer le cycle.": "Mokambi kaka nde akoki kobongola molongo mpe kobanda cycle.",
  "Il faut au moins deux membres actifs pour démarrer.": "Esengeli bandimi mibale oyo bazali kosala mpo na kobanda.",
  "Mes demandes d’adhésion": "Masengi na ngai ya kokota",
  "Suivez chaque demande jusqu’à la décision du bureau.": "Landela lisengi moko na moko kino biro ekokata.",
  "Envoyée le": "Etindami na",
  "Décision le": "Mokano na",
  "Approuvée": "Endimami",
  "Annulée": "Ekatami",
  "Demande déjà envoyée": "Lisengi etindami déjà",
  "Motif du refus (obligatoire si refus)": "Ntina ya koboya (esengeli soki oboyi)",
  "Expliquez brièvement la décision": "Limbolá mokano na mokuse",
  "Indiquez un motif d’au moins 5 caractères pour refuser la demande.": "Komá ntina ya bilembo ata 5 mpo na koboya lisengi.",
  "Demande envoyée. Vous pourrez rejoindre le groupe après validation du président ou du trésorier.": "Lisengi etindami. Okokota na etuluku nsima ya mokambi to mobombi mbongo kondima.",
  "Invitation trouvée": "Libyangi ezwami",
  "Vérifier le code": "Kotalela code",
  "Envoyer une demande d’adhésion": "Kotinda lisengi ya kokota",
  "Demandes d’adhésion": "Masengi ya kokota na etuluku",
  "Accepter": "Kondima",
  "Refuser": "Koboya",
  "En attente de validation": "Ezali kozela bondimi",
  "En attente": "Ezali kozela",
  "Refusée": "Eboyami",
  "Date de démarrage (facultatif)": "Mokolo ya kobanda (soki olingi)",
  "Fréquence": "Mbala boni",
  "Quotidienne": "Mokolo na mokolo",
  "Toutes les deux semaines": "Mikolo zomi na minei",
  "Montant de cotisation": "Motuya ya cotisation",
  "Nombre maximum de membres": "Motango monene ya bandimi",
  "Créer un nouveau groupe": "Kosala etuluku ya sika",
  "Description (facultatif)": "Ndimbola (soki olingi)",
  "Vos groupes réels, vos rôles et vos invitations.": "Bituluku na yo ya solo, mikumba na yo mpe ba invitations.",
  "Mes tontines et groupes": "Ba tontines mpe bituluku na ngai",
  "Code copié. Partage-le uniquement avec les personnes que tu souhaites inviter.": "Code ekopiami. Kabola yango kaka na bato olingi kobengisa.",
  "Demande acceptée : le membre a été ajouté à la tontine.": "Lisengi endimami: mondimi akotisami na tontine.",
  "Demande d’adhésion refusée.": "Lisengi ya kokota eboyami."
});


Object.assign(dictionary, {
  "Opérations sensibles": "Misala ya ntina",
  "Règles de sécurité des opérations": "Mibeko ya bokengi ya misala",
  "Devise unique : CDF": "Mbongo kaka : CDF",
  "Toutes les nouvelles tontines et cotisations sont enregistrées en francs congolais.": "Ba tontines mpe ba cotisations nyonso ya sika ekomami na franc congolais.",
  "Le président choisit l’ordre officiel des bénéficiaires avant le démarrage du cycle.": "Mokambi aponaka molongo ya solo ya bato bakozwa mbongo liboso ya kobanda cycle.",
  "Dès que la rotation commence, les membres et les conditions financières sont verrouillés jusqu’à la fin du cycle.": "Soki rotation ebandi, bandimi mpe mibeko ya mbongo ekangami kino cycle esili.",
  "Un versement au bénéficiaire ne peut être enregistré qu’après confirmation de toutes les cotisations du tour.": "Kofuta bénéficiaire ekoki kokomama kaka nsima ya kondimisa ba cotisations nyonso ya tour.",
  "Chaque cotisation confirmée et chaque décaissement sont inscrits dans le journal comptable du groupe.": "Cotisation nyonso endimami mpe mbongo nyonso ebimisami ekomami na buku ya comptabilité ya etuluku.",
  "Les paiements Mobile Money restent effectués hors de l’application jusqu’à l’intégration des opérateurs.": "Ba paiements Mobile Money ekosalema libanda ya application kino ba opérateurs bakangami na système.",
  "Statut réel des cotisations du tour": "Lolenge ya solo ya ba cotisations ya tour",
  "À payer": "Esengeli kofuta",
  "En attente de validation": "Ezali kozela bondimi",
  "En retard": "Na retard",
  "Approuvée": "Endimami",
  "Refusée": "Eboyami",
  "Motif :": "Ntina :",
  "Motif du refus (obligatoire si refus)": "Ntina ya koboya (esengeli soki oboyi)",
  "Expliquez brièvement la décision": "Limbolá mokano na mokuse"
});


Object.assign(dictionary, {
  "Espace 1 : Membre": "Esika 1 : Mondimi",
  "Espace 2 : Président & Trésorier": "Esika 2 : Mokambi mpe Mobombi mbongo",
  "Espace 3 : Admin Général": "Esika 3 : Mokambi monene",
  "Espace 1 — Membre": "Esika 1 — Mondimi",
  "Espace 2 — Président & Trésorier": "Esika 2 — Mokambi mpe Mobombi mbongo",
  "Espace 3 — Admin Général": "Esika 3 — Mokambi monene",
  "Navigation Membre": "Nzela ya mondimi",
  "Gestion de Groupe": "Boyangeli ya etuluku",
  "Supervision Globale": "Botali ya mobimba",
  "Tableau de bord": "Etanda ya boyangeli",
  "Mes tontines": "Ba tontines na ngai",
  "Déclarer & Reçus": "Kosakola mpe ba reçus",
  "Échéances & Tours": "Mikolo ya kofuta mpe ba tours",
  "Membres & Réclamations": "Bandimi mpe bambela",
  "Vue Président": "Botali ya mokambi",
  "Volet Trésorier": "Eteni ya mobombi mbongo",
  "Opérations sensibles": "Misala ya ntina",
  "Annonces & réclamations": "Mayebisi mpe bambela",
  "Supervision & Statistiques": "Botali mpe mituya",
  "Utilisateurs": "Basaleli",
  "Groupes": "Bituluku",
  "Réclamations": "Bambela",
  "Journal d’audit": "Buku ya audit",
  "Paramètres": "Bobongisi",
  "Accueil": "Ndako",
  "Tontines": "Ba tontines",
  "Cotiser": "Kofuta",
  "Tours": "Ba tours",
  "Trésorerie": "Mbongo ya etuluku",
  "Opérations": "Misala",
  "Annonces": "Mayebisi",
  "Supervision": "Botali",
  "Notifications réelles": "Mayebisi ya solo",
  "non lue(s)": "oyo etangami naino te",
  "Aucune notification enregistrée.": "Mayebisi moko ekomami naino te.",
  "Ouvrir le menu": "Fungola menu",
  "Fermer le menu": "Kanga menu",
  "Compte connecté": "Compte ekangami",
  "Déconnexion": "Kobima",
  "Code invitation": "Code ya libyangi",
  "Devise :": "Mbongo :",
  "Langue": "Monoko",
  "Devise": "Mbongo",
  "Notifications": "Mayebisi",
  "Bon retour": "Boyei malamu lisusu",
  "Connectez-vous": "Kota na compte",
  "Retrouvez vos groupes, cotisations et échéances.": "Zwa bituluku na yo, ba cotisations mpe mikolo ya kofuta.",
  "Se connecter": "Kokota",
  "Rejoignez TONTINE PLUS": "Yaka na TONTINE PLUS",
  "Créer un compte": "Kosala compte",
  "Votre numéro de téléphone sera votre identifiant principal.": "Numéro ya telefone na yo ekozala elembo na yo ya kokota.",
  "Créer mon compte": "Kosala compte na ngai",
  "Récupération": "Kozongisa compte",
  "Mot de passe oublié ?": "Obosani mot de passe ?",
  "Recevez un code SMS pour définir un nouveau mot de passe.": "Yamba code SMS mpo na kotya mot de passe ya sika.",
  "Envoyer le code SMS": "Kotinda code SMS",
  "Retour à l’application": "Zonga na application",
  "Numéro de téléphone": "Numéro ya telefone",
  "Adresse e-mail (facultatif)": "Adresse e-mail (soki olingi)",
  "Code reçu par SMS": "Code oyo ozwaki na SMS",
  "Nouveau mot de passe": "Mot de passe ya sika",
  "Mot de passe": "Mot de passe",
  "Confirmer le mot de passe": "Kondimisa mot de passe",
  "Afficher le mot de passe": "Komonisa mot de passe",
  "Masquer le mot de passe": "Kobomba mot de passe",
  "Traitement en cours…": "Ezali kosala…",
  "Vérifier le code et changer le mot de passe": "Kotalela code mpe kobongola mot de passe",
  "Vous n'avez pas encore de compte ?": "Ozali naino na compte te ?",
  "Vous avez déjà un compte ?": "Ozali déjà na compte ?",
  "Entrez un numéro valide au format international, par exemple +243 812 345 678.": "Kotisa numéro ya solo na format international, ndakisa +243 812 345 678.",
  "Les deux mots de passe ne correspondent pas.": "Ba mots de passe mibale ekokani te.",
  "Code envoyé si ce numéro correspond à un compte. Saisissez le code SMS et votre nouveau mot de passe.": "Code etindami soki numéro oyo ezali na compte. Koma code ya SMS mpe mot de passe ya sika.",
  "Vérifiez votre numéro": "Tala numéro na yo",
  "Sécurité du compte": "Bokengi ya compte",
  "Saisissez le code à 6 chiffres envoyé par SMS pour confirmer que ce numéro vous appartient.": "Koma code ya mituya 6 oyo batindeli yo na SMS mpo na kondimisa ete numéro oyo ezali ya yo.",
  "Code de vérification": "Code ya bondimi",
  "Vérifier le numéro": "Kondimisa numéro",
  "Renvoyer le code SMS": "Tinda lisusu code ya SMS",
  "Numéro vérifié. Votre session est ouverte.": "Numéro endimami. Session na yo efungwami.",
  "Numéro saisi :": "Numéro oyo okomi :",
  "Vérification…": "Ezali kondimisa…",
  "Entrez le numéro international utilisé lors de l’inscription.": "Kotisa numéro international oyo osalelaki tango ya kokomisa compte.",
  "Le code doit contenir exactement 6 chiffres.": "Code esengeli kozala na mituya 6 mpenza.",
  "Un nouveau code SMS a été demandé. Respectez le délai anti-spam avant une autre demande.": "Code SMS ya sika esengami. Zela ntango oyo esengeli liboso ya kosenga lisusu.",
  "Paramètres du compte": "Bobongisi ya compte",
  "Paramètres et sécurité du compte": "Bobongisi mpe bokengi ya compte",
  "Gérez les informations de sécurité de votre compte : adresse e-mail de récupération et double authentification. Votre numéro de téléphone reste associé et continue de servir à la connexion.": "Boyangeli makambo ya bokengi ya compte na yo: adresse e-mail ya kozongisa compte mpe bondimi ya mibale. Numéro ya telefone na yo ekotikala mpo na kokota.",
  "Vérification du compte…": "Ezali kotala compte…",
  "Adresse e-mail et confirmation": "Adresse e-mail mpe bondimi",
  "Adresse e-mail confirmée :": "Adresse e-mail endimami :",
  "Votre adresse e-mail personnelle": "Adresse e-mail na yo moko",
  "Associer et confirmer mon e-mail": "Kokangisa mpe kondimisa e-mail na ngai",
  "Lien de confirmation envoyé": "Lien ya bondimi etindami",
  "Envoi…": "Ezali kotinda…",
  "La confirmation est obligatoire avant l’activation TOTP. Ne communiquez à personne le lien reçu par e-mail.": "Esengeli kondimisa liboso ya kofungola TOTP. Kopesa moto te lien oyo ozwi na e-mail.",
  "Un facteur TOTP est vérifié.": "Facteur TOTP endimami.",
  "La session devra atteindre AAL2 pour ouvrir les fonctions Super Administrateur. L’inscription à la MFA ne confère aucun rôle administratif.": "Session esengeli kokoma AAL2 mpo na kofungola misala ya Super Administrateur. Kokomisa MFA epesaka mokumba ya boyangeli te.",
  "1. Scannez ce QR code": "1. Scanner QR code oyo",
  "Clé à saisir manuellement si le scan ne fonctionne pas :": "Clé ya kokoma na maboko soki scan ezali kosala te :",
  "Ne partagez pas cette clé. Elle ne sera plus affichée après vérification.": "Kabola clé oyo te. Ekobima lisusu te nsima ya bondimi.",
  "2. Code de votre application": "2. Code ya application na yo",
  "Vérifier et activer le TOTP": "Kondimisa mpe kofungola TOTP",
  "Activer la double authentification (Google Authenticator)": "Kofungola bondimi ya mibale (Google Authenticator)",
  "Préparation…": "Ezali komibongisa…",
  "Authentification renforcée activée et vérifiée. Conservez votre application d’authentification en lieu sûr.": "Bondimi ya bokengi makasi efungwami mpe endimami. Bomba application na yo ya bondimi na esika ya bokengi.",
  "Activer le TOTP ne suffit pas à devenir Super Administrateur. L’accès dépend aussi d’une autorisation explicite inscrite côté base de données.": "Kofungola TOTP ekokisi te mpo na kokoma Super Administrateur. Kokota esengaka mpe ndingisa ya polele na base de données.",
  "Vérification en deux étapes": "Bondimi na ba étapes mibale",
  "Ouvrez Google Authenticator et saisissez le code temporaire affiché pour TONTINE PLUS.": "Fungola Google Authenticator mpe koma code ya ntango moke ya TONTINE PLUS.",
  "Préparation de la vérification…": "Ezali kobongisa bondimi…",
  "Vérifier et continuer": "Kondimisa mpe kokoba",
  "Ne communiquez jamais ce code, même à une personne qui prétend travailler pour TONTINE PLUS.": "Kopesa moto moko te code oyo, ata soki alobi asalaka na TONTINE PLUS.",
  "Protection du compte": "Bokengi ya compte",
  "Saisissez le code à 6 ou 8 chiffres de Google Authenticator.": "Koma code ya mituya 6 to 8 ya Google Authenticator.",
  "La session n’a pas atteint le niveau de sécurité requis. Réessayez.": "Session ekomi naino na niveau ya bokengi oyo esengeli te. Meka lisusu."
});


Object.assign(dictionary, {
  "Créer une tontine": "Kosala tontine",
  "Nom du groupe": "Kombo ya etuluku",
  "Type": "Lolenge",
  "Likelemba / rotative": "Likelemba / kobalusana",
  "Épargne": "Kobomba mbongo",
  "Solidarité": "Lisungi",
  "Autre": "Mosusu",
  "Franc congolais (CDF) — devise unique": "Franc congolais (CDF) — mbongo kaka",
  "Fréquence": "Mbala boni",
  "Quotidienne": "Mokolo na mokolo",
  "Hebdomadaire": "Pɔ́sɔ na pɔ́sɔ",
  "Toutes les deux semaines": "Mikolo zomi na minei",
  "Mensuelle": "Sanza na sanza",
  "Date de démarrage (facultatif)": "Mokolo ya kobanda (soki olingi)",
  "Description (facultatif)": "Ndimbola (soki olingi)",
  "Annuler": "Kolongola",
  "Créer le groupe": "Kosala etuluku",
  "Rejoindre avec un code d’invitation": "Kokota na code ya libyangi",
  "Vérifier le code": "Kotalela code",
  "Invitation trouvée": "Libyangi ezwami",
  "Aucune description fournie.": "Ndimbola epesami te.",
  "Cotisation :": "Cotisation :",
  "Membres :": "Bandimi :",
  "Capacité :": "Motango ya bandimi :",
  "Groupe complet": "Etuluku etondi",
  "Envoyer une demande d’adhésion": "Kotinda lisengi ya kokota",
  "Demande déjà envoyée": "Lisengi etindami déjà",
  "Chargement de vos tontines…": "Ezali kozwa ba tontines na yo…",
  "Vous n’avez encore aucune tontine.": "Ozali naino na tontine te.",
  "Créez votre groupe ou rejoignez-en un avec un code d’invitation.": "Salá etuluku na yo to kota na yango na code ya libyangi.",
  "Les groupes et demandes sont enregistrés dans Supabase. Aucun paiement Mobile Money n’est exécuté ici.": "Bituluku mpe masengi ekomami na Supabase. Kofuta na Mobile Money esalemaka awa te.",
  "Président": "Mokambi",
  "Trésorier": "Mobombi mbongo",
  "Membre": "Mondimi",
  "Envoyée le": "Etindami na",
  "Décision le": "Mokano na",
  "Motif :": "Ntina :",
  "Approuvée": "Endimami",
  "Refusée": "Eboyami",
  "Annulée": "Ekatami",
  "En attente": "Ezali kozela",
  "Votre session a expiré. Reconnectez-vous.": "Session na yo esili. Kota lisusu.",
  "Impossible de charger vos tontines.": "Ekoki te kozwa ba tontines na yo.",
  "Connectez-vous avant de créer une tontine.": "Kota na compte liboso ya kosala tontine.",
  "Le montant doit être supérieur à zéro.": "Motango esengeli koleka zéro.",
  "La capacité doit être comprise entre 2 et 500 membres.": "Motango ya bandimi esengeli kozala kati ya 2 mpe 500.",
  "La création a échoué.": "Kosala elongi te.",
  "Aucune tontine active ne correspond à ce code.": "Tontine oyo ezali kosala te na code oyo.",
  "Impossible de vérifier ce code.": "Ekoki te kotalela code oyo.",
  "Reconnectez-vous pour envoyer une demande.": "Kota lisusu mpo na kotinda lisengi.",
  "La demande n’a pas pu être envoyée.": "Lisengi etindami te.",
  "Ex. Likelemba Famille": "Ndakisa: Likelemba ya libota",
  "Création…": "Ezali kosala…",
  "Vérification…": "Ezali kotalela…",
  "Cotisations confirmées (validées)": "Ba cotisations endimami",
  "Argent vérifié par le trésorier": "Mbongo etalelami na mobombi mbongo",
  "Déclarées / En attente de validation": "Masakola / Ezali kozela bondimi",
  "Non comptabilisé comme confirmé": "Etangami te lokola endimami",
  "Comprendre les 5 statuts d'une cotisation": "Kososola ba statuts 5 ya cotisation",
  "Règle de transparence": "Mobeko ya polele",
  "Une cotisation en attente n'est": "Cotisation oyo ezali kozela",
  "jamais": "ata moke te",
  "affichée comme de l'argent déjà confirmé.": "emonisami lokola mbongo endimami déjà.",
  "Mes Tontines & Cotisations": "Ba tontines mpe ba cotisations na ngai",
  "Voir tout": "Komona nyonso",
  "Chargement de vos tontines réelles…": "Ezali kozwa ba tontines na yo ya solo…",
  "Aucune tontine pour le moment": "Tontine ezali te sikoyo",
  "Créez une tontine ou envoyez une demande avec un code d’invitation pour la retrouver ici.": "Salá tontine to tinda lisengi na code ya libyangi mpo emonana awa.",
  "Rotation non démarrée": "Rotation ebandi naino te",
  "tours payés": "ba tours efutami",
  "de la rotation payée": "ya rotation oyo efutami",
  "Membres inscrits": "Bandimi oyo bakomami",
  "membres inscrits": "bandimi oyo bakomami",
  "capacité remplie": "ya motango oyo etondi",
  "Affichage de 3 tontines sur": "Komonisa ba tontines 3 kati ya",
  "Voir toutes": "Komona nyonso",
  "Aucune annonce active dans vos groupes pour le moment.": "Nsango ya sika ezali te na bituluku na yo.",
  "Groupe concerné par l’annonce": "Etuluku oyo nsango etali",
  "Titre de l’annonce": "Motó ya nsango",
  "Écrivez une information pour les membres du groupe…": "Komá nsango mpo na bandimi ya etuluku…",
  "Publier pour les membres": "Kobimisa mpo na bandimi",
  "Publication…": "Ezali kobimisa…",
  "Préparer le cycle suivant : ordre des bénéficiaires": "Kobongisa cycle ekoya: molongo ya bato bakozwa mbongo",
  "Démarrer cycle suivant": "Kobanda cycle oyo elandi",
  "Ordre de rotation créé à partir des membres actifs et enregistré dans la base de données.": "Molongo ya rotation esalemi na bandimi oyo bazali kosala mpe ekomami na base ya ba données.",
  "Échéances et rotation des bénéficiaires": "Mikolo ya kofuta mpe rotation ya bato bakozwa mbongo",
  "Ordre, tour actif, cotisations confirmées et décaissements enregistrés en base de données.": "Molongo, tour oyo ezali kosala, ba cotisations endimami mpe mbongo ebimisami ekomami na base ya ba données.",
  "Likelemba · Tontine active": "Likelemba · Tontine ezali kosala",
  "Cycle #": "Cycle #",
  "démarré le": "ebandaki na",
  "Avancement du cycle": "Nzela ya cycle",
  "En cours": "Ezali kosalema",
  "Terminée": "Esili",
  "Rotation terminée": "Rotation esili",
  "Aucun tour actif": "Tour oyo ezali kosala ezali te",
  "Collecté confirmé :": "Mbongo endimami :",
  "Cotisations confirmées pour ce tour": "Ba cotisations endimami mpo na tour oyo",
  "Ordre officiel des bénéficiaires": "Molongo ya solo ya bato bakozwa mbongo",
  "Date à confirmer": "Mokolo esengeli kondimisama",
  "Payé": "Efutami",
  "À venir": "Ekoya",
  "Statut réel des cotisations du tour": "Lolenge ya solo ya ba cotisations ya tour",
  "Échéance :": "Mokolo ya suka :",
  "Aucune déclaration": "Lisakola ezali te",
  "À payer": "Esengeli kofuta",
  "En attente de validation": "Ezali kozela bondimi",
  "En retard": "Na retard",
  "Rejetée": "Eboyami",
  "Confirmée": "Endimami",
  "Un facteur TOTP est vérifié.": "Facteur TOTP endimami.",
  "Scannez ce QR code": "Scanner QR code oyo",
  "La session devra atteindre AAL2 pour ouvrir les fonctions Super Administrateur.": "Session esengeli kokoma AAL2 mpo na kofungola misala ya Super Administrateur."
});


Object.assign(dictionary, {
  "Super Administrateur • Accès AAL2": "Super Administrateur • Bokengi AAL2",
  "Tontine": "Tontine",
  "Vous devez d’abord rejoindre une tontine active.": "Esengeli liboso okota na tontine oyo ezali kosala.",
  "Tontine Plus ne transfère pas encore l’argent via M-Pesa, Airtel Money ou Orange Money. Le paiement est effectué en dehors de l’application, puis déclaré ici.": "Tontine Plus etindaka naino mbongo te na M-Pesa, Airtel Money to Orange Money. Kofuta esalemaka libanda ya application, nsima osakolaka yango awa.",
  "Chargement des rotations…": "Ezali kozwa ba rotations…",
  "Aucune rotation active. Le président peut choisir l’ordre des bénéficiaires avant de démarrer le cycle.": "Rotation ezali te. Mokambi akoki kopona molongo ya bato bakozwa mbongo liboso ya kobanda cycle.",
  "Le bouton de décaissement enregistre la preuve d’un paiement effectué en dehors de Tontine Plus. Aucun transfert Mobile Money n’est simulé ni exécuté.": "Bouton ya kobimisa mbongo ekomaka elembo ya kofuta oyo esalemi libanda ya Tontine Plus. Transfert Mobile Money moko te esalemi to esalemi lokola simulation.",
  "Membres & réclamations": "Bandimi mpe bambela",
  "Annuaire des membres actifs et suivi réel de vos demandes auprès du bureau.": "Liste ya bandimi oyo bazali kosala mpe bolandi ya masengi na yo epai ya biro.",
  "Rejoignez une tontine pour voir son annuaire et contacter son bureau.": "Kota na tontine mpo omona liste ya bandimi mpe okutana na biro na yango.",
  "Mes réclamations": "Bambela na ngai",
  "Aucune réclamation enregistrée.": "Lisengi ya plainte moko ekomami te.",
  "Espace Président & Trésorier": "Esika ya Mokambi mpe Mobombi mbongo",
  "Le président choisit l’ordre officiel des bénéficiaires avant le démarrage du cycle.": "Mokambi aponaka molongo ya solo ya bato bakozwa mbongo liboso ya kobanda cycle.",
  "Dès que la rotation commence, les membres et les conditions financières sont verrouillés jusqu’à la fin du cycle.": "Soki rotation ebandi, bandimi mpe mibeko ya mbongo ekangami kino cycle esili.",
  "Un versement au bénéficiaire ne peut être enregistré qu’après confirmation de toutes les cotisations du tour.": "Kofuta bénéficiaire ekoki kokomama kaka nsima ya kondimisa ba cotisations nyonso ya tour.",
  "Chaque cotisation confirmée et chaque décaissement sont inscrits dans le journal comptable du groupe.": "Cotisation nyonso endimami mpe mbongo nyonso ebimisami ekomami na buku ya comptabilité ya etuluku.",
  "Les paiements Mobile Money restent effectués hors de l’application jusqu’à l’intégration des opérateurs.": "Ba paiements Mobile Money ekosalema libanda ya application kino ba opérateurs bakangami na système.",
  "La validation d’une cotisation crée automatiquement une écriture comptable. Aucun paiement externe n’est initié par cette interface.": "Bondimi ya cotisation esalaka yango moko ecriture ya comptabilité. Interface oyo etindaka kofuta ya libanda te.",
  "Annuaire des membres": "Liste ya bandimi",
  "Mes cotisations": "Ba cotisations na ngai",
  "Déclarations à vérifier": "Masakola ya kotala",
  "Aucune déclaration en attente dans vos tontines.": "Lisakola moko te ezali kozela na ba tontines na yo.",
  "Confirmer": "Kondimisa",
  "Rejeter avec motif": "Koboya elongo na ntina",
  "Motif de rejet": "Ntina ya koboya",
  "Obligatoire si rejet": "Esengeli soki oboyi",
  "Indiquez un motif avant de rejeter la déclaration.": "Komá ntina liboso ya koboya lisakola.",
  "Cotisation confirmée. L’écriture comptable est créée automatiquement.": "Cotisation endimami. Ecriture ya comptabilité esalemi yango moko.",
  "Déclaration rejetée avec motif.": "Lisakola eboyami elongo na ntina.",
  "Demande acceptée : le membre a été ajouté à la tontine.": "Lisengi endimami: mondimi akotisami na tontine.",
  "Demande d’adhésion refusée.": "Lisengi ya kokota eboyami."
});


Object.assign(dictionary, {
  "Connexion | TONTINE PLUS": "Kokota | TONTINE PLUS",
  "Inscription | TONTINE PLUS": "Kokomisa compte | TONTINE PLUS",
  "Récupération du mot de passe | TONTINE PLUS": "Kozongisa mot de passe | TONTINE PLUS",
  "Paramètres | TONTINE PLUS": "Bobongisi | TONTINE PLUS",
  "Authentification renforcée | TONTINE PLUS": "Bondimi ya bokengi makasi | TONTINE PLUS",
  "Vérification du compte | TONTINE PLUS": "Bondimi ya compte | TONTINE PLUS",
  "Vérification en deux étapes | TONTINE PLUS": "Bondimi na ba étapes mibale | TONTINE PLUS",
  "Déclarer une cotisation": "Kosakola cotisation",
  "Calendrier des échéances": "Calendrier ya mikolo ya kofuta",
  "Supervision plateforme": "Botali ya plateforme",
  "Supervision Plateforme": "Botali ya plateforme",
  "Annonces & réclamations": "Mayebisi mpe bambela",
  "Mes tontines": "Ba tontines na ngai",
  "Échéances & Tours": "Mikolo ya kofuta mpe ba tours"
});


Object.assign(dictionary, {
  "Gestion réelle des tontines": "Boyangeli ya solo ya ba tontines",
  "Données lues et modifiées dans Supabase, selon votre rôle dans chaque groupe.": "Ba données etangami mpe ebongisami na Supabase, kolanda mokumba na yo na etuluku moko na moko.",
  "Une réponse d’au moins 5 caractères est obligatoire pour clôturer la réclamation.": "Eyano ya bilembo ata 5 esengeli mpo na kosilisa plainte.",
  "Réclamation prise en charge.": "Lisengi ya plainte ezwami na maboko.",
  "Réponse envoyée au membre et réclamation clôturée.": "Eyano etindami epai ya mondimi mpe plainte ekangami.",
  "Paiement externe": "Kofuta ya libanda",
  "Sans référence": "Référence ezali te",
  "Référence :": "Référence :",
  "Écriture comptable": "Ecriture ya comptabilité",
  "Enregistrement…": "Ezali kobomba…",
  "Aucune tontine où vous êtes président ou trésorier.": "Ozali mokambi to mobombi mbongo te na tontine moko.",
  "Vous devez d’abord rejoindre une tontine active.": "Esengeli liboso okota na tontine oyo ezali kosala.",
  "Montant attendu": "Mbongo oyo esengeli",
  "Déclarer une cotisation": "Kosakola cotisation",
  "Déclarations à vérifier": "Masakola ya kotala",
  "Une cotisation en attente n'est": "Cotisation oyo ezali kozela",
  "affichée comme de l'argent déjà confirmé.": "emonisami lokola mbongo endimami déjà.",
  "Comprendre les 5 statuts d'une cotisation": "Kososola ba statuts 5 ya cotisation",
  "Français · Lingala · Kiswahili · CDF": "Français · Lingala · Swahili · CDF"
});


Object.assign(dictionary, {
  "Nouvelle demande d’adhésion": "Lisengi ya sika ya kokota",
  "Une personne souhaite rejoindre votre tontine.": "Moto moko alingi kokota na tontine na yo.",
  "Votre demande pour rejoindre la tontine a été acceptée.": "Lisengi na yo ya kokota na tontine endimami.",
  "Votre demande pour rejoindre la tontine a été refusée.": "Lisengi na yo ya kokota na tontine eboyami.",
  "Demande refusée": "Lisengi eboyami",
  "Nouvelle cotisation déclarée": "Cotisation ya sika esakolami",
  "Une cotisation attend votre validation.": "Cotisation moko ezali kozela bondimi na yo.",
  "Cotisation confirmée": "Cotisation endimami",
  "Votre cotisation a été confirmée.": "Cotisation na yo endimami.",
  "Cotisation rejetée": "Cotisation eboyami",
  "Votre cotisation a été rejetée.": "Cotisation na yo eboyami.",
  "Nouvelle réclamation": "Plainte ya sika",
  "Votre réclamation a été mise à jour.": "Plainte na yo ebongisami.",
  "Nouvelle annonce": "Nsango ya sika",
  "Une nouvelle annonce a été publiée dans votre tontine.": "Nsango ya sika ebimisami na tontine na yo."
});

Object.assign(dictionary, {
  "Tableau de bord": "Etanda ya botali",
  "Mes tontines": "Ba tontine na ngai",
  "Supervision & Statistiques": "Bolandi mpe mituya"
});


Object.assign(dictionary, {
  "Likelemba & cotisations en RDC": "Likelemba mpe ba cotisations na RDC",
  "Transparence des cotisations": "Polele ya ba cotisations",
  "Suivez les déclarations, les validations et l’ordre des bénéficiaires dans un espace clair.": "Landela masakola, bondimi mpe molongo ya bato bakozwa mbongo na esika moko ya polele.",
  "Entrez un numéro de téléphone valide": "Kotisa numéro ya telefone ya solo",
  "8 caractères minimum": "Bilembo ata 8"
});

const languageDictionaries: Record<AppLanguage, Record<string, string>> = { fr: {}, ln: dictionary, sw: swahiliDictionary, lua: tshilubaDictionary, kg: kikongoDictionary };
function getReverseLanguageDictionary(language: AppLanguage): Record<string, string> {
  return Object.fromEntries(
    Object.entries(languageDictionaries[language]).map(([french, translated]) => [translated, french]),
  );
}
const getLanguage = (): AppLanguage => {
  const saved = typeof window !== "undefined" ? window.localStorage.getItem("tontine-language") : null;
  return saved === "ln" || saved === "sw" || saved === "lua" || saved === "kg" ? saved : "fr";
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

export function translateText(value: string, language: AppLanguage, sourceLanguage: AppLanguage = language === "fr" ? "ln" : "fr") {
  if (!value.trim()) return value;
  const sourceMap = getReverseLanguageDictionary(sourceLanguage);
  const frenchValue = sourceLanguage === "fr" ? value : replaceWithDictionary(value, sourceMap);
  const targetMap = languageDictionaries[language];
  return language === "fr" ? frenchValue : replaceWithDictionary(frenchValue, targetMap);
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
  const previousLanguage = (["ln", "sw", "lua", "kg"].includes(document.documentElement.lang) ? document.documentElement.lang : "fr") as AppLanguage;
  document.documentElement.lang = language;
  const frenchTitle = previousLanguage === "fr" ? document.title : translateText(document.title, "fr", previousLanguage);
  document.title = translateText(frenchTitle, language);
  const description = document.querySelector<HTMLMetaElement>('meta[name="description"]');
  if (description?.content) {
    const frenchDescription = previousLanguage === "fr" ? description.content : translateText(description.content, "fr", previousLanguage);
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
  if (!Number.isFinite(amountCdf)) return currency === "USD" ? "0,00 USD" : "0 CDF";
  if (currency === "USD") {
    const amountUsd = amountCdf / DEFAULT_CDF_PER_USD;
    return `${amountUsd.toLocaleString("fr-FR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} USD`;
  }
  return `${amountCdf.toLocaleString("fr-FR", { maximumFractionDigits: 0 })} CDF`;
}

export function useAppLanguage() {
  const [language, setLanguage] = useState<AppLanguage>("fr");
  useEffect(() => {
    setLanguage(getLanguage());
    const update = (event: Event) => {
      const detail = (event as CustomEvent<AppLanguage>).detail;
      setLanguage(detail === "ln" || detail === "sw" || detail === "lua" || detail === "kg" ? detail : "fr");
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
    const update = (event: Event) => setCurrency((event as CustomEvent<AppCurrency>).detail === "USD" ? "USD" : "CDF");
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

Object.assign(dictionary, {
  "Impossible de charger vos tontines. Réessayer": "Ekoki te kolongola ba tontine na yo. Meká lisusu",
  "Impossible de charger vos tontines. Réessayer.": "Ekoki te kolongola ba tontine na yo. Meká lisusu."
});

Object.assign(dictionary, {
  "La déconnexion a échoué. Réessayez.":"Kobima elongi te. Meka lisusu.",
  "Déconnexion...":"Kobima...", "Espaces de la plateforme":"Bisika ya plateforme"
});

Object.assign(dictionary, {
  "Numéro ou mot de passe incorrect.":"Numéro to password ezali ya solo te.",
  "Votre numéro n’est pas encore vérifié. Terminez la vérification par SMS.":"Numéro na yo endimami naino te. Silisa bondimi na SMS.",
  "Trop de tentatives. Patientez avant de demander un nouveau code.":"Momekano eleki mingi. Zela liboso ya kosenga code ya sika.",
  "Le mot de passe doit contenir au moins 8 caractères.":"Mot de passe esengeli kozala na bilembo ata 8."
});
