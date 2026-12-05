"use client";

import { useEffect, useState } from "react";
import { Activity, CalendarDays, Home, Layers, Users, Wallet, LayoutDashboard, ShieldCheck, FileCheck2, Megaphone, type LucideIcon } from "lucide-react";
import { bottomNavigationBySpace, type TontineSpace } from "./navigation-config";

declare global {
  interface Window {
    switchSpace?: (space: string, view: string) => void;
    switchSubView?: (space: string, view: string) => void;
  }
}

const icons: Record<string, LucideIcon> = {
  house: Home, layers: Layers, wallet: Wallet, "calendar-days": CalendarDays,
  users: Users, "layout-dashboard": LayoutDashboard, "shield-check": ShieldCheck, activity: Activity, "file-check-2": FileCheck2, megaphone: Megaphone,
};

export function BottomNavigation() {
  const [space, setSpace] = useState<TontineSpace>("membre");
  const [view, setView] = useState("accueil");
  useEffect(() => {
    const onNavigation = (event: Event) => {
      const detail = (event as CustomEvent<{ space: TontineSpace; view: string }>).detail;
      if (detail?.space) setSpace(detail.space);
      if (detail?.view) setView(detail.view);
    };
    window.addEventListener("tontine:navigation-change", onNavigation);
    return () => window.removeEventListener("tontine:navigation-change", onNavigation);
  }, []);
  const items = bottomNavigationBySpace[space];
  return (
    <nav id="bottom-navigation" className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white/95 shadow-[0_-8px_24px_rgba(15,23,42,0.08)] backdrop-blur-lg lg:hidden no-print" aria-label="Navigation principale">
      <div className="mx-auto grid max-w-7xl px-2 pb-[max(env(safe-area-inset-bottom),0.5rem)] pt-2" style={{ gridTemplateColumns: `repeat(${items.length}, minmax(0, 1fr))` }}>
        {items.map((item) => { const Icon = icons[item.icon] ?? Home; const active = view === item.id; return <button key={item.id} type="button" aria-label={item.label} aria-current={active ? "page" : "false"} onClick={() => space === "admin" ? window.switchSpace?.("admin", item.id) : window.switchSubView?.(space, item.id)} className={active ? "flex min-w-0 flex-col items-center justify-center gap-1 rounded-xl px-1 py-1.5 text-[10px] font-bold text-emerald-800" : "flex min-w-0 flex-col items-center justify-center gap-1 rounded-xl px-1 py-1.5 text-[10px] font-bold text-slate-500 hover:text-emerald-700"}><Icon className={active ? "h-5 w-5 text-emerald-700" : "h-5 w-5 text-slate-400"}/><span className="max-w-full truncate">{item.label}</span><span className={active ? "h-1 w-4 rounded-full bg-amber-400" : "h-1 w-4"}/></button>; })}
      </div>
    </nav>
  );
}
