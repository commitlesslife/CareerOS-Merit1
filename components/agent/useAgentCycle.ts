"use client";

import { useEffect, useState } from "react";
import { useApiAction } from "@/lib/client/useApiAction";
import type { AgentCycleRequest, AgentCycleResponse } from "@/lib/features/agent/cycle-schemas";
import { useProfile } from "@/lib/store";
import type { AgentEvent, StudentProfile } from "@/lib/types";

const REVEAL_MS = 650;

function prefersReducedMotion(): boolean {
  return (
    typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

/** Folds a finished cycle's plan, opportunities, approvals and events into the profile. */
function mergeCycleResult(
  profile: StudentProfile,
  res: AgentCycleResponse
): Partial<StudentProfile> {
  const known = new Set(profile.opportunities.map((o) => o.id));
  return {
    weeklyPlans: [res.weeklyPlan, ...profile.weeklyPlans].slice(0, 12),
    opportunities: [
      ...res.newOpportunities.filter((o) => !known.has(o.id)),
      ...profile.opportunities,
    ].slice(0, 50),
    pendingApprovals: [...res.newApprovals, ...profile.pendingApprovals].slice(0, 50),
    activityLog: [...[...res.events].reverse(), ...profile.activityLog],
  };
}

/** Runs the weekly agent cycle and reveals its events one by one for the audience. */
export function useAgentCycle() {
  const { profile, updateProfile } = useProfile();
  const [liveSearch, setLiveSearch] = useState(false);
  const [liveEvents, setLiveEvents] = useState<AgentEvent[]>([]);
  const [revealed, setRevealed] = useState(0);
  const api = useApiAction<AgentCycleRequest, AgentCycleResponse>("/api/agent/cycle");
  const revealing = revealed < liveEvents.length;

  // Reveal cycle events one by one so the audience can follow the agents.
  useEffect(() => {
    if (!revealing) return;
    const timer = setTimeout(() => setRevealed((n) => n + 1), REVEAL_MS);
    return () => clearTimeout(timer);
  }, [revealing, revealed]);

  const runCycle = async () => {
    setLiveEvents([]);
    setRevealed(0);
    const res = await api.run({ profile, liveSearch });
    if (!res) return;
    updateProfile(mergeCycleResult(profile, res));
    setLiveEvents(res.events);
    setRevealed(prefersReducedMotion() ? res.events.length : 1);
  };

  return {
    liveSearch,
    setLiveSearch,
    revealing,
    shownEvents: liveEvents.slice(0, revealed),
    result: api.data,
    loading: api.loading,
    error: api.error,
    runCycle,
  };
}
