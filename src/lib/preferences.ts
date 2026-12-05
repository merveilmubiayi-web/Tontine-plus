"use client";

import { useEffect, useState } from "react";

export type AppLanguage = "fr" | "ln" | "sw";
export type AppCurrency = "CDF" | "USD";
export const DEMO_CDF_PER_USD = 2800;

const dictionary: Record<string, string> = {
  "Espace de la plateforme":"Esika ya plateforme",
  "Espaces de la plateforme":"Bisika ya plateforme",
  "Espace 1 — Membre":"Esika 1 — Mondimi",
  "Espace 2 — Président & Trésorier":"Esika 2 — Mokambi & Mobombi mbongo",
  "Espace 3 — Admin Général":"Esika 3 — Mokambi monene",
  "Tableau de bord":"Etanda ya botali",
  "Mes tontines":"Ba tontine na ngai",
  "Déclarer une cotisation":"Kosakola mbongo ya lisungi",
  "Déclarer & Reçus":"Kosakola & ba récépissés",
  "Échéances & Tours":"Mikolo ya kofuta & ba tours",
  "Membres & Réclamations":"Bandimi & mbela",
  "Accueil":"Ndako",
  "Tontines":"Ba tontine",
  "Cotiser":"Kofuta",
  "Tours":"Ba tours",
  "Membres":"Bandimi",
  "Navigation Membre":"Nzela ya mondimi",
  "Gestion de Groupe":"Boyangeli ya etuluku",
  "Supervision Globale":"Bolandi ya mobimba",
  "Vue Président":"Botali ya mokambi",
  "Volet Trésorier":"Mosala ya mobombi mbongo",
  "Trésorerie":"Mbongo ya etuluku",
  "Opérations sensibles":"Misala ya ntina mingi",
  "Gérer les groupes":"Boyangeli ba etuluku",
  "Gestion des groupes":"Boyangeli ya bituluku",
  "Groupes actifs":"Bituluku oyo ezali kosala",
  "Membres à relancer":"Bandimi ya kokundwela",
  "Contrôle des cotisations":"Botali ya kofuta",
  "Confirmer":"Kondimisa",
  "Rejeter":"Koboya",
  "Double validation obligatoire":"Bondimi mibale ezali obligatoire",
  "Administration générale":"Boyangeli monene",
  "Supervision de TONTINE PLUS":"Bolandi ya TONTINE PLUS",
  "Vue globale":"Botali ya mobimba",
  "Utilisateurs":"Basaleli",
  "Groupes":"Bituluku",
  "Réclamations":"Bambela",
  "Journal d'audit":"Registre ya botali",
  "Paramètres":"Bobongisi",
  "Tous":"Nyonso",
  "Créer une tontine":"Kosala tontine",
  "Rejoindre une tontine":"Kokota na tontine",
  "Détails et tours":"Makambo ya sikisiki mpe ba tours",
  "Montant versé (CDF)":"Mbongo efutami (CDF)",
  "Référence de transaction":"Référence ya transaction",
  "Envoyer la déclaration":"Kotinda lisakola",
  "Déclaration enregistrée dans cette démonstration.":"Lisakola ekomami na démonstration oyo.",
  "Annuaire des membres":"Liste ya bandimi",
  "Nouvelle réclamation":"Mbela ya sika",
  "Objet de la réclamation":"Motó ya mbela",
  "Décrivez votre problème...":"Limbolá mokakatano na yo...",
  "Envoyer":"Kotinda",
  "Mes réclamations":"Bambela na ngai",
  "Membre actif":"Mondimi oyo azali kosala",
  "En retard":"Na retard",
  "Confirmée":"Endimami",
  "Rejetée":"Eboyi",
  "Déclarée":"Esakolami",
  "En attente de validation":"Ezali kozela bondimi",
  "Français":"Lingala",
  "Devise :":"Mbongo :",
  "Code invitation":"Code ya libyangi",
  "Profil / Démo":"Profil / Démo",
  "Notifications":"Mayebisi",
  "Montant attendu":"Mbongo oyo esengeli",
  "Bénéficiaire":"Mopesi ya litomba",
  "Calendrier des échéances":"Manaka ya mikolo ya kofuta",
  "Espace Responsable":"Esika ya mokambi",
  "Espace Président":"Esika ya mokambi",
  "Espace Trésorier":"Esika ya mobombi mbongo",
  "Rechercher":"Koluka",
  "Enregistrer":"Kobomba",
  "Annuler":"Kolongola",
  "Fermer":"Kokanga",
  "Statut":"Etat",
  "Date":"Mokolo",
  "Montant":"Mbongo",
  "Actions":"Misala",
  "Créer un compte":"Kosala compte",
  "Connectez-vous":"Kota na compte",
  "Numéro de téléphone":"Numéro ya telefone",
  "Mot de passe":"Mot de passe",
  "Confirmer le mot de passe":"Kondimisa mot de passe",
  "Adresse e-mail (facultatif)":"Adresse e-mail (soki olingi)",
  "Se connecter":"Kokota",
  "Créer mon compte":"Kosala compte na ngai",
  "Vous avez déjà un compte ?":"Ozali déjà na compte ?",
  "Vous n'avez pas encore de compte ?":"Ozali naino na compte te ?",
  "Mot de passe oublié ?":"Obosani mot de passe ?",
  "Retour à l'application":"Kozonga na application",
  "Bon retour":"Boyei malamu lisusu",
  "Rejoignez TONTINE PLUS":"Yaka na TONTINE PLUS",
  "Connexion de démonstration : l'authentification sera activée lors de l'intégration du serveur.":"Connexion ya démonstration: authentification ekosalema tango serveur ekokɔtisama.",
  "Inscription de démonstration : aucun compte réel n'a été créé.":"Inscription ya démonstration: compte ya solo esalemi naino te.",
};

