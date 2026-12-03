"use client";

import Link from "next/link";
import { demoPersonaOf, hasStashedProfile } from "@/lib/demo-session";
import { useProfile } from "@/lib/store";

const ACTION =
  "cursor-pointer rounded-full border border-ink-600 px-3 py-0.5 text-xs font-semibold text-ink-50 hover:border-ink-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400";

/** Whether the student's own profile is waiting to come back; false when storage is unavailable. */
function ownProfileSaved(): boolean {
  try {
    return hasStashedProfile(window.localStorage);
  } catch {
    return false;
  }
}

/**
 * A slim notice while a demo student is loaded, so nobody mistakes the sample for
 * their own data. It offers the way back: the student's own profile if one was set
 * aside, otherwise a fresh start in onboarding.
 */
export function DemoBanner() {
  const { profile, hydrated, exitDemo } = useProfile();
  if (!hydrated || !demoPersonaOf(profile.id)) return null;

  return (
    <div
      role="status"
      className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 border-b border-marigold-500/40 bg-marigold-300/25 px-4 py-2 text-center text-sm text-ink-100"
    >
      <span>
        You&apos;re exploring a sample student,{" "}
        <strong className="font-semibold">{profile.name}</strong>.
      </span>
      {ownProfileSaved() ? (
        <button type="button" onClick={exitDemo} className={ACTION}>
          Back to my profile
        </button>
      ) : (
        <Link href="/onboard" onClick={exitDemo} className={ACTION}>
          Start my own
        </Link>
      )}
    </div>
  );
}
