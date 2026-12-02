"use client";

import { useProfile } from "@/lib/store";
import type { DemoPersonaId } from "@/lib/types";

const PERSONAS: { id: DemoPersonaId; label: string }[] = [
  { id: "priya", label: "Priya · Class 10" },
  { id: "arjun", label: "Arjun · B.Tech" },
];

const PERSONA_BY_PROFILE_ID: Partial<Record<string, DemoPersonaId>> = {
  "demo-priya": "priya",
  "demo-arjun": "arjun",
};

/** Which demo persona a profile id belongs to, or null for a real student. */
export function activePersona(profileId: string): DemoPersonaId | null {
  return PERSONA_BY_PROFILE_ID[profileId] ?? null;
}

/** Header toggle that swaps between the two demo students. */
export function PersonaSwitcher() {
  const { profile, loadDemo } = useProfile();
  const active = activePersona(profile.id);
  return (
    <div className="flex shrink-0 items-center gap-2" role="group" aria-label="Demo student">
      <span className="hidden text-xs text-ink-400 md:inline">Demo student</span>
      <div className="inline-flex rounded-full border border-ink-800 bg-surface p-0.5">
        {PERSONAS.map((p) => (
          <button
            key={p.id}
            type="button"
            aria-pressed={active === p.id}
            onClick={() => loadDemo(p.id)}
            className={`cursor-pointer rounded-full px-3 py-1 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400 ${
              active === p.id ? "bg-ink-100 text-ink-950" : "text-ink-300 hover:text-ink-50"
            }`}
          >
            {p.label}
          </button>
        ))}
      </div>
    </div>
  );
}
