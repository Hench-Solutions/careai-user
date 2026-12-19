"use client";

import { useMemo, useState } from "react";
import Link from "next/link";

import { FolderOpen, Search } from "lucide-react";

import { AgentCaseTracker } from "@/components/portal/agent-case-tracker";
import { portalButtonClass } from "@/components/ui/button";
import { portalFilterChipClass } from "@/components/ui/chip";
import { EmptyState } from "@/components/ui/empty-state";
import { ROUTES } from "@/config/routes";
import { cn } from "@/lib/utils";

/** One case as the Case Status page shows it (prepared on the server). */
export type CaseStatusCard = {
  claimNo: string;
  initials: string;
  name: string;
  meta: string;
  statusNm: string;
  /** 1-based step in the case steps (MT_Stepper order). */
  stage: number;
  caseManager: string;
  updatedLabel: string;
  editHref: string | null;
};

const ALL_CASES = "All Cases";

function badgeClass(stage: number) {
  return cn(
    "rounded-[20px] px-3.5 py-1.5 text-[12.5px] font-bold",
    stage === 1 && "bg-[#fef3e0] text-[#b8720a]",
    stage > 1 && "bg-[#e9f0fe] text-care-blue",
  );
}

function matches(
  card: CaseStatusCard,
  filter: string,
  steps: readonly string[],
) {
  if (filter === ALL_CASES) return true;
  return steps[card.stage - 1] === filter;
}

export function AgentCaseStatusContent({
  cases,
  steps,
}: {
  cases: readonly CaseStatusCard[];
  steps: readonly string[];
}) {
  const filters = [ALL_CASES, ...steps];
  const [filter, setFilter] = useState<string>(ALL_CASES);
  const cards = useMemo(
    () => cases.filter((card) => matches(card, filter, steps)),
    [cases, filter, steps],
  );

  return (
    <>
      <div className="mb-[22px] flex flex-wrap gap-2">
        {filters.map((label) => (
          <button
            key={label}
            type="button"
            className={portalFilterChipClass(filter === label)}
            aria-pressed={filter === label}
            onClick={() => setFilter(label)}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="flex flex-col gap-4">
        {cards.length === 0 ?
          cases.length === 0 ?
            <EmptyState
              variant="card"
              icon={FolderOpen}
              title="No open cases"
              description="Cases you register show up here until they are closed."
              action={
                <Link
                  href={ROUTES.agent.newRegistration}
                  className={portalButtonClass("primary")}
                >
                  New registration
                </Link>
              }
            />
          : <EmptyState
              variant="card"
              icon={Search}
              title="No cases in this step"
              action={
                <button
                  type="button"
                  className={portalButtonClass("ghost")}
                  onClick={() => setFilter(ALL_CASES)}
                >
                  Show all cases
                </button>
              }
            />

        : cards.map((card) => (
            <div
              key={card.claimNo}
              className="rounded-[18px] border border-care-line bg-white px-[26px] py-[22px] shadow-care"
            >
              <div className="mb-5 flex flex-wrap items-start justify-between gap-2.5">
                <div className="flex items-center gap-3.5">
                  <div className="flex size-[46px] items-center justify-center rounded-xl bg-care-grad text-[15px] font-extrabold text-white">
                    {card.initials}
                  </div>
                  <div>
                    <div className="text-[15.5px] font-extrabold">
                      {card.name}
                    </div>
                    <div className="mt-0.5 text-[12.5px] text-care-sub">
                      {card.meta}
                    </div>
                  </div>
                </div>
                <span className={badgeClass(card.stage)}>{card.statusNm}</span>
              </div>
              <div className="relative flex items-start px-1.5">
                <AgentCaseTracker currentStage={card.stage} steps={steps} />
              </div>
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 pt-0.5 text-[13px] text-care-sub [&_b]:text-care-ink">
                <span>
                  Assigned to <b>{card.caseManager || "Unassigned"}</b>
                </span>
                <span>
                  Updated <b>{card.updatedLabel}</b>
                </span>
                {card.editHref ?
                  <Link
                    href={card.editHref}
                    className={cn(
                      portalButtonClass("ghost"),
                      "rounded-[9px] px-[15px] py-2 text-[12.5px]",
                    )}
                  >
                    Edit registration
                  </Link>
                : null}
              </div>
            </div>
          ))
        }
      </div>
    </>
  );
}
