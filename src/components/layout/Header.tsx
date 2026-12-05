"use client";

import { legacyHeaderMarkup } from "../../app/legacy-shell-markup";

/** En-tête principal conservant les contrôles et identifiants attendus par la compatibilité. */
export function Header() {
  return <div className="contents" dangerouslySetInnerHTML={{ __html: legacyHeaderMarkup }} />;
}
