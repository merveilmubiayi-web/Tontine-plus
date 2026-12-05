"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { MemberDashboard } from "../../features/members/components/MemberDashboard";
import { MemberGroupsView } from "../../features/members/components/MemberGroupsView";
import { legacyMainClassName, legacyMainContentMarkup } from "../../app/legacy-shell-markup";

export function LegacyMainContent() {
  const [dashboardRoot, setDashboardRoot] = useState<HTMLElement | null>(null);
  const [groupsRoot, setGroupsRoot] = useState<HTMLElement | null>(null);

  useEffect(() => {
    setDashboardRoot(document.getElementById("member-dashboard-react-root"));
    setGroupsRoot(document.getElementById("member-groups-react-root"));
  }, []);

  return (
    <main className={legacyMainClassName}>
      <div dangerouslySetInnerHTML={{ __html: legacyMainContentMarkup }} />
      {dashboardRoot ? createPortal(<MemberDashboard />, dashboardRoot) : null}
      {groupsRoot ? createPortal(<MemberGroupsView />, groupsRoot) : null}
    </main>
  );
}
