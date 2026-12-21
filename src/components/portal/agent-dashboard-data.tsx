import { AgentDashboardView } from "@/components/portal/agent-dashboard-view";
import { ROUTES } from "@/config/routes";
import { caseEditHref } from "@/lib/lead/links";
import { fetchAgentDashboard } from "@/server/leads";

/** The dashboard's cards, action items and searchable cases, all from one API call. */
export async function AgentDashboardData() {
  const { stats, actions, cases } = await fetchAgentDashboard();
  return (
    <AgentDashboardView
      stats={{
        total: {
          value: String(stats.totalCases),
          badge: `↑ ${stats.newThisMonth} new this month`,
        },
        active: {
          value: String(stats.activeCases),
          badge: `${stats.inTreatment} in treatment`,
        },
        closed: {
          value: String(stats.closedCases),
          badge: `↑ ${stats.closedThisMonth} this month`,
        },
      }}
      actions={actions}
      cases={cases.map((c) => ({
        claimNo: c.claimNo,
        name: c.patientName,
        memberId: c.memberId,
        statusNm: c.statusNm,
        href: c.canEdit ? caseEditHref(c.claimNo) : ROUTES.agent.caseStatus,
      }))}
    />
  );
}
