"use client";

import { useState } from "react";
import { makeEvent } from "@/lib/client/activity";
import { newId } from "@/lib/client/http";
import { useApiAction } from "@/lib/client/useApiAction";
import type { GapAnalysis, GapRequest, GapResponse } from "@/lib/features/gap/schemas";
import { toProfileBrief } from "@/lib/features/profile-brief";
import { applyReroute, sprintToMilestones, todayIso } from "@/lib/features/roadmap/milestones";
import { useProfile } from "@/lib/store";
import type { AgentEvent, GapReport, Milestone, StudentProfile } from "@/lib/types";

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

/** The report's weekly sprint as dated roadmap milestones starting today. */
function sprintMilestones(a: GapAnalysis): Milestone[] {
  return sprintToMilestones({
    sprint: a.sprintWeeks,
    role: a.targetRole,
    skills: a.missingSkills.map((m) => m.skill),
    startDate: todayIso(),
    makeId: (week) => newId(`m-sprint-w${week}`),
  });
}

/** Adds the sprint after the milestones still to do, keeping the ones already done. */
function withSprint(profile: StudentProfile, sprint: Milestone[]): Partial<StudentProfile> {
  const pending = profile.roadmap.milestones.filter((m) => m.status !== "done");
  return {
    roadmap: { milestones: applyReroute(profile.roadmap.milestones, [...pending, ...sprint]) },
  };
}

/**
 * Job-description input, the Gap Compiler call that saves each report to the profile,
 * and the action that turns a report's sprint into roadmap milestones.
 */
export function useGapCompiler() {
  const { profile, recordActivity } = useProfile();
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
    recordActivity(compiledEvent(res.analysis), (current) => ({
      gapReports: [report, ...current.gapReports].slice(0, 10),
    }));
  };

  const addToRoadmap = () => {
    const analysis = api.data?.analysis;
    if (!analysis || !reportId) return;
    const sprint = sprintMilestones(analysis);
    const detail = `${sprint.length} weekly milestones for ${analysis.targetRole} added to the roadmap.`;
    recordActivity(makeEvent("Planner", "Sprint added to roadmap", detail), (current) =>
      withSprint(current, sprint)
    );
    setAddedReportId(reportId);
  };

  return {
    jd,
    setJd,
    analysis: api.data?.analysis,
    previousReports: profile.gapReports,
    addedToRoadmap: reportId !== null && addedReportId === reportId,
    addToRoadmap,
    loading: api.loading,
    error: api.error,
    compile,
  };
}
