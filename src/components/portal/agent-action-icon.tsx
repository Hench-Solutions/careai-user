import type { ActionPriority } from "@/lib/lead/actions";

/** The icon of an action item: a bell, for information our team asked for. */
export function AgentActionIcon() {
  return (
    <svg fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
      <path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" />
      <path d="M13.73 21a2 2 0 0 1-3.46 0" />
    </svg>
  );
}

/** Priority colours, shared by the Action Required cards and the dashboard list. */
export const priorityStyles: Record<
  ActionPriority,
  { card: string; icon: string; badge: string }
> = {
  High: {
    card: "border-l-4 border-l-care-red",
    icon: "bg-[#fde8e8] text-care-red",
    badge: "bg-care-red",
  },
  Medium: {
    card: "border-l-4 border-l-care-amber",
    icon: "bg-[#fef3e0] text-[#b8720a]",
    badge: "bg-care-amber",
  },
};
