"use client";

import { AppShell } from "@/components/AppShell";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { GapJobDescriptionCard } from "@/components/gap/GapJobDescriptionCard";
import { GapReportView } from "@/components/gap/GapReportView";
import { PreviousGapReports } from "@/components/gap/PreviousGapReports";
import { useGapCompiler } from "@/components/gap/useGapCompiler";
import { makeEvent } from "@/lib/client/activity";
import { newId } from "@/lib/client/http";
import { applyReroute, sprintToMilestones, todayIso } from "@/lib/features/roadmap/milestones";
import { useProfile } from "@/lib/store";

export default function GapPage() {
  const { profile, updateProfile } = useProfile();
  const gap = useGapCompiler();
  const { analysis, reportId, setAddedReportId } = gap;

  const addToRoadmap = () => {
    if (!analysis || !reportId) return;
    const sprint = sprintToMilestones({
      sprint: analysis.sprintWeeks,
      role: analysis.targetRole,
      skills: analysis.missingSkills.map((m) => m.skill),
      startDate: todayIso(),
      makeId: (week) => newId(`m-sprint-w${week}`),
    });
    const pending = profile.roadmap.milestones.filter((m) => m.status !== "done");
    updateProfile({
      roadmap: { milestones: applyReroute(profile.roadmap.milestones, [...pending, ...sprint]) },
      activityLog: [
        makeEvent(
          "Planner",
          "Sprint added to roadmap",
          `${sprint.length} weekly milestones for ${analysis.targetRole} added to the roadmap.`
        ),
        ...profile.activityLog,
      ],
    });
    setAddedReportId(reportId);
  };

  return (
    <AppShell
      title="Dream Job Gap Compiler"
      description="Paste any job description. Get your Hireability score and the exact 4-week sprint to close the gap."
    >
      <ErrorBoundary title="Gap Compiler hit a problem">
        <div className="space-y-6">
          <GapJobDescriptionCard
            jd={gap.jd}
            loading={gap.loading}
            error={gap.error}
            onJdChange={gap.setJd}
            onCompile={() => void gap.compile()}
          />
          {analysis ? (
            <GapReportView
              analysis={analysis}
              addedToRoadmap={gap.addedReportId === reportId}
              onAddToRoadmap={addToRoadmap}
            />
          ) : (
            <PreviousGapReports reports={profile.gapReports} />
          )}
        </div>
      </ErrorBoundary>
    </AppShell>
  );
}
