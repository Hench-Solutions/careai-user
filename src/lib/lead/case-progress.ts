import type { CaseStep } from "@/server/leads";
import type { LeadSummary } from "@/services/lead";

import { LEAD_CLOSED_STATUS_CD } from "@/config/lead";

export const isClosed = (lead: LeadSummary) =>
  lead.statusCd === LEAD_CLOSED_STATUS_CD;

/** 1-based position of the case's step in `steps` (MT_Stepper order); the first step when it has none. */
export function stageOf(lead: LeadSummary, steps: readonly CaseStep[]): number {
  const index = steps.findIndex((step) => step.code === lead.stepperCd);
  return index === -1 ? 1 : index + 1;
}

const DAY_MS = 24 * 60 * 60 * 1000;

/** "Today", "Yesterday", "3 days ago", or the date for anything older than a month. */
export function updatedLabel(iso: string, now: Date): string {
  const then = new Date(iso);
  if (Number.isNaN(then.getTime())) return "—";
  const startOfDay = (d: Date) =>
    new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  const days = Math.round((startOfDay(now) - startOfDay(then)) / DAY_MS);
  if (days <= 0) return "Today";
  if (days === 1) return "Yesterday";
  if (days < 30) return `${days} days ago`;
  return then.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export type AgentCaseStats = {
  total: { value: string; badge: string };
  active: { value: string; badge: string };
  closed: { value: string; badge: string };
};
