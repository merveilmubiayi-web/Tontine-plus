export type TontineSpace = "membre" | "bureau" | "admin";

export type NavigationItem = {
  id: string;
  label: string;
  icon: string;
};

type SpaceNavigationConfig = {
  badge: string;
  badgeClassName: string;
  sidebarTitle: string;
  pageTitle: string;
  sidebarItems: NavigationItem[];
};

export const spaceNavigationConfig: Record<TontineSpace, SpaceNavigationConfig> = {
  membre: {
    badge: "Espace 1 : Membre",
    badgeClassName: "text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800",
    sidebarTitle: "Navigation Membre",
    pageTitle: "Tableau de bord",
    sidebarItems: [
      { id: "accueil", label: "Tableau de bord", icon: "home" },
      { id: "tontines", label: "Mes tontines", icon: "layers" },
      { id: "cotiser", label: "Déclarer & Reçus", icon: "file-check-2" },
      { id: "echeances", label: "Échéances & Tours", icon: "calendar-days" },
      { id: "membres", label: "Membres & Réclamations", icon: "users" },
    ],
  },
  bureau: {
    badge: "Espace 2 : Président & Trésorier",
    badgeClassName: "text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-full bg-amber-100 text-amber-800",
    sidebarTitle: "Gestion de Groupe",
    pageTitle: "Espace Président",
    sidebarItems: [
      { id: "bureau-overview", label: "Vue Président", icon: "crown" },
      { id: "bureau-tresorier", label: "Volet Trésorier", icon: "wallet" },
      { id: "bureau-sensible", label: "Opérations sensibles", icon: "lock" },
      { id: "bureau-community", label: "Annonces & réclamations", icon: "users" },
    ],
  },
  admin: {
    badge: "Espace 3 : Admin Général",
    badgeClassName: "text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-full bg-slate-800 text-amber-300",
    sidebarTitle: "Supervision Globale",
    pageTitle: "Supervision Plateforme",
    sidebarItems: [
      { id: "admin-overview", label: "Supervision & Statistiques", icon: "activity" },
      { id: "admin-users", label: "Utilisateurs", icon: "users" },
      { id: "admin-groups", label: "Groupes", icon: "layers" },
      { id: "admin-claims", label: "Réclamations", icon: "file-check-2" },
      { id: "admin-audit", label: "Journal d’audit", icon: "activity" },
      { id: "admin-settings", label: "Paramètres", icon: "sliders" },
    ],
  },
};

export const bottomNavigationBySpace: Record<TontineSpace, NavigationItem[]> = {
  membre: [
    { id: "accueil", label: "Accueil", icon: "house" },
    { id: "tontines", label: "Tontines", icon: "layers" },
    { id: "cotiser", label: "Cotiser", icon: "wallet" },
    { id: "echeances", label: "Tours", icon: "calendar-days" },
    { id: "membres", label: "Membres", icon: "users" },
  ],
  bureau: [
    { id: "bureau-overview", label: "Accueil", icon: "layout-dashboard" },
    { id: "bureau-tresorier", label: "Trésorerie", icon: "wallet" },
    { id: "bureau-sensible", label: "Opérations", icon: "shield-check" },
    { id: "bureau-community", label: "Annonces", icon: "megaphone" },
  ],
  admin: [
    { id: "admin-overview", label: "Supervision", icon: "activity" },
    { id: "admin-users", label: "Utilisateurs", icon: "users" },
    { id: "admin-groups", label: "Groupes", icon: "layers" },
    { id: "admin-claims", label: "Réclamations", icon: "file-check-2" },
  ],
};
