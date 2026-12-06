"use client";

import { applyLanguageToDocument, setAppCurrency, type AppCurrency, type AppLanguage } from "../lib/preferences";

type Space = "membre" | "bureau" | "admin";

declare global {
  interface Window {
    switchSpace?: (space: Space, view: string) => void;
    switchSubView?: (space: Space, view: string) => void;
    toggleSidebar?: (open: boolean) => void;
    changeLanguage?: (language: AppLanguage) => void;
    changeCurrency?: (currency: AppCurrency) => void;
    initializeTontineLegacy?: () => void;
  }
}

const dispatchNavigation = (space: Space, view: string) => {
  window.localStorage.setItem("tontine-current-space", space);
  window.localStorage.setItem("tontine-current-view", view);
  window.dispatchEvent(new CustomEvent("tontine:navigation-change", { detail: { space, view } }));
};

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
  const next: AppLanguage = language === "ln" ? "ln" : "fr";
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
  dispatchNavigation(space, savedView || defaultView);

  const language: AppLanguage = window.localStorage.getItem("tontine-language") === "ln" ? "ln" : "fr";
  const currency: AppCurrency = window.localStorage.getItem("tontine-currency") === "USD" ? "USD" : "CDF";
  applyLanguageToDocument(language);
  setAppCurrency(currency);
};
