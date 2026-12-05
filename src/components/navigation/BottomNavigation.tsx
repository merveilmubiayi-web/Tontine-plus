"use client";

import { legacyBottomNavigationMarkup } from "../../app/legacy-shell-markup";

/** Navigation inférieure mobile utilisée par les trois espaces. */
export function BottomNavigation() {
  return <div className="contents" dangerouslySetInnerHTML={{ __html: legacyBottomNavigationMarkup }} />;
}
