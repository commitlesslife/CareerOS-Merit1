"use client";

import { baseCampSummary } from "@/lib/features/base-camp/summary";
import { todayIso } from "@/lib/features/roadmap/milestones";
import { useProfile } from "@/lib/store";
import { ContinueCard } from "./ContinueCard";
import { DeadlinesCard, GlanceStats } from "./GlanceCards";
import { TodayPlanner } from "./TodayPlanner";
import { useTodayPlan } from "./useTodayPlan";

/** Home dashboard: progress, the next step, today's plan and what needs attention. */
export function BaseCamp() {
  const { profile, hydrated } = useProfile();
  const summary = baseCampSummary(profile, hydrated ? todayIso() : null);
  const planner = useTodayPlan(summary);

  return (
    <div className="grid gap-5 lg:grid-cols-3">
      <ContinueCard summary={summary} />
      <DeadlinesCard summary={summary} />
      <GlanceStats summary={summary} />
      <div className="lg:col-span-3">
        <TodayPlanner planner={planner} />
      </div>
    </div>
  );
}
