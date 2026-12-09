"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Activity, CalendarDays, Crown, FileCheck2, Home, Layers, LockKeyhole, LogOut,
  Settings, ShieldCheck, SlidersHorizontal, UserRound, Wallet, Users, X,
  type LucideIcon,
} from "lucide-react";
import { spaceNavigationConfig, type TontineSpace } from "../navigation/navigation-config";
import { useAppCurrency } from "../../lib/preferences";
import { getSupabaseBrowserClient } from "../../lib/supabase/client";

declare global {
  interface Window {
    switchSpace?: (space: string, view: string) => void;
    switchSubView?: (space: string, view: string) => void;
    toggleSidebar?: (open: boolean) => void;
  }
}

const icons: Record<string, LucideIcon> = {
  home: Home, house: Home, layers: Layers, "file-check-2": FileCheck2,
  "calendar-days": CalendarDays, users: Users, crown: Crown, wallet: Wallet,
  lock: LockKeyhole, activity: Activity, "shield-check": ShieldCheck,
  sliders: SlidersHorizontal, user: UserRound,
};

export function Sidebar() {
  const currency = useAppCurrency();
  const router = useRouter();
  const [loggingOut, setLoggingOut] = useState(false);
  const [language, setLanguage] = useState("fr");
  const [profileName, setProfileName] = useState("Compte connecté");
  const [space, setSpace] = useState<TontineSpace>("membre");
  const [view, setView] = useState("accueil");
  const [platformAdminAllowed, setPlatformAdminAllowed] = useState(false);

  useEffect(() => {
    const savedLanguage = window.localStorage.getItem("tontine-language");
    setLanguage(savedLanguage === "ln" || savedLanguage === "sw" ? savedLanguage : "fr");
    let mounted = true;
    const supabase = getSupabaseBrowserClient();
    const loadProfile = async () => {
      const { data: auth } = await supabase.auth.getUser();
      if (!auth.user) return;
      const { data: profile } = await supabase.from("profiles").select("display_name").eq("id", auth.user.id).maybeSingle();
      if (mounted) setProfileName(profile?.display_name || auth.user.phone || "Compte connecté");
    };
    const loadPlatformAdminAccess = async () => {
      try {
        const { data } = await supabase.auth.getSession();
        if (!data.session) {
          if (mounted) setPlatformAdminAllowed(false);
          return;
        }
        const response = await fetch("/api/platform-admin/access", {
          headers: { Authorization: `Bearer ${data.session.access_token}` },
          cache: "no-store",
        });
        const result = response.ok ? (await response.json()) as { authorized?: unknown } : null;
        if (mounted) setPlatformAdminAllowed(result?.authorized === true);
      } catch {
        if (mounted) setPlatformAdminAllowed(false);
      }
    };
    void loadProfile();
    void loadPlatformAdminAccess();
    const { data: authListener } = supabase.auth.onAuthStateChange(() => {
      // Defer auth-dependent calls until Supabase releases its internal auth lock.
      window.setTimeout(() => {
        void loadProfile();
        void loadPlatformAdminAccess();
      }, 0);
    });
    const onLanguageChange = (event: Event) => {
      const value = (event as CustomEvent<string>).detail;
      setLanguage(value === "ln" || value === "sw" ? value : "fr");
    };
    window.addEventListener("tontine:language-change", onLanguageChange);
    const onNavigation = (event: Event) => {
      const detail = (event as CustomEvent<{ space: TontineSpace; view: string }>).detail;
      if (detail?.space) setSpace(detail.space);
      if (detail?.view) setView(detail.view);
    };
    window.addEventListener("tontine:navigation-change", onNavigation);
    return () => {
      window.removeEventListener("tontine:navigation-change", onNavigation);
      window.removeEventListener("tontine:language-change", onLanguageChange);
      mounted = false;
      authListener.subscription.unsubscribe();
    };
  }, []);

  const handleLogout = async () => {
    if (loggingOut) return;
    setLoggingOut(true);
    try {
      const { error } = await getSupabaseBrowserClient().auth.signOut();
      if (error) throw error;
      window.localStorage.removeItem("tontine-current-space");
      window.localStorage.removeItem("tontine-current-view");
      router.replace("/connexion");
      router.refresh();
    } catch (error) {
      console.error("Erreur lors de la déconnexion :", error);
      window.alert(language === "ln" ? "Déconnexion elongi te. Meka lisusu." : language === "sw" ? "Kuondoka kumeshindikana. Jaribu tena." : "La déconnexion a échoué. Réessayez.");
      setLoggingOut(false);
    }
  };

  const navigate = (nextSpace: TontineSpace, nextView: string) => {
    window.switchSpace?.(nextSpace, nextView);
    window.toggleSidebar?.(false);
  };

  return (
    <aside id="main-sidebar" className="fixed left-0 top-0 z-50 flex h-dvh w-72 -translate-x-full shrink-0 flex-col justify-between bg-emerald-950 text-white transition-transform duration-300 lg:sticky lg:h-dvh lg:z-20 lg:translate-x-0 no-print">
      <div className="min-h-0 flex-1 space-y-5 overflow-y-auto overscroll-contain p-4">
        <div className="flex items-center justify-between">
          <button type="button" onClick={() => navigate("membre", "accueil")} className="flex items-center gap-2.5 text-left">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-emerald-700/60 bg-emerald-700 text-2xl font-black text-amber-300">+</span>
            <span><span className="block text-lg font-extrabold tracking-tight">Tontine<span className="text-amber-400">+</span></span><span className="-mt-1 block text-[10px] font-medium text-emerald-300/80">Likelemba & cotisations RDC</span></span>
          </button>
          <button type="button" aria-label="Fermer le menu" onClick={() => window.toggleSidebar?.(false)} className="rounded-lg bg-emerald-900 p-1.5 text-emerald-200 hover:text-white lg:hidden"><X className="h-5 w-5"/></button>
        </div>

        <div className="space-y-1.5">
          <p className="px-2 text-[10px] font-bold uppercase tracking-wider text-emerald-400">Espaces de la plateforme</p>
          {([
            { id: "membre", label: "Espace 1 — Membre", view: "accueil", icon: UserRound },
            { id: "bureau", label: "Espace 2 — Président & Trésorier", view: "bureau-overview", icon: ShieldCheck },
            { id: "admin", label: "Espace 3 — Admin Général", view: "admin-overview", icon: SlidersHorizontal },
          ] as const).filter((item) => item.id !== "admin" || platformAdminAllowed).map((item) => {
            const Icon = item.icon;
            const active = space === item.id;
            return <button key={item.id} id={`space-btn-${item.id}`} type="button" aria-current={active ? "page" : undefined} onClick={() => navigate(item.id, item.view)} className={active ? "flex w-full items-center gap-2.5 rounded-xl bg-emerald-600 px-3 py-2.5 text-left text-xs font-bold text-white shadow-sm" : "flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-xs font-semibold text-emerald-100 transition-all hover:bg-emerald-900/80"}>
              <Icon className="h-4 w-4 shrink-0 text-amber-300"/><span>{item.label}</span>
            </button>;
          })}
        </div>

        { (space !== "admin" || platformAdminAllowed) && (
        <div className="space-y-1 border-t border-emerald-800/70 pt-3">
          <p className="mb-1.5 px-2 text-[10px] font-bold uppercase tracking-wider text-emerald-400">{spaceNavigationConfig[space].sidebarTitle}</p>
          {spaceNavigationConfig[space].sidebarItems.map((item) => {
            const Icon = icons[item.icon] ?? Home;
            const active = view === item.id;
            return <button key={item.id} type="button" aria-current={active ? "page" : undefined} onClick={() => { window.switchSubView?.(space, item.id); window.toggleSidebar?.(false); }} className={active ? "flex w-full items-center gap-2.5 rounded-lg bg-emerald-900 px-3 py-2 text-left text-xs font-semibold text-amber-300" : "flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-semibold text-emerald-100/80 hover:bg-emerald-900/50"}>
              <Icon className="h-4 w-4"/><span>{item.label}</span>
            </button>;
          })}
        </div>
        )}
      </div>

      <div className="shrink-0 space-y-3 border-t border-emerald-800/70 bg-emerald-950/90 p-4">
        <div className="flex items-center justify-between gap-2 rounded-2xl border border-emerald-800 bg-emerald-900/70 p-2.5">
          <div className="min-w-0"><p className="truncate text-xs font-bold text-white">{profileName}</p><p className="truncate text-[10px] text-emerald-300">Compte connecté</p></div>
        </div>
        <button type="button" onClick={() => { router.push("/parametres"); window.toggleSidebar?.(false); }} className="flex w-full items-center gap-2 rounded-xl border border-emerald-700/70 bg-emerald-900/60 px-3 py-2.5 text-left text-xs font-bold text-emerald-100 transition-colors hover:bg-emerald-800">
          <Settings className="h-4 w-4 text-amber-300" />
          {language === "ln" ? "Paramètres" : language === "sw" ? "Mipangilio" : "Paramètres"}
        </button>
        <div className="flex items-center justify-between px-1 text-[11px] text-emerald-300/80"><span>Devise : {currency}</span><button type="button" onClick={() => navigate("membre", "tontines")} className="font-bold text-amber-300 hover:underline">Code invitation</button></div>
        <button type="button" onClick={handleLogout} disabled={loggingOut} className="flex w-full items-center justify-center gap-2 rounded-xl border border-red-400/30 bg-red-500/10 px-3 py-2.5 text-xs font-bold text-red-200 transition-colors hover:bg-red-500/20 disabled:cursor-wait disabled:opacity-60">
          <LogOut className="h-4 w-4" />
          {loggingOut ? (language === "ln" ? "Kobima..." : language === "sw" ? "Inatoka..." : "Déconnexion...") : language === "ln" ? "Kobima" : language === "sw" ? "Toka" : "Déconnexion"}
        </button>
      </div>
    </aside>
  );
}
