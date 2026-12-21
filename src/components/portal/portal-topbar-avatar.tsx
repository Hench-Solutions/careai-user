import { PortalAvatar } from "@/components/portal/portal-avatar";
import { PortalProfileLink } from "@/components/portal/portal-profile-link";
import { UserField } from "@/components/portal/portal-user-field";

export function PortalTopbarAvatar() {
  return (
    <PortalProfileLink className="shrink-0 rounded-full">
      <PortalAvatar>
        <UserField field="initials" />
      </PortalAvatar>
    </PortalProfileLink>
  );
}
