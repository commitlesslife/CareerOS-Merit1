"use client";

import { AppShell } from "@/components/AppShell";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { GapJobDescriptionCard } from "@/components/gap/GapJobDescriptionCard";
import { GapReportView } from "@/components/gap/GapReportView";
import { PreviousGapReports } from "@/components/gap/PreviousGapReports";
import { useGapCompiler } from "@/components/gap/useGapCompiler";

export default function GapPage() {
  const gap = useGapCompiler();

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
          {gap.analysis ? (
            <GapReportView
              analysis={gap.analysis}
              addedToRoadmap={gap.addedToRoadmap}
              onAddToRoadmap={gap.addToRoadmap}
            />
          ) : (
            <PreviousGapReports reports={gap.previousReports} />
          )}
        </div>
      </ErrorBoundary>
    </AppShell>
  );
}
