"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { MemberDashboard } from "../../features/members/components/MemberDashboard";
import { MemberGroupsView } from "../../features/members/components/MemberGroupsView";
import { MemberContributionsView, MemberScheduleView, MemberCommunityView } from "../../features/members/components/MemberActivityViews";
import { AdminWorkspaceView, BureauWorkspaceView } from "../../features/admin/components/ManagementWorkspaceViews";
import { legacyMainClassName, legacyMainContentMarkup } from "../../app/legacy-shell-markup";

export function LegacyMainContent() {
  const [dashboardRoot, setDashboardRoot] = useState<HTMLElement | null>(null);
  const [groupsRoot, setGroupsRoot] = useState<HTMLElement | null>(null);
  const [contributionsRoot, setContributionsRoot] = useState<HTMLElement | null>(null);
  const [scheduleRoot, setScheduleRoot] = useState<HTMLElement | null>(null);
  const [communityRoot, setCommunityRoot] = useState<HTMLElement | null>(null);
  const [bureauRoot, setBureauRoot] = useState<HTMLElement | null>(null);
  const [adminRoot, setAdminRoot] = useState<HTMLElement | null>(null);

  useEffect(() => {
    console.log("TONTINE_ROOT_LOOKUP", Boolean(document.getElementById("member-dashboard-react-root")));
    setDashboardRoot(document.getElementById("member-dashboard-react-root"));
    setGroupsRoot(document.getElementById("member-groups-react-root"));
    setContributionsRoot(document.getElementById("member-contributions-react-root"));
    setScheduleRoot(document.getElementById("member-schedule-react-root"));
    setCommunityRoot(document.getElementById("member-community-react-root"));
    setBureauRoot(document.getElementById("bureau-workspace-react-root"));
    setAdminRoot(document.getElementById("admin-workspace-react-root"));
  }, []);

  useEffect(() => {
    if (!dashboardRoot) return;
    const frame = window.requestAnimationFrame(() => {
      window.initializeTontineLegacy?.();
      console.log("TONTINE_AFTER_INIT", document.getElementById("space-membre")?.className, document.getElementById("view-accueil")?.className, Boolean(document.getElementById("member-greeting")));
    });
    return () => window.cancelAnimationFrame(frame);
  }, [dashboardRoot]);

  return (
    <main className={legacyMainClassName}>
      <div dangerouslySetInnerHTML={{ __html: legacyMainContentMarkup }} />
      {dashboardRoot ? createPortal(<MemberDashboard />, dashboardRoot) : null}
      {groupsRoot ? createPortal(<MemberGroupsView />, groupsRoot) : null}
      {contributionsRoot ? createPortal(<MemberContributionsView />, contributionsRoot) : null}
      {scheduleRoot ? createPortal(<MemberScheduleView />, scheduleRoot) : null}
      {communityRoot ? createPortal(<MemberCommunityView />, communityRoot) : null}
      {bureauRoot ? createPortal(<BureauWorkspaceView />, bureauRoot) : null}
      {adminRoot ? createPortal(<AdminWorkspaceView />, adminRoot) : null}
    </main>
  );
}
