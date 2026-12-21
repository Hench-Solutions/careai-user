import Link from "next/link";

import type { AgentAction } from "@/lib/lead/actions";

import { portalButtonClass } from "@/components/ui/button";
import { ROUTES } from "@/config/routes";
import { cn } from "@/lib/utils";

const button = (kind: "primary" | "ghost") =>
  cn(portalButtonClass(kind), "rounded-[10px] px-4 py-[9px] text-[13px]");

/** What was asked for on a case, and the card's footer. */
export function ActionBody({ item }: { item: AgentAction }) {
  return (
    <>
      {item.requested.length ?
        <ul className="mt-2 list-disc pl-5 text-[13px] font-bold">
          {item.requested.map((doc) => (
            <li key={doc.queryCd}>
              {doc.name}
              {doc.note ?
                <span className="font-normal text-care-sub"> ({doc.note})</span>
              : null}
            </li>
          ))}
        </ul>
      : null}
      {item.requested.length && !item.uploadUrl ?
        <p className="mt-2 text-[13px] text-care-sub">
          The upload link has expired or was already used. Ask our team to send
          it again.
        </p>
      : null}

      <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2.5">
        <div className="text-xs text-care-sub">{item.subtitle}</div>
        <div className="flex flex-wrap gap-2.5">
          {/* A document request has one thing to do: open the upload page. */}
          {item.uploadUrl ?
            <a
              href={item.uploadUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={button("primary")}
            >
              Upload documents
            </a>
          : null}
          {!item.requested.length ?
            <Link href={ROUTES.agent.caseStatus} className={button("ghost")}>
              View case
            </Link>
          : null}
          {item.editHref && !item.requested.length ?
            <Link href={item.editHref} className={button("primary")}>
              Update registration
            </Link>
          : null}
        </div>
      </div>
    </>
  );
}
