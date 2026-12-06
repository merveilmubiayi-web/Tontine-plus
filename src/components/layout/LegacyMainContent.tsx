"use client";

import { useEffect, useState } from "react";
import { MemberDashboard } from "../../features/members/components/MemberDashboard";
import { TontinesWorkspace } from "../../features/members/components/TontinesWorkspace";
import { MemberContributionsView, MemberScheduleView, MemberCommunityView, BureauWorkspaceView } from "../../features/members/components/RealTontineOperations";
import { AdminWorkspaceView } from "../../features/admin/components/ManagementWorkspaceViews";

type Space = "membre" | "bureau" | "admin";
type View = "accueil" | "tontines" | "cotiser" | "echeances" | "membres" | "bureau-overview" | "bureau-tresorier" | "bureau-sensible" | "bureau-community" | "admin-overview" | "admin-users" | "admin-groups" | "admin-claims" | "admin-audit" | "admin-settings";

declare global {
  interface Window {
    initializeTontineLegacy?: () => void;
  }
}

export function LegacyMainContent() {
  const [space, setSpace] = useState<Space>("membre");
  const [view, setView] = useState<View>("accueil");

  useEffect(() => {
    const onNavigation = (event: Event) => {
      const detail = (event as CustomEvent<{ space?: Space; view?: View }>).detail;
      if (detail?.space) setSpace(detail.space);
      if (detail?.view) setView(detail.view);
    };
    window.addEventListener("tontine:navigation-change", onNavigation);
    // Initialize only after the navigation listener is ready.
    window.initializeTontineLegacy?.();
    return () => window.removeEventListener("tontine:navigation-change", onNavigation);
  }, []);

  return (
    <main className="flex-1 min-w-0 space-y-6 px-4 pb-24 pt-5 sm:px-6 lg:pb-10" aria-live="polite">
      <div id="space-membre" className={space === "membre" ? "space-y-6" : "hidden"}>
        <section id="view-accueil" className={view === "accueil" ? "space-y-6" : "hidden"}><MemberDashboard /></section>
        <section id="view-tontines" className={view === "tontines" ? "space-y-5" : "hidden"}><TontinesWorkspace /></section>
        <section id="view-cotiser" className={view === "cotiser" ? "space-y-5" : "hidden"}><MemberContributionsView /></section>
        <section id="view-echeances" className={view === "echeances" ? "space-y-5" : "hidden"}><MemberScheduleView /></section>
        <section id="view-membres" className={view === "membres" ? "space-y-5" : "hidden"}><MemberCommunityView /></section>
      </div>
      <div id="space-bureau" className={space === "bureau" ? "space-y-6" : "hidden"}>
        <section id="view-bureau-overview" className={view === "bureau-overview" ? "block" : "hidden"}><BureauWorkspaceView /></section>
        <section id="view-bureau-tresorier" className={view === "bureau-tresorier" ? "block" : "hidden"}><BureauWorkspaceView /></section>
        <section id="view-bureau-sensible" className={view === "bureau-sensible" ? "block" : "hidden"}><BureauWorkspaceView /></section>
        <section id="view-bureau-community" className={view === "bureau-community" ? "block" : "hidden"}><BureauWorkspaceView /></section>
      </div>
      <div id="space-admin" className={space === "admin" ? "space-y-6" : "hidden"}>
        <section id="view-admin-overview" className={view === "admin-overview" ? "block" : "hidden"}><AdminWorkspaceView /></section>
        <section id="view-admin-users" className={view === "admin-users" ? "block" : "hidden"}><AdminWorkspaceView /></section>
        <section id="view-admin-groups" className={view === "admin-groups" ? "block" : "hidden"}><AdminWorkspaceView /></section>
        <section id="view-admin-claims" className={view === "admin-claims" ? "block" : "hidden"}><AdminWorkspaceView /></section>
        <section id="view-admin-audit" className={view === "admin-audit" ? "block" : "hidden"}><AdminWorkspaceView /></section>
        <section id="view-admin-settings" className={view === "admin-settings" ? "block" : "hidden"}><AdminWorkspaceView /></section>
      </div>
    </main>
  );
}
