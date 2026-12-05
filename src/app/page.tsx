"use client";

import { useEffect } from "react";
import { legacyBackdropMarkup, legacyModalsMarkup } from "./legacy-shell-markup";
import { Sidebar } from "../components/layout/Sidebar";
import { Header } from "../components/layout/Header";
import { LegacyMainContent } from "../components/layout/LegacyMainContent";
import { BottomNavigation } from "../components/navigation/BottomNavigation";
import "./legacy-runtime";

declare global {
  interface Window {
    initializeTontineLegacy?: () => void;
  }
}

export default function HomePage() {
  useEffect(() => {
    window.initializeTontineLegacy?.();
  }, []);

  return (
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
  );
}
