"use client";

import { useState } from "react";
import { makeEvent } from "@/lib/client/activity";
import { newId } from "@/lib/client/http";
import { useApiAction } from "@/lib/client/useApiAction";
import type { GapAnalysis, GapRequest, GapResponse } from "@/lib/features/gap/schemas";
import { toProfileBrief } from "@/lib/features/profile-brief";
import { useProfile } from "@/lib/store";
import type { AgentEvent, GapReport } from "@/lib/types";

function toGapReport(a: GapAnalysis): GapReport {
  return {
    id: newId("gap"),
    targetRole: a.targetRole,
    company: a.company || undefined,
    hireabilityScore: a.hireabilityScore,
    missingSkills: a.missingSkills.map((m) => m.skill),
    sprintWeeks: a.sprintWeeks,
    createdAt: new Date().toISOString(),
    verdict: a.verdict,
    matchedSkills: a.matchedSkills.map((m) => m.skill),
    resumeBullets: a.resumeBullets,
    projectIdea: a.projectIdea,
  };
}

function compiledEvent(a: GapAnalysis): AgentEvent {
  const topGaps = a.missingSkills
    .slice(0, 3)
    .map((m) => m.skill)
    .join(", ");
  return makeEvent(
    "Planner",
    `Gap compiled: ${a.targetRole}`,
    `Hireability ${a.hireabilityScore}/100. Top gaps: ${topGaps}.`
  );
}

/** Job-description input and the Gap Compiler call that saves each report to the profile. */
export function useGapCompiler() {
  const { profile, updateProfile } = useProfile();
  const [jd, setJd] = useState("");
  const [addedReportId, setAddedReportId] = useState<string | null>(null);
  const [reportId, setReportId] = useState<string | null>(null);
  const api = useApiAction<GapRequest, GapResponse>("/api/gap");

  const compile = async () => {
    const res = await api.run({
      student: toProfileBrief(profile),
      skills: profile.skills.map(({ name, level, verified }) => ({ name, level, verified })),
      jobDescription: jd,
    });
    if (!res) return;
    const report = toGapReport(res.analysis);
    setReportId(report.id);
    updateProfile({
      gapReports: [report, ...profile.gapReports].slice(0, 10),
      activityLog: [compiledEvent(res.analysis), ...profile.activityLog],
    });
  };

  return {
    jd,
    setJd,
    analysis: api.data?.analysis,
    reportId,
    addedReportId,
    setAddedReportId,
    loading: api.loading,
    error: api.error,
    compile,
  };
}
