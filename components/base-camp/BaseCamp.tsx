"use client";

import { CareerAreasGrid } from "@/components/career-areas/CareerAreasGrid";
import { careerReadiness } from "@/lib/features/base-camp/readiness";
import { baseCampSummary } from "@/lib/features/base-camp/summary";
import { todayIso } from "@/lib/features/roadmap/milestones";
import { useProfile } from "@/lib/store";
import { ContinueCard } from "./ContinueCard";
import { DeadlinesCard, GlanceStats } from "./GlanceCards";
import { ReadinessCard } from "./ReadinessCard";
import { TodayPlanner } from "./TodayPlanner";
import { useTodayPlan } from "./useTodayPlan";

/** Home dashboard: progress, the next step, today's plan, readiness, what needs attention and the eight areas. */
export function BaseCamp() {
  const { profile, hydrated } = useProfile();
  const summary = baseCampSummary(profile, hydrated ? todayIso() : null);
  const planner = useTodayPlan(summary);

  return (
    <div className="grid gap-5 lg:grid-cols-3">
      <ContinueCard summary={summary} />
      <DeadlinesCard summary={summary} />
      <GlanceStats summary={summary} />
      <div className="lg:col-span-2">
        <TodayPlanner planner={planner} />
      </div>
      <ReadinessCard readiness={careerReadiness(profile)} />
      <div className="mt-4 lg:col-span-3">
        <CareerAreasGrid
          headingId="base-camp-areas"
          title="Your Career OS, area by area"
          intro="Every part of the journey, from choosing a stream to landing the job, and where to do it."
        />
      </div>
    </div>
  );
}
