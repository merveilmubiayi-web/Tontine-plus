"use client";

import { useEffect, useState } from "react";
import { Bell, Menu } from "lucide-react";
import { getSupabaseBrowserClient } from "../../lib/supabase/client";
import { spaceNavigationConfig, type TontineSpace } from "../navigation/navigation-config";
import { applyLanguageToDocument, observeLanguageChanges, setAppCurrency, type AppCurrency, type AppLanguage } from "../../lib/preferences";

declare global {
  interface Window {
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

type NotificationRow = { id: string; title: string; body: string; type: string; created_at: string; read_at: string | null };

export function Header() {
  const [space, setSpace] = useState<TontineSpace>("membre");
  const [view, setView] = useState("accueil");
  const [language, setLanguage] = useState<AppLanguage>("fr");
  const [currency, setCurrency] = useState<AppCurrency>("CDF");
  const [notifications, setNotifications] = useState<NotificationRow[]>([]);
  const [notificationsOpen, setNotificationsOpen] = useState(false);

  useEffect(() => {
    let mounted = true;
    const supabase = getSupabaseBrowserClient();
    let notificationsChannel: ReturnType<typeof supabase.channel> | null = null;
    let notificationsChannelUserId: string | null = null;

    const loadNotifications = async () => {
      const { data: auth, error: authError } = await supabase.auth.getUser();
      if (authError || !auth.user) {
        if (mounted) setNotifications([]);
        if (notificationsChannel) {
          void supabase.removeChannel(notificationsChannel);
          notificationsChannel = null;
          notificationsChannelUserId = null;
        }
        return;
      }
      const { data, error } = await supabase.from("notifications")
        .select("id,title,body,type,created_at,read_at")
        .eq("user_id", auth.user.id)
        .order("created_at", { ascending: false })
        .limit(30);
      if (!error && mounted) setNotifications((data ?? []) as NotificationRow[]);

      if (notificationsChannelUserId !== auth.user.id) {
        if (notificationsChannel) void supabase.removeChannel(notificationsChannel);
        notificationsChannelUserId = auth.user.id;
        notificationsChannel = supabase
          .channel(`notifications:${auth.user.id}`)
          .on("postgres_changes", {
            event: "*",
            schema: "public",
            table: "notifications",
            filter: `user_id=eq.${auth.user.id}`,
          }, () => {
            void loadNotifications();
          })
          .subscribe();
      }
    };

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
    const onNotificationsUpdated = () => { void loadNotifications(); };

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
    window.addEventListener("tontine:notifications-updated", onNotificationsUpdated);

    const { data: authListener } = supabase.auth.onAuthStateChange(() => {
      void loadNotifications();
    });
    void loadNotifications();

    return () => {
      mounted = false;
      window.removeEventListener("tontine:navigation-change", onNavigation);
      window.removeEventListener("tontine:language-change", onLanguageChange);
      window.removeEventListener("tontine:currency-change", onCurrencyChange);
      window.removeEventListener("tontine:notifications-updated", onNotificationsUpdated);
      authListener.subscription.unsubscribe();
      if (notificationsChannel) void supabase.removeChannel(notificationsChannel);
    };
  }, []);

  const config = spaceNavigationConfig[space];
  const unreadCount = notifications.filter((item) => !item.read_at).length;
  const markNotificationRead = async (item: NotificationRow) => {
    if (item.read_at) return;
    const readAt = new Date().toISOString();
    const { error } = await getSupabaseBrowserClient().from("notifications").update({ read_at: readAt }).eq("id", item.id);
    if (!error) setNotifications((current) => current.map((entry) => entry.id === item.id ? { ...entry, read_at: readAt } : entry));
  };
  return (
    <header className="relative z-30 flex shrink-0 items-center justify-between gap-2 border-b border-slate-200/80 bg-white/95 px-4 py-3 backdrop-blur-md no-print">
      <div className="flex min-w-0 items-center gap-2.5">
        <button type="button" aria-label="Ouvrir le menu" onClick={() => window.toggleSidebar?.(true)} className="rounded-xl bg-slate-100 p-2 text-slate-700 hover:bg-slate-200 lg:hidden"><Menu className="h-5 w-5"/></button>
        <div className="min-w-0"><div className="flex items-center gap-2"><span id="header-space-badge" className={config.badgeClassName}>{config.badge}</span><span id="header-lang-label" className="hidden text-[10px] font-semibold text-slate-400 sm:inline">{language.toUpperCase()}</span></div><h1 id="header-page-title" className="mt-0.5 truncate text-sm font-extrabold text-slate-900 sm:text-base">{pageTitles[view] ?? config.pageTitle}</h1></div>
      </div>
      <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
        <label className="sr-only" htmlFor="lang-select">Langue</label>
        <select id="lang-select" aria-label="Langue" value={language} onChange={(event) => { const next = event.target.value as AppLanguage; setLanguage(next); applyLanguageToDocument(next); window.changeLanguage?.(next); }} className="rounded-full border border-slate-200 bg-slate-100 px-2 py-1.5 text-xs font-bold text-slate-700 focus:outline-none"><option value="fr">FR</option><option value="ln">LIN</option><option value="sw">SW</option></select>
        <label className="sr-only" htmlFor="currency-select">Devise</label>
        <select id="currency-select" aria-label="Devise" value={currency} onChange={(event) => { const next = event.target.value as AppCurrency; setCurrency(next); setAppCurrency(next); window.changeCurrency?.(next); }} className="rounded-full border border-emerald-200 bg-emerald-50 px-2 py-1.5 text-xs font-bold text-emerald-800 focus:outline-none"><option value="CDF">CDF</option><option value="USD">USD</option></select>
        <div className="relative">
          <button type="button" aria-label="Notifications" aria-expanded={notificationsOpen} onClick={() => setNotificationsOpen((open) => !open)} className="relative rounded-full bg-slate-100 p-2 text-slate-700 transition-colors hover:bg-slate-200"><Bell className="h-4 w-4 sm:h-5 sm:w-5"/>{unreadCount > 0 && <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full border-2 border-white bg-amber-500 px-1 text-[9px] font-bold text-white">{unreadCount}</span>}</button>
          {notificationsOpen && <div className="absolute right-0 top-12 z-50 w-80 max-w-[calc(100vw-2rem)] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3"><p className="text-xs font-extrabold text-slate-900">Notifications réelles</p><span className="text-[10px] text-slate-500">{unreadCount} non lue(s)</span></div>
            <div className="max-h-80 overflow-y-auto">{notifications.length === 0 ? <p className="p-4 text-xs text-slate-500">Aucune notification enregistrée.</p> : notifications.map((item) => <button key={item.id} type="button" onClick={() => void markNotificationRead(item)} className={item.read_at ? "block w-full border-b border-slate-50 px-4 py-3 text-left hover:bg-slate-50" : "block w-full border-b border-slate-50 bg-amber-50/60 px-4 py-3 text-left hover:bg-amber-50"}><p className="text-xs font-bold text-slate-800">{item.title}</p><p className="mt-1 text-[11px] leading-relaxed text-slate-600">{item.body}</p><p className="mt-1 text-[9px] text-slate-400">{new Date(item.created_at).toLocaleString("fr-FR")}</p></button>)}</div>
          </div>}
        </div>
      </div>
    </header>
  );
}
