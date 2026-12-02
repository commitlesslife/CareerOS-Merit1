"use client";

import {
  ProjectIdeaCard,
  ScoreSummary,
  SkillComparison,
  type Analysis,
} from "./report/GapReportParts";
import { ResumeBullets } from "./report/ResumeBullets";
import { SprintPlan } from "./report/SprintPlan";

export interface GapReportViewProps {
  analysis: Analysis;
  addedToRoadmap: boolean;
  onAddToRoadmap: () => void;
}

/** Renders the Hireability Gap report and 4-week sprint. */
export function GapReportView({ analysis, addedToRoadmap, onAddToRoadmap }: GapReportViewProps) {
  return (
    <div className="space-y-6" aria-live="polite">
      <ScoreSummary analysis={analysis} />
      <SkillComparison analysis={analysis} />
      <SprintPlan
        weeks={analysis.sprintWeeks}
        addedToRoadmap={addedToRoadmap}
        onAddToRoadmap={onAddToRoadmap}
      />
      <div className="grid gap-4 md:grid-cols-2">
        <ResumeBullets bullets={analysis.resumeBullets} />
        <ProjectIdeaCard idea={analysis.projectIdea} />
      </div>
    </div>
  );
}
