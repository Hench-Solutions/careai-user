import type { Metadata } from "next";

import { AgentCrumbTopbar } from "@/components/portal/agent-crumb-topbar";
import { AgentReferralInvoiceContent } from "@/components/portal/agent-pages/AgentReferralInvoiceContent";
import { PortalContent } from "@/components/portal/portal-content";
import { fetchAgentReferralLines, fetchAgentStatusNames } from "@/server/leads";

export const metadata: Metadata = {
  title: "Referral & Invoice",
};

export default async function AgentReferralInvoicePage() {
  const [lines, statusNames] = await Promise.all([
    fetchAgentReferralLines(),
    fetchAgentStatusNames(),
  ]);
  return (
    <>
      <AgentCrumbTopbar label="Referral & Invoice" />
      <PortalContent>
        <AgentReferralInvoiceContent lines={lines} statusNames={statusNames} />
      </PortalContent>
    </>
  );
}
