import { caseEditHref } from "@/lib/lead/links";

export type ActionPriority = "High" | "Medium";

/** An Action Required item as the API returns it (`PortalLead/actions`), the same one the mobile app gets. */
export type RequestedDocument = { queryCd: string; name: string; note: string };

export type PortalAction = {
  itemId: string;
  actionType: "INFO";
  priority: ActionPriority;
  title: string;
  description: string;
  claimNo: string;
  memberId: string;
  status: "Open" | "Closed";
  caseStatus: string;
  canEditCase: boolean;
  requestedDocuments?: RequestedDocument[];
  uploadUrl?: string | null;
  /** Closed items only; ISO timestamps (server time). `raisedDt` is null when it is not known. */
  raisedDt: string | null;
  resolvedDt: string | null;
};

/** The same item, ready to draw. Which items exist is decided by the API, never here. */
export type AgentAction = {
  id: string;
  priority: ActionPriority;
  closed: boolean;
  claimNo: string;
  title: string;
  subtitle: string;
  description: string;
  /** Files to upload right on the item. */
  requested: RequestedDocument[];
  /** The upload link from the request email; null once used or expired. */
  uploadUrl: string | null;
  /** Set when the registration can still be edited for this request. */
  editHref: string | null;
};

const day = (iso: string) =>
  new Date(iso).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

export function toAgentAction(item: PortalAction): AgentAction {
  const closed = item.status === "Closed";
  const when =
    closed ?
      [
        item.raisedDt && `Asked ${day(item.raisedDt)}`,
        item.resolvedDt && `Resolved ${day(item.resolvedDt)}`,
      ]
    : [item.caseStatus];
  return {
    id: item.itemId,
    priority: item.priority,
    closed,
    claimNo: item.claimNo,
    editHref:
      !closed && item.actionType === "INFO" && item.canEditCase ?
        caseEditHref(item.claimNo)
      : null,
    title: item.title,
    subtitle: [`Case ${item.claimNo}`, ...when].filter(Boolean).join(" · "),
    description: item.description,
    requested: item.requestedDocuments ?? [],
    uploadUrl: item.uploadUrl ?? null,
  };
}
