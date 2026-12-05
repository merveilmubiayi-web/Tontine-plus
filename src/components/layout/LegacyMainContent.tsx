"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { MemberDashboard } from "../../features/members/components/MemberDashboard";
import { legacyMainClassName, legacyMainContentMarkup } from "../../app/legacy-shell-markup";

export function LegacyMainContent() {
  const [dashboardRoot, setDashboardRoot] = useState<HTMLElement | null>(null);

  useEffect(() => {
    setDashboardRoot(document.getElementById("member-dashboard-react-root"));
  }, []);

  return (
    <main className={legacyMainClassName}>
      <div dangerouslySetInnerHTML={{ __html: legacyMainContentMarkup }} />
      {dashboardRoot ? createPortal(<MemberDashboard />, dashboardRoot) : null}
    </main>
  );
}
