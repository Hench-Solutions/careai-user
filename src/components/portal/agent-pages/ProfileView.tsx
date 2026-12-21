"use client";

import { useState } from "react";

import { Globe, LogOut, Mail, Pencil, Phone, User } from "lucide-react";

import type { LucideIcon } from "lucide-react";

import type { AgentProfile, Nationality } from "@/server/leads";

import { portalButtonClass } from "@/components/ui/button";
import { BFF_ENDPOINTS } from "@/config/api";
import { ROUTES } from "@/config/routes";
import { apiPost } from "@/lib/api/client";
import { cn } from "@/lib/utils";
import { signOutAction } from "@/server/auth-actions";

const FAILED = "Your details could not be saved. Please try again.";

const control =
  "w-full rounded-lg border border-care-line bg-white px-2.5 py-1.5 text-sm font-bold text-care-ink focus-visible:outline-2 focus-visible:outline-care-purple";

const pill = (kind: "primary" | "ghost") =>
  cn(
    portalButtonClass(kind),
    "inline-flex flex-1 items-center justify-center gap-2 rounded-full px-4 py-3 text-sm",
  );

function Row({
  icon: Icon,
  label,
  children,
}: {
  icon: LucideIcon;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="flex items-center gap-4 rounded-2xl border border-care-line bg-white px-4 py-3">
      <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-[#f1e9fe] text-care-purple">
        <Icon aria-hidden size={20} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-xs text-care-sub">{label}</span>
        <span className="mt-0.5 block text-[15px] font-bold break-words">
          {children}
        </span>
      </span>
    </label>
  );
}

/** Same layout as the mobile app's profile screen; email is shown but cannot be changed. */
export function ProfileView({
  profile,
  nationalities,
}: {
  profile: AgentProfile;
  nationalities: readonly Nationality[];
}) {
  const [editing, setEditing] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const save = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setBusy(true);
    setError("");
    try {
      await apiPost<boolean>(
        BFF_ENDPOINTS.profile,
        Object.fromEntries(form.entries()),
        { failMessage: FAILED },
      );
      // a full load, so the name in the header and sidebar is read again too
      window.location.reload();
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : FAILED);
      setBusy(false);
    }
  };

  const logout = async () => {
    await signOutAction().catch(() => undefined);
    window.location.replace(ROUTES.login);
  };

  return (
    <div className="mx-auto w-full max-w-[560px]">
      <div className="flex items-center gap-5 px-2 py-2">
        <span className="flex size-24 shrink-0 items-center justify-center rounded-full bg-[#ece5fd] text-care-purple max-[420px]:size-16">
          <User aria-hidden className="size-1/2 fill-current" />
        </span>
        <div className="min-w-0 border-l border-care-line pl-5">
          <h2 className="text-2xl font-extrabold break-words">
            {profile.fullName}
          </h2>
          <p className="mt-1 text-sm break-all text-care-sub">
            {profile.email}
          </p>
        </div>
      </div>

      <h3 className="mt-5 mb-3 inline-block px-2 text-lg font-extrabold">
        <span className="text-care-purple">Account</span> Details
        <span className="mt-1 block h-[3px] w-2/5 rounded bg-care-grad" />
      </h3>

      <form onSubmit={save} className="flex flex-col gap-3.5">
        <Row icon={User} label="Full Name">
          {editing ?
            <input
              name="fullName"
              className={control}
              defaultValue={profile.fullName}
              required
              maxLength={150}
              autoComplete="name"
            />
          : profile.fullName}
        </Row>
        <Row icon={Mail} label="Email">
          {profile.email || "—"}
        </Row>
        <Row icon={Phone} label="Contact No.">
          {editing ?
            <input
              name="mobileNo"
              type="tel"
              className={control}
              defaultValue={profile.mobileNo}
              required
              maxLength={20}
              autoComplete="tel"
            />
          : profile.mobileNo || "—"}
        </Row>
        <Row icon={Globe} label="Nationality">
          {editing ?
            <select
              name="nationalityCd"
              className={control}
              defaultValue={profile.nationalityCd}
            >
              <option value="">Select nationality</option>
              {nationalities.map((n) => (
                <option key={n.code} value={n.code}>
                  {n.name}
                </option>
              ))}
            </select>
          : profile.nationalityNm || "—"}
        </Row>

        {error ?
          <p role="alert" className="px-2 text-[13px] font-bold text-care-red">
            {error}
          </p>
        : null}

        <div className="mt-2 flex flex-wrap gap-3">
          {editing ?
            <>
              <button
                key="cancel"
                type="button"
                disabled={busy}
                className={pill("ghost")}
                onClick={() => {
                  setEditing(false);
                  setError("");
                }}
              >
                Cancel
              </button>
              <button
                key="save"
                type="submit"
                disabled={busy}
                className={pill("primary")}
              >
                {busy ? "Saving…" : "Save changes"}
              </button>
            </>
          : <>
              <button
                key="logout"
                type="button"
                className={pill("ghost")}
                onClick={logout}
              >
                <LogOut aria-hidden size={17} />
                Logout
              </button>
              <button
                key="edit"
                type="button"
                className={pill("primary")}
                onClick={() => setEditing(true)}
              >
                <Pencil aria-hidden size={16} />
                Edit profile
              </button>
            </>
          }
        </div>
      </form>
    </div>
  );
}
