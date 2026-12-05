export type TontineSpace = "membre" | "bureau" | "admin";

export type NavigationItem = {
  id: string;
  label: string;
  icon: string;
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
  ],
  admin: [
    { id: "admin-overview", label: "Supervision", icon: "activity" },
  ],
};