const swahiliDictionary: Record<string, string> = {
  "Espace de la plateforme":"Eneo la jukwaa",
  "Espaces de la plateforme":"Maeneo ya jukwaa",
  "Espace 1 — Membre":"Eneo 1 — Mwanachama",
  "Espace 2 — Président & Trésorier":"Eneo 2 — Mwenyekiti na Mweka Hazina",
  "Espace 3 — Admin Général":"Eneo 3 — Msimamizi Mkuu",
  "Tableau de bord":"Dashibodi",
  "Mes tontines":"Tontine zangu",
  "Déclarer une cotisation":"Wasilisha mchango",
  "Déclarer & Reçus":"Michango na risiti",
  "Échéances & Tours":"Tarehe za malipo na zamu",
  "Membres & Réclamations":"Wanachama na malalamiko",
  "Accueil":"Nyumbani",
  "Tontines":"Tontine",
  "Cotiser":"Changia",
  "Tours":"Zamu",
  "Membres":"Wanachama",
  "Navigation Membre":"Menyu ya mwanachama",
  "Gestion de Groupe":"Usimamizi wa kikundi",
  "Supervision Globale":"Usimamizi wa jumla",
  "Vue Président":"Muhtasari wa mwenyekiti",
  "Volet Trésorier":"Sehemu ya mweka hazina",
  "Trésorerie":"Hazina",
  "Opérations sensibles":"Shughuli nyeti",
  "Gérer les groupes":"Simamia vikundi",
  "Gestion des groupes":"Usimamizi wa vikundi",
  "Groupes actifs":"Vikundi vinavyotumika",
  "Membres à relancer":"Wanachama wa kukumbushwa",
  "Contrôle des cotisations":"Ukaguzi wa michango",
  "Confirmer":"Thibitisha",
  "Rejeter":"Kataa",
  "Double validation obligatoire":"Uthibitisho wa viongozi wawili unahitajika",
  "Administration générale":"Usimamizi mkuu",
  "Supervision de TONTINE PLUS":"Usimamizi wa TONTINE PLUS",
  "Vue globale":"Muhtasari wa jumla",
  "Utilisateurs":"Watumiaji",
  "Groupes":"Vikundi",
  "Réclamations":"Malalamiko",
  "Journal d'audit":"Rekodi ya ukaguzi",
  "Paramètres":"Mipangilio",
  "Tous":"Zote",
  "Créer une tontine":"Unda tontine",
  "Rejoindre une tontine":"Jiunge na tontine",
  "Détails et tours":"Maelezo na zamu",
  "Montant versé (CDF)":"Kiasi kilicholipwa (CDF)",
  "Référence de transaction":"Nambari ya muamala",
  "Envoyer la déclaration":"Tuma taarifa",
  "Annuaire des membres":"Orodha ya wanachama",
  "Nouvelle réclamation":"Malalamiko mapya",
  "Objet de la réclamation":"Mada ya malalamiko",
  "Envoyer":"Tuma",
  "Mes réclamations":"Malalamiko yangu",
  "Membre actif":"Mwanachama hai",
  "En retard":"Imechelewa",
  "Confirmée":"Imethibitishwa",
  "Rejetée":"Imekataliwa",
  "Déclarée":"Imewasilishwa",
  "En attente de validation":"Inasubiri uthibitisho",
  "Français":"Kifaransa",
  "Devise :":"Sarafu:",
  "Code invitation":"Msimbo wa mwaliko",
  "Profil / Démo":"Wasifu",
  "Notifications":"Arifa",
  "Montant attendu":"Kiasi kinachotarajiwa",
  "Bénéficiaire":"Mnufaika",
  "Calendrier des échéances":"Kalenda ya malipo",
  "Espace Responsable":"Eneo la msimamizi",
  "Espace Président":"Eneo la mwenyekiti",
  "Espace Trésorier":"Eneo la mweka hazina",
  "Rechercher":"Tafuta",
  "Enregistrer":"Hifadhi",
  "Annuler":"Ghairi",
  "Fermer":"Funga",
  "Statut":"Hali",
  "Date":"Tarehe",
  "Montant":"Kiasi",
  "Actions":"Vitendo",
  "Créer un compte":"Fungua akaunti",
  "Connectez-vous":"Ingia",
  "Numéro de téléphone":"Nambari ya simu",
  "Mot de passe":"Nenosiri",
  "Confirmer le mot de passe":"Thibitisha nenosiri",
  "Adresse e-mail (facultatif)":"Barua pepe (si lazima)",
  "Se connecter":"Ingia",
  "Créer mon compte":"Fungua akaunti yangu",
  "Vous avez déjà un compte ?":"Tayari una akaunti?",
  "Vous n'avez pas encore de compte ?":"Bado huna akaunti?",
  "Mot de passe oublié ?":"Umesahau nenosiri?",
  "Retour à l'application":"Rudi kwenye programu",
  "Bon retour":"Karibu tena",
  "Rejoignez TONTINE PLUS":"Jiunge na TONTINE PLUS",
  "Transparence des cotisations":"Uwazi wa michango",
  "Likelemba & cotisations en RDC":"Likelemba na michango nchini DRC",
  "Aucune cotisation":"Hakuna mchango",
  "Aucune cotisation déclarée en attente de vérification.":"Hakuna mchango uliowasilishwa unaosubiri ukaguzi."
};

