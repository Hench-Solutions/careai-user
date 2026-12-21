"use client";

import Link from "next/link";

import type { ReactNode } from "react";

import { useUser } from "@/components/auth/user-provider";
import { ROUTES } from "@/config/routes";
import { cn } from "@/lib/utils";

/** Makes the signed-in user's avatar or name open their profile. Only agents have a profile page. */
export function PortalProfileLink({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  if (useUser()?.role !== "facilitator")
    return <div className={className}>{children}</div>;
  return (
    <Link
      href={ROUTES.agent.profile}
      aria-label="My profile"
      className={cn(
        "rounded-xl transition-opacity hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-care-purple",
        className,
      )}
    >
      {children}
    </Link>
  );
}
