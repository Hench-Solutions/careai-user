import { Suspense } from "react";

import type { Metadata } from "next";

import { AgentCrumbTopbar } from "@/components/portal/agent-crumb-topbar";
import { CaseStatusData } from "@/components/portal/agent-pages/CaseStatusData";
import { PageHeader } from "@/components/portal/page-header";
import { PortalContent } from "@/components/portal/portal-content";
import { CardListSkeleton } from "@/components/portal/portal-loading-fallbacks";

export const metadata: Metadata = {
  title: "Case Status",
};

export default function AgentCaseStatusPage() {
  return (
    <>
      <AgentCrumbTopbar label="Case Status" />
      <PortalContent>
        <PageHeader
          title="Case Status"
          subtitle="Track your open cases step by step, from registration to claim."
        />
        <Suspense fallback={<CardListSkeleton />}>
          <CaseStatusData />
        </Suspense>
      </PortalContent>
    </>
  );
}
