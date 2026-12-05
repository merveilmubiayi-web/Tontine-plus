"use client";

import { legacyMainClassName, legacyMainContentMarkup } from "../../app/legacy-shell-markup";

export function LegacyMainContent() {
  return (
    <main className={legacyMainClassName}>
      <div dangerouslySetInnerHTML={{ __html: legacyMainContentMarkup }} />
    </main>
  );
}
