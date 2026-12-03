"use client";

import { useEffect } from "react";
import { makeEvent } from "@/lib/client/activity";
import { useApiAction } from "@/lib/client/useApiAction";
import { toProfileBrief } from "@/lib/features/profile-brief";
import {
  applyReroute,
  findSlippedMilestones,
  markOverdue,
  roadmapProgress,
  todayIso,
} from "@/lib/features/roadmap/milestones";
import type {
  RerouteProposal,
  RoadmapRequest,
  RoadmapResponse,
} from "@/lib/features/roadmap/schemas";
import { useProfile } from "@/lib/store";
import type { AgentEvent, MilestoneStatus, StudentProfile } from "@/lib/types";

function plannerContext(profile: StudentProfile) {
  return {
    student: toProfileBrief(profile),
    chosenPath: profile.chosenPath,
    skills: profile.skills.map(({ name, level, verified }) => ({ name, level, verified })),
  };
}

function rerouteDecisionEvent(proposal: RerouteProposal, accept: boolean): AgentEvent {
  if (!accept) {
    return makeEvent("Planner", "Reroute rejected", "Student kept the current roadmap.");
  }
  const detail = `${proposal.summary} ${proposal.changes.join(" · ")}`;
  return makeEvent("Planner", "Reroute approved", detail);
}

/** Roadmap state and Planner actions: flag overdue milestones, generate, reroute and approve. */
export function useRoadmap() {
  const { profile, hydrated, updateProfile, recordActivity } = useProfile();
  const api = useApiAction<RoadmapRequest, RoadmapResponse>("/api/roadmap");
  const milestones = profile.roadmap.milestones;
  const proposal = api.data?.kind === "reroute" ? api.data.proposal : null;

  // GPS behaviour: overdue milestones are flagged as missed as soon as the roadmap is opened.
  useEffect(() => {
    if (!hydrated) return;
    const updated = markOverdue(profile.roadmap.milestones, todayIso());
    if (updated !== profile.roadmap.milestones) updateProfile({ roadmap: { milestones: updated } });
  }, [hydrated, profile.roadmap.milestones, updateProfile]);

  const generate = async () => {
    const res = await api.run({ action: "generate", ...plannerContext(profile) });
    if (res?.kind !== "generated") return;
    const detail = `${res.milestones.length} milestones for ${profile.chosenPath}. ${res.summary}`;
    recordActivity(makeEvent("Planner", "Roadmap generated", detail), (current) => ({
      roadmap: { milestones: applyReroute(current.roadmap.milestones, res.milestones) },
    }));
  };

  const reroute = () => api.run({ action: "reroute", ...plannerContext(profile), milestones });

  const decide = (accept: boolean) => {
    if (!proposal) return;
    recordActivity(
      rerouteDecisionEvent(proposal, accept),
      accept ? { roadmap: { milestones: applyReroute(milestones, proposal.milestones) } } : {}
    );
    api.reset();
  };

  const setStatus = (id: string, status: MilestoneStatus) => {
    const target = milestones.find((m) => m.id === id);
    const completed = target && status === "done";
    const change = {
      roadmap: { milestones: milestones.map((m) => (m.id === id ? { ...m, status } : m)) },
    };
    if (completed)
      recordActivity(makeEvent("Planner", "Milestone completed", target.title), change);
    else updateProfile(change);
  };

  return {
    chosenPath: profile.chosenPath,
    milestones,
    progress: roadmapProgress(milestones),
    slipped: findSlippedMilestones(milestones, todayIso()),
    proposal,
    loading: api.loading,
    error: api.error,
    generate,
    reroute,
    decide,
    setStatus,
  };
}
