"use client";

import { legacySidebarMarkup } from "../../app/legacy-shell-markup";

/** Barre latérale historique isolée dans un composant React. */
export function Sidebar() {
  return <div className="contents" dangerouslySetInnerHTML={{ __html: legacySidebarMarkup }} />;
}