const reverseDictionary = Object.fromEntries(Object.entries(dictionary).map(([fr, ln]) => [ln, fr]));\nconst reverseSwahiliDictionary = Object.fromEntries(Object.entries(swahiliDictionary).map(([fr, sw]) => [sw, fr]));
const getLanguage = (): AppLanguage => { if (typeof window === "undefined") return "fr"; const saved = window.localStorage.getItem("tontine-language"); return saved === "ln" || saved === "sw" ? saved : "fr"; };
const getCurrency = (): AppCurrency => typeof window !== "undefined" && window.localStorage.getItem("tontine-currency") === "USD" ? "USD" : "CDF";

export function translateText(value: string, language: AppLanguage) {
  const clean = value.trim();
  if (!clean) return value;
  const translated = language === "ln" ? (dictionary[clean] ?? reverseSwahiliDictionary[clean]) : language === "sw" ? (swahiliDictionary[clean] ?? reverseSwahiliDictionary[clean] ?? reverseDictionary[clean]) : (reverseDictionary[clean] ?? reverseSwahiliDictionary[clean]);
  return translated ? value.replace(clean, translated) : value;
}

export function applyLanguageToDocument(language: AppLanguage) {
  if (typeof document === "undefined") return;
  document.documentElement.lang = language;
  const walk = (root: ParentNode) => {
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    let node: Node | null;
    while ((node = walker.nextNode())) {
      if (node.parentElement?.closest("script,style,svg,[data-no-translate]")) continue;
      const current = node.nodeValue ?? "";
      const next = translateText(current, language);
      if (next !== current) node.nodeValue = next;
    }
    root.querySelectorAll<HTMLElement>("input[placeholder],textarea[placeholder],button[aria-label],*[title],label[for]").forEach((el) => {
      for (const attr of ["placeholder", "aria-label", "title"]) {
        const value = el.getAttribute(attr);
        if (value) el.setAttribute(attr, translateText(value, language));
      }
    });
  };
  walk(document.body);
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
        const node = record.target as Text;
        const next = translateText(node.nodeValue ?? "", language);
        if (next !== node.nodeValue) node.nodeValue = next;
      }
      record.addedNodes.forEach((node) => {
        if (node.nodeType === Node.TEXT_NODE) {
          const next = translateText(node.nodeValue ?? "", language);
          if (next !== node.nodeValue) node.nodeValue = next;
        } else if (node instanceof HTMLElement) {
          const walker = document.createTreeWalker(node, NodeFilter.SHOW_TEXT);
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
  const formatted = amount.toLocaleString("fr-FR", { maximumFractionDigits: currency === "USD" ? 2 : 0 });
  return currency === "USD" ? `$${formatted} USD` : `${formatted} CDF`;
}

export function useAppCurrency() {
  const [currency, setCurrency] = useState<AppCurrency>("CDF");
  useEffect(() => {
    setCurrency(getCurrency());
    const update = (event: Event) => { const detail = (event as CustomEvent<AppCurrency | { currency?: AppCurrency }>).detail; setCurrency(typeof detail === "string" ? detail : detail?.currency ?? getCurrency()); };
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
