import { PortalTopbar } from "@/components/portal/portal-topbar";
import { PortalTopbarAvatar } from "@/components/portal/portal-topbar-avatar";

type AgentCrumbTopbarProps = {
  label: string;
  section?: string;
};

export function AgentCrumbTopbar({
  label,
  section = "Quick Action",
}: AgentCrumbTopbarProps) {
  return (
    <PortalTopbar>
      <div className="text-sm font-semibold text-care-sub [&_span]:font-extrabold [&_span]:text-care-ink">
        {section} / <span>{label}</span>
      </div>
      <PortalTopbarAvatar />
    </PortalTopbar>
  );
}
