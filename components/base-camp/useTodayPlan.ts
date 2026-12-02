"use client";

import { useState } from "react";
import { makeEvent } from "@/lib/client/activity";
import { useApiAction } from "@/lib/client/useApiAction";
import { todayPlanRequest } from "@/lib/features/base-camp/request";
import type { TodayPlanRequest, TodayPlanResponse } from "@/lib/features/base-camp/schemas";
import type { BaseCampSummary } from "@/lib/features/base-camp/summary";
import { useProfile } from "@/lib/store";

/** "I have X minutes today": the chosen budget, and the plan Planner makes for it. */
export function useTodayPlan(summary: BaseCampSummary) {
  const { profile, updateProfile } = useProfile();
  const api = useApiAction<TodayPlanRequest, TodayPlanResponse>("/api/today-plan");
  const [minutes, setMinutes] = useState(30);

  const plan = async () => {
    const res = await api.run(todayPlanRequest(profile, summary, minutes));
    if (!res) return;
    updateProfile({
      activityLog: [
        makeEvent("Planner", "Planned today", `${minutes} minutes: ${res.plan.focus}`),
        ...profile.activityLog,
      ],
    });
  };

  return {
    minutes,
    setMinutes,
    plan,
    result: api.data?.plan ?? null,
    loading: api.loading,
    error: api.error,
  };
}

export type TodayPlanState = ReturnType<typeof useTodayPlan>;
