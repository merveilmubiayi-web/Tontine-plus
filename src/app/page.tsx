"use client";

import "./legacy-runtime";
import { legacyBackdropMarkup, legacyModalsMarkup } from "./legacy-shell-markup";
import { Sidebar } from "../components/layout/Sidebar";
import { Header } from "../components/layout/Header";
import { LegacyMainContent } from "../components/layout/LegacyMainContent";
import { BottomNavigation } from "../components/navigation/BottomNavigation";
import { AuthGate } from "../features/auth/components/AuthGate";

export default function HomePage() {
  return (
    <AuthGate>
      <div id="tontine-plus-app">
        <div dangerouslySetInnerHTML={{ __html: legacyBackdropMarkup }} />
        <div className="min-h-screen flex max-w-7xl mx-auto">
          <Sidebar />
          <div className="flex-1 flex flex-col min-w-0">
            <Header />
            <LegacyMainContent />
            <BottomNavigation />
          </div>
        </div>
        <div dangerouslySetInnerHTML={{ __html: legacyModalsMarkup }} />
      </div>
    </AuthGate>
  );
}
