import { Suspense } from "react";

import type { Metadata } from "next";

import { AgentCrumbTopbar } from "@/components/portal/agent-crumb-topbar";
import { ProfileData } from "@/components/portal/agent-pages/ProfileData";
import { PageHeader } from "@/components/portal/page-header";
import { PortalContent } from "@/components/portal/portal-content";
import { CardListSkeleton } from "@/components/portal/portal-loading-fallbacks";

export const metadata: Metadata = {
  title: "My Profile",
};

export default function AgentProfilePage() {
  return (
    <>
      <AgentCrumbTopbar section="Account" label="My Profile" />
      <PortalContent>
        <PageHeader title="My Profile" subtitle="Your account details." />
        <Suspense fallback={<CardListSkeleton />}>
          <ProfileData />
        </Suspense>
      </PortalContent>
    </>
  );
}
