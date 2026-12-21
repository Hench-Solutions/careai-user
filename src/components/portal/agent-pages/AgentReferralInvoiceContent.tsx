"use client";

import { useMemo, useState } from "react";

import { FileText } from "lucide-react";

import type { AgentReferralLine, AgentStatusNames } from "@/server/leads";

import { ListToolbar } from "@/components/portal/list-layout";
import { PageHeader } from "@/components/portal/page-header";
import { portalPrimaryLinkText } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { cn } from "@/lib/utils";

function portalRvTabClass(active: boolean) {
  return cn(
    "cursor-pointer rounded-[10px] border-none bg-transparent px-[18px] py-[9px]",
    "font-[inherit] text-[13.5px] font-bold text-care-sub",
    active && cn("bg-care-grad text-white", portalPrimaryLinkText),
  );
}

// Only the colour is decided here; the names come from the database.
const STATUS_CLS = {
  AWAITING: "bg-[#fef3e0] text-[#b8720a]",
  PROCESSING: "bg-[#eef0ff] text-care-purple",
  PAID: "bg-[#e4f8ee] text-care-green",
} as const;

const TABS = ["All", "AWAITING", "PROCESSING", "PAID"] as const;

const usd = (n: number) =>
  `${n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} USD`;

const sum = (rows: AgentReferralLine[]) =>
  rows.reduce((t, r) => t + (r.commissionUsd ?? 0), 0);

export function AgentReferralInvoiceContent({
  lines,
  statusNames,
}: {
  lines: AgentReferralLine[];
  statusNames: AgentStatusNames;
}) {
  const [tab, setTab] = useState<(typeof TABS)[number]>("All");
  const rows = useMemo(
    () => lines.filter((r) => tab === "All" || r.status === tab),
    [lines, tab],
  );
  const stats = [
    {
      label: "Total Commission",
      n: usd(sum(lines)),
      tone: "[&_.n]:text-care-purple",
    },
    {
      label: statusNames.PAID,
      n: usd(sum(lines.filter((r) => r.status === "PAID"))),
      tone: "[&_.n]:text-care-green",
    },
    {
      label: statusNames.PROCESSING,
      n: usd(sum(lines.filter((r) => r.status === "PROCESSING"))),
      tone: "[&_.n]:text-care-purple",
    },
    {
      label: statusNames.AWAITING,
      n: usd(sum(lines.filter((r) => r.status === "AWAITING"))),
      tone: "[&_.n]:text-care-amber",
    },
  ];

  return (
    <>
      <PageHeader
        title="Referral & Invoice"
        subtitle="Track the commission on your referred cases and where each payment stands."
      />

      <div className="mb-[26px] grid grid-cols-4 gap-4 max-[640px]:grid-cols-2 [&>*]:min-w-0">
        {stats.map((st) => (
          <div
            key={st.label}
            className={cn(
              "rounded-2xl border border-care-line bg-white px-5 py-[18px] shadow-care",
              st.tone,
            )}
          >
            <div className="n text-[20px] font-extrabold">{st.n}</div>
            <div className="l mt-0.5 text-[12.5px] leading-normal font-semibold text-care-sub">
              {st.label}
            </div>
          </div>
        ))}
      </div>

      <ListToolbar>
        <div
          className="flex flex-wrap gap-2 rounded-[14px] border border-care-line bg-white p-1.5"
          role="tablist"
          aria-label="Commission status"
        >
          {TABS.map((t) => (
            <button
              key={t}
              type="button"
              className={portalRvTabClass(tab === t)}
              aria-selected={tab === t}
              role="tab"
              onClick={() => setTab(t)}
            >
              {t === "All" ? "All" : statusNames[t]}
            </button>
          ))}
        </div>
      </ListToolbar>

      <div className="max-w-full overflow-x-auto overflow-y-hidden overscroll-x-contain rounded-[18px] border border-care-line bg-white shadow-care [-webkit-overflow-scrolling:touch] [&_table]:w-full [&_table]:min-w-[720px] [&_table]:border-collapse max-[640px]:[&_table]:min-w-0 [&_tbody_tr:hover]:bg-[#fbfafd] [&_td]:border-b [&_td]:border-care-line [&_td]:px-5 [&_td]:py-4 [&_td]:text-sm max-[640px]:[&_td]:px-2.5 max-[640px]:[&_td]:py-3 [&_th]:border-b [&_th]:border-care-line [&_th]:bg-[#fbfafd] [&_th]:px-5 [&_th]:py-4 [&_th]:text-left [&_th]:text-xs [&_th]:font-bold [&_th]:tracking-[0.04em] [&_th]:text-care-sub [&_th]:uppercase max-[640px]:[&_th]:px-2.5 max-[640px]:[&_th]:py-3 [&_tr:last-child_td]:border-b-0">
        <table>
          <thead>
            <tr>
              <th>Patient</th>
              <th>Receipt</th>
              <th>Hospital</th>
              <th>Treatment</th>
              <th>Date</th>
              <th>Commission</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ?
              <tr>
                <td colSpan={7}>
                  <EmptyState
                    icon={FileText}
                    title="No commission in this tab"
                    description="Commission receipts for your cases will appear here."
                  />
                </td>
              </tr>
            : rows.map((r) => (
                <tr key={`${r.invoiceNo}-${r.claimNo}`}>
                  <td>
                    <div className="font-bold">{r.memberName}</div>
                    <div className="text-xs text-care-sub">{r.claimNo}</div>
                  </td>
                  <td>{r.invoiceNo || "—"}</td>
                  <td>{r.hospital || "—"}</td>
                  <td>{r.treatmentType || "—"}</td>
                  <td>{r.date}</td>
                  <td className="font-extrabold">
                    {r.commissionUsd == null ? "—" : usd(r.commissionUsd)}
                  </td>
                  <td>
                    <span
                      className={cn(
                        "inline-flex items-center gap-1.5 rounded-[20px] px-3 py-[5px] text-xs font-bold",
                        STATUS_CLS[r.status],
                      )}
                    >
                      {statusNames[r.status]}
                    </span>
                  </td>
                </tr>
              ))
            }
          </tbody>
        </table>
      </div>
    </>
  );
}
