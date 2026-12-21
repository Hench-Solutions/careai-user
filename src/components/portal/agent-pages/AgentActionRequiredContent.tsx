"use client";

import { useEffect, useMemo, useState } from "react";

import { CheckCircle2, Inbox } from "lucide-react";

import type { AgentAction } from "@/lib/lead/actions";

import {
  AgentActionIcon,
  priorityStyles,
} from "@/components/portal/agent-action-icon";
import { ActionBody } from "@/components/portal/agent-pages/ActionBody";
import { portalFilterChipClass } from "@/components/ui/chip";
import { EmptyState } from "@/components/ui/empty-state";
import { cn } from "@/lib/utils";

const TABS = ["All", "Open", "Closed"] as const; // the mobile app has the same three

export function AgentActionRequiredContent({
  actions,
}: {
  actions: readonly AgentAction[];
}) {
  const [tab, setTab] = useState<(typeof TABS)[number]>("All");
  // A dashboard row links to one item; the list streams in after the page, so the browser's own jump misses it.
  useEffect(() => {
    const id = decodeURIComponent(window.location.hash.slice(1));
    if (id) document.getElementById(id)?.scrollIntoView({ block: "start" });
  }, []);

  const items = useMemo(
    () =>
      actions.filter(
        (item) => tab === "All" || item.closed === (tab === "Closed"),
      ),
    [actions, tab],
  );

  return (
    <>
      <div className="mb-[22px] flex flex-wrap gap-2">
        {TABS.map((label) => (
          <button
            key={label}
            type="button"
            className={portalFilterChipClass(tab === label)}
            aria-pressed={tab === label}
            onClick={() => setTab(label)}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="flex flex-col gap-3.5">
        {items.length === 0 ?
          tab === "Closed" ?
            <EmptyState
              variant="card"
              icon={Inbox}
              title="No closed items yet"
              description="Requests from our team appear here once they have been dealt with."
            />
          : <EmptyState
              variant="card"
              icon={CheckCircle2}
              title="You're all caught up"
              description="Nothing is waiting on you right now. Requests from our team will show up here."
            />

        : items.map((item) => {
            const style = priorityStyles[item.priority];
            return (
              <div
                key={item.id}
                id={item.id}
                className={cn(
                  "flex scroll-mt-4 items-start gap-4 rounded-2xl border border-care-line bg-white px-[22px] py-5 shadow-care",
                  item.closed ? "border-l-4 border-l-care-green" : style.card,
                )}
              >
                <div
                  className={cn(
                    "flex size-11 shrink-0 items-center justify-center rounded-xl [&_svg]:size-[21px]",
                    style.icon,
                  )}
                >
                  <AgentActionIcon />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-2.5">
                    <div className="text-[15px] font-extrabold">
                      {item.title}
                    </div>
                    <span
                      className={cn(
                        "rounded-[20px] px-[11px] py-1 text-[11px] font-extrabold tracking-[0.03em] text-white uppercase",
                        item.closed ? "bg-care-green" : style.badge,
                      )}
                    >
                      {item.closed ? "Closed" : item.priority}
                    </span>
                  </div>
                  <div className="mt-[5px] text-[13.5px] leading-normal text-care-sub">
                    {item.description}
                  </div>
                  <ActionBody item={item} />
                </div>
              </div>
            );
          })
        }
      </div>
    </>
  );
}
