"use client";

import { useEffect, useState } from "react";

export type AppLanguage = "fr" | "ln" | "sw";
export type AppCurrency = "CDF" | "USD";
export const DEMO_CDF_PER_USD = 2800;

const dictionary: Record<string, string> = {
  "Espace 1 — Membre":"Esika 1 — Mondimi",
  "Espace 2 — Président & Trésorier":"Esika 2 — Mokambi & Mobombi mbongo",
  "Espace 3 — Admin Général":"Esika 3 — Mokambi monene",
  "Espace 1 : Membre":"Esika 1 : Mondimi",
  "Espace 2 : Président & Trésorier":"Esika 2 : Bakambi",
  "Espace 3 : Admin Général":"Esika 3 : Mokambi monene",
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
  "Double validation obligatoire":"Bondimi mibale esengeli",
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
  "Rejetée":"Eboyami",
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
  "Transparence des cotisations":"Polele ya mbongo ya lisungi",
  "Likelemba & cotisations en RDC":"Likelemba mpe mbongo ya lisungi na RDC",
  "Suivez les déclarations, les validations et l'ordre des bénéficiaires dans un espace clair.":"Landela masakola, bondimi mpe molongo ya bato oyo bazwaka mbongo.",
  "Votre numéro de téléphone sera votre identifiant principal.":"Numéro ya telefone na yo ekozala elembo ya kokota.",
  "Retrouvez vos groupes, cotisations et échéances.":"Zwa lisusu bituluku, mbongo ya lisungi mpe mikolo ya kofuta.",
  "Indiquez votre numéro pour démarrer la récupération du compte.":"Kotisa numéro na yo mpo na kobanda kozongisa compte.",
  "Les deux mots de passe ne correspondent pas.":"Ba mot de passe mibale ekokani te.",
  "Le mot de passe doit contenir au moins 8 caractères.":"Mot de passe esengeli kozala na bilembo ata 8.",
  "Connexion de démonstration : l'authentification sera activée lors de l'intégration du serveur.":"Connexion ya démonstration: authentification ekosalema tango serveur ekokɔtisama.",
  "Inscription de démonstration : aucun compte réel n'a été créé.":"Inscription ya démonstration: compte ya solo esalemi naino te.",
};

const reverseDictionary = Object.fromEntries(Object.entries(dictionary).map(([fr, ln]) => [ln, fr]));
const getLanguage = (): AppLanguage => { if (typeof window === "undefined") return "fr"; const saved = window.localStorage.getItem("tontine-language"); return saved === "ln" || saved === "sw" ? saved : "fr"; };
const getCurrency = (): AppCurrency => typeof window !== "undefined" && window.localStorage.getItem("tontine-currency") === "USD" ? "USD" : "CDF";

export function translateText(value: string, language: AppLanguage) {
  const clean = value.trim();
  if (!clean) return value;
  const french = reverseDictionary[clean] ?? reverseSwahiliDictionary[clean] ?? clean;
  const translated = language === "fr"
    ? french
    : language === "ln"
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
