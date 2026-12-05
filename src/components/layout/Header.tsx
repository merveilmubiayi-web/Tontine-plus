"use client";

import { useEffect, useState } from "react";
import { Bell, Menu } from "lucide-react";
import { spaceNavigationConfig, type TontineSpace } from "../navigation/navigation-config";
import { applyLanguageToDocument, observeLanguageChanges, setAppCurrency, type AppCurrency, type AppLanguage } from "../../lib/preferences";

declare global {
  interface Window {
    openModal?: (id: string) => void;
    toggleSidebar?: (open: boolean) => void;
    changeLanguage?: (language: string) => void;
    changeCurrency?: (currency: string) => void;
  }
}

const pageTitles: Record<string, string> = {
  accueil: "Tableau de bord", tontines: "Mes tontines", cotiser: "Déclarer une cotisation",
  echeances: "Calendrier des échéances", membres: "Membres & réclamations",
  "bureau-overview": "Espace Président", "bureau-tresorier": "Volet Trésorier",
  "bureau-sensible": "Opérations sensibles", "bureau-community": "Annonces & réclamations",
  "admin-overview": "Supervision plateforme", "admin-users": "Utilisateurs", "admin-groups": "Groupes",
  "admin-claims": "Réclamations", "admin-audit": "Journal d’audit", "admin-settings": "Paramètres",
};

export function Header() {
  const [space, setSpace] = useState<TontineSpace>("membre");
  const [view, setView] = useState("accueil");
  const [language, setLanguage] = useState<AppLanguage>("fr");
  const [currency, setCurrency] = useState<AppCurrency>("CDF");

  useEffect(() => {
    const onNavigation = (event: Event) => {
      const detail = (event as CustomEvent<{ space: TontineSpace; view: string }>).detail;
      if (detail?.space) setSpace(detail.space);
      if (detail?.view) setView(detail.view);
    };
    const onLanguageChange = (event: Event) => {
      const detail = (event as CustomEvent<AppLanguage>).detail;
      setLanguage(detail === "ln" || detail === "sw" ? detail : "fr");
    };
    const onCurrencyChange = (event: Event) => {
      const detail = (event as CustomEvent<AppCurrency | { currency?: AppCurrency }>).detail;
      setCurrency(typeof detail === "string" ? detail : detail?.currency === "USD" ? "USD" : "CDF");
    };

    const savedLanguage = window.localStorage.getItem("tontine-language");
    const savedCurrency = window.localStorage.getItem("tontine-currency");
    const initialLanguage: AppLanguage = savedLanguage === "ln" || savedLanguage === "sw" ? savedLanguage : "fr";
    setLanguage(initialLanguage);
    setCurrency(savedCurrency === "USD" ? "USD" : "CDF");

    observeLanguageChanges();
    applyLanguageToDocument(initialLanguage);

    window.addEventListener("tontine:navigation-change", onNavigation);
    window.addEventListener("tontine:language-change", onLanguageChange);
    window.addEventListener("tontine:currency-change", onCurrencyChange);

    return () => {
      window.removeEventListener("tontine:navigation-change", onNavigation);
      window.removeEventListener("tontine:language-change", onLanguageChange);
      window.removeEventListener("tontine:currency-change", onCurrencyChange);
    };
  }, []);

  const config = spaceNavigationConfig[space];
  return (
    <header className="sticky top-0 z-30 flex items-center justify-between gap-2 border-b border-slate-200/80 bg-white/95 px-4 py-3 backdrop-blur-md no-print">
      <div className="flex min-w-0 items-center gap-2.5">
        <button type="button" aria-label="Ouvrir le menu" onClick={() => window.toggleSidebar?.(true)} className="rounded-xl bg-slate-100 p-2 text-slate-700 hover:bg-slate-200 lg:hidden"><Menu className="h-5 w-5"/></button>
        <div className="min-w-0"><div className="flex items-center gap-2"><span id="header-space-badge" className={config.badgeClassName}>{config.badge}</span><span id="header-lang-label" className="hidden text-[10px] font-semibold text-slate-400 sm:inline">{language.toUpperCase()}</span></div><h1 id="header-page-title" className="mt-0.5 truncate text-sm font-extrabold text-slate-900 sm:text-base">{pageTitles[view] ?? config.pageTitle}</h1></div>
      </div>
      <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
        <label className="sr-only" htmlFor="lang-select">Langue</label>
        <select id="lang-select" aria-label="Langue" value={language} onChange={(event) => { const next = event.target.value as AppLanguage; setLanguage(next); applyLanguageToDocument(next); window.changeLanguage?.(next); }} className="rounded-full border border-slate-200 bg-slate-100 px-2 py-1.5 text-xs font-bold text-slate-700 focus:outline-none"><option value="fr">FR</option><option value="ln">LIN</option><option value="sw">SW</option></select>
        <label className="sr-only" htmlFor="currency-select">Devise</label>
        <select id="currency-select" aria-label="Devise" value={currency} onChange={(event) => { const next = event.target.value as AppCurrency; setCurrency(next); setAppCurrency(next); window.changeCurrency?.(next); }} className="rounded-full border border-emerald-200 bg-emerald-50 px-2 py-1.5 text-xs font-bold text-emerald-800 focus:outline-none"><option value="CDF">CDF</option><option value="USD">USD</option></select>
        <button type="button" aria-label="Notifications" onClick={() => window.openModal?.("notifications-modal")} className="relative rounded-full bg-slate-100 p-2 text-slate-700 transition-colors hover:bg-slate-200"><Bell className="h-4 w-4 sm:h-5 sm:w-5"/><span id="notif-badge" className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full border-2 border-white bg-amber-500"/></button>
      </div>
    </header>
  );
}
