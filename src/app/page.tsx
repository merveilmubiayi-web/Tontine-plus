"use client";

import "./legacy-runtime";
import { legacyBackdropMarkup, legacyModalsMarkup } from "./legacy-shell-markup";
import { Sidebar } from "../components/layout/Sidebar";
import { Header } from "../components/layout/Header";
import { LegacyMainContent } from "../components/layout/LegacyMainContent";
import { BottomNavigation } from "../components/navigation/BottomNavigation";
import { AuthGate } from "../features/auth/components/AuthGate";
import { AppIntro } from "../components/branding/AppIntro";

export default function HomePage() {
  return (
    <>
      <AppIntro />
      <AuthGate>
        <div id="tontine-plus-app" className="h-dvh min-h-0 overflow-hidden">
          <div dangerouslySetInnerHTML={{ __html: legacyBackdropMarkup }} />
          <div className="mx-auto flex h-full min-h-0 max-w-7xl overflow-hidden">
            <Sidebar />
            <div className="flex h-full min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
              <Header />
              <LegacyMainContent />
              <BottomNavigation />
            </div>
          </div>
          <div dangerouslySetInnerHTML={{ __html: legacyModalsMarkup }} />
        </div>
      </AuthGate>
    </>
  );
}
