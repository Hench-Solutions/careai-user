import "server-only";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import type { ApiEnvelope } from "@/lib/api/client";
import type { AgentAction, PortalAction } from "@/lib/lead/actions";
import type { LeadDetail, LeadSummary } from "@/services/lead";

import { API_ENDPOINTS, BFF_ENDPOINTS } from "@/config/api";
import { PORTAL_TOKEN_COOKIE } from "@/config/portal-session";
import { apiBaseUrl } from "@/config/server-env";
import { toAgentAction } from "@/lib/lead/actions";

/** GET to the API with the visitor's token; a rejected token sends them through the expiry route. */
async function getFromApi<T>(path: string, auth = true): Promise<T | null> {
  const headers: Record<string, string> = {};
  if (auth) {
    const token = (await cookies()).get(PORTAL_TOKEN_COOKIE)?.value;
    if (!token) redirect(BFF_ENDPOINTS.auth.expired);
    headers.Authorization = `Bearer ${token}`;
  }
  const res = await fetch(`${apiBaseUrl()}${path}`, {
    headers,
    cache: "no-store",
  });
  if (res.status === 401 || res.status === 403) {
    redirect(BFF_ENDPOINTS.auth.expired);
  }
  if (res.status === 204) return null;
  if (!res.ok) throw new Error(`${path} failed with ${res.status}`);
  const body = (await res.json()) as ApiEnvelope<T> | T;
  return body && typeof body === "object" && "responseObj" in body ?
      (body.responseObj ?? null)
    : (body as T);
}

/** The signed-in agent's own registrations, newest first. */
export async function fetchAgentLeads(
  searchBy: string,
  searchVal: string,
): Promise<LeadSummary[]> {
  const query = new URLSearchParams({ searchBy, searchVal });
  const rows = await getFromApi<LeadSummary[]>(
    `${API_ENDPOINTS.lead.portalSearch}?${query}`,
  );
  return rows ?? [];
}

/** One of the agent's own registrations; null when it does not exist or belongs to someone else. */
export function fetchAgentLead(claimNo: string): Promise<LeadDetail | null> {
  return getFromApi<LeadDetail>(API_ENDPOINTS.lead.portalLead(claimNo));
}

export type AgentReferralLine = {
  invoiceNo: string;
  date: string;
  claimNo: string;
  memberName: string;
  hospital: string;
  treatmentType: string;
  commissionUsd: number | null;
  status: "AWAITING" | "PROCESSING" | "PAID";
};

/** The signed-in agent's own commission receipts, one row per case. */
export async function fetchAgentReferralLines(): Promise<AgentReferralLine[]> {
  const rows = await getFromApi<AgentReferralLine[]>(
    API_ENDPOINTS.agentReferral.portalReceipts,
  );
  return rows ?? [];
}

export type CaseStep = { code: number; label: string };

/** The case steps, in order, from MT_Stepper (`PortalMaster/dropdown?mode=ddlstepper`). */
export async function fetchCaseSteps(): Promise<CaseStep[]> {
  const rows = await getFromApi<{ value: string; text: string }[]>(
    `${API_ENDPOINTS.master.portalDropdown}?mode=ddlstepper`,
  );
  return (rows ?? []).map((r) => ({ code: Number(r.value), label: r.text }));
}

/** The agent's Action Required items, every page of them. Same endpoint and rules as the mobile app. */
export async function fetchAgentActions(
  status: "All" | "Open",
): Promise<AgentAction[]> {
  const items: PortalAction[] = [];
  for (let page = 1; ; page++) {
    const data = await getFromApi<{
      items: PortalAction[];
      totalCount: number;
    }>(
      `${API_ENDPOINTS.lead.portalActions}?status=${status}&page=${page}&pageSize=100`,
    );
    // An API without this endpoint must not look like "nothing to do".
    if (!data?.items) throw new Error("Action list is not available");
    items.push(...data.items);
    if (!data.items.length || items.length >= data.totalCount) break;
  }
  return items.map(toAgentAction);
}

export type AgentStatusNames = Record<AgentReferralLine["status"], string>;

/** Commission status names, as they are in the database (MT_AgentReferralStatus). */
export async function fetchAgentStatusNames(): Promise<AgentStatusNames> {
  const rows = await getFromApi<
    { status: AgentReferralLine["status"]; name: string }[]
  >(API_ENDPOINTS.agentReferral.portalStatuses);
  const names = Object.fromEntries((rows ?? []).map((r) => [r.status, r.name]));
  return names as AgentStatusNames;
}

export type AgentProfile = {
  fullName: string;
  email: string;
  mobileNo: string;
  nationalityCd: string;
  nationalityNm: string;
};

export type Nationality = { code: string; name: string };

/** The signed-in agent's own profile. */
export async function fetchAgentProfile(): Promise<AgentProfile> {
  const profile = await getFromApi<AgentProfile>(API_ENDPOINTS.profile.portal);
  if (!profile) throw new Error("Profile is not available");
  return profile;
}

/** The nationality list registration uses (the Country table). */
export async function fetchNationalities(): Promise<Nationality[]> {
  const rows = await getFromApi<{ value: string; text: string }[]>(
    `${API_ENDPOINTS.master.portalDropdown}?mode=ddlNationality`,
  );
  return (rows ?? []).map((r) => ({ code: r.value, name: r.text }));
}

export type AgentDashboard = {
  stats: {
    totalCases: number;
    newThisMonth: number;
    activeCases: number;
    inTreatment: number;
    closedCases: number;
    closedThisMonth: number;
  };
  actions: AgentAction[];
  cases: {
    claimNo: string;
    patientName: string;
    memberId: string;
    statusNm: string;
    canEdit: boolean;
  }[];
};

/** The dashboard, counted by the API: the mobile app reads the same endpoint. */
export async function fetchAgentDashboard(): Promise<AgentDashboard> {
  const data = await getFromApi<
    Omit<AgentDashboard, "actions"> & { actions: PortalAction[] }
  >(API_ENDPOINTS.dashboard.portal);
  if (!data?.stats) throw new Error("Dashboard is not available");
  return { ...data, actions: data.actions.map(toAgentAction) };
}
