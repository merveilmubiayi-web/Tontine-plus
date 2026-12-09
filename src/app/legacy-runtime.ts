"use client";

import { applyLanguageToDocument, observeLanguageChanges, setAppCurrency, type AppCurrency, type AppLanguage } from "../lib/preferences";

type Space = "membre" | "bureau" | "admin";

declare global {
  interface Window {
    switchSpace?: (space: string, view: string) => void;
    switchSubView?: (space: string, view: string) => void;
    toggleSidebar?: (open: boolean) => void;
    changeLanguage?: (language: string) => void;
    changeCurrency?: (currency: string) => void;
    initializeTontineLegacy?: () => void;
  }
}

const dispatchNavigation = (space: Space, view: string) => {
  window.localStorage.setItem("tontine-current-space", space);
  window.localStorage.setItem("tontine-current-view", view);
  window.dispatchEvent(new CustomEvent("tontine:navigation-change", { detail: { space, view } }));
};

if (typeof window !== "undefined") {
window.switchSpace = (space, view) => {
  if (space !== "membre" && space !== "bureau" && space !== "admin") return;
  dispatchNavigation(space, view);
};

window.switchSubView = (space, view) => {
  if (space !== "membre" && space !== "bureau" && space !== "admin") return;
  dispatchNavigation(space, view);
};

window.toggleSidebar = (open) => {
  const sidebar = document.getElementById("main-sidebar");
  const backdrop = document.getElementById("sidebar-backdrop");
  sidebar?.classList.toggle("-translate-x-full", !open);
  sidebar?.classList.toggle("translate-x-0", open);
  backdrop?.classList.toggle("hidden", !open);
};

window.changeLanguage = (language) => {
  const next: AppLanguage = language === "ln" || language === "sw" || language === "lua" || language === "kg" ? language : "fr";
  window.localStorage.setItem("tontine-language", next);
  applyLanguageToDocument(next);
  window.dispatchEvent(new CustomEvent("tontine:language-change", { detail: next }));
};

window.changeCurrency = (currency) => {
  const next: AppCurrency = currency === "USD" ? "USD" : "CDF";
  window.localStorage.setItem("tontine-currency", next);
  setAppCurrency(next);
  window.dispatchEvent(new CustomEvent("tontine:currency-change", { detail: next }));
};

window.initializeTontineLegacy = () => {
  const savedSpace = window.localStorage.getItem("tontine-current-space");
  const savedView = window.localStorage.getItem("tontine-current-view");
  const space: Space = savedSpace === "bureau" || savedSpace === "admin" ? savedSpace : "membre";
  const defaultView = space === "bureau" ? "bureau-overview" : space === "admin" ? "admin-overview" : "accueil";
  const allowedViews: Record<Space, string[]> = {
    membre: ["accueil", "tontines", "cotiser", "echeances", "membres"],
    bureau: ["bureau-overview", "bureau-tresorier", "bureau-sensible", "bureau-community"],
    admin: ["admin-overview", "admin-users", "admin-groups", "admin-claims", "admin-audit", "admin-settings"],
  };
  const view = savedView && allowedViews[space].includes(savedView) ? savedView : defaultView;
  dispatchNavigation(space, view);

  const savedLanguage = window.localStorage.getItem("tontine-language");
  const language: AppLanguage = savedLanguage === "ln" || savedLanguage === "sw" || savedLanguage === "lua" || savedLanguage === "kg" ? savedLanguage : "fr";
  const currency: AppCurrency = window.localStorage.getItem("tontine-currency") === "USD" ? "USD" : "CDF";
  observeLanguageChanges();
  applyLanguageToDocument(language);
  setAppCurrency(currency);
};

}
