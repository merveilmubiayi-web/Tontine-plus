"use client";

import { useEffect } from "react";
import { legacyMarkup } from "./legacy-markup";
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
    <div
      id="tontine-plus-app"
      dangerouslySetInnerHTML={{ __html: legacyMarkup }}
    />
  );
}
