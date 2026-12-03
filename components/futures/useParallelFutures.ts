"use client";

import { useMemo, useState } from "react";
import { makeEvent } from "@/lib/client/activity";
import { newId } from "@/lib/client/http";
import { useApiAction } from "@/lib/client/useApiAction";
import { toProfileBrief } from "@/lib/features/profile-brief";
import type {
  FuturesComparison,
  FuturesRequest,
  FuturesResponse,
} from "@/lib/features/futures/schemas";
import { suggestPaths } from "@/lib/features/futures/suggest";
import { LANGUAGE_LABELS } from "@/lib/language";
import { useProfile } from "@/lib/store";
import type { Language, ParallelFuture, StudentProfile } from "@/lib/types";

/** The activity-feed entry for a finished comparison. */
function comparisonEvent(comparison: FuturesComparison) {
  const titles = comparison.futures.map((f) => f.title).join(" vs ");
  const shared = comparison.sharedSkills.join(", ") || "none";
  return makeEvent(
    "Planner",
    "Simulated parallel futures",
    `Compared ${titles}. Shared skills to start now: ${shared}.`
  );
}

/** Turns a Planner comparison into the profile fields it updates. */
function comparisonChanges(comparison: FuturesComparison): Partial<StudentProfile> {
  const projected: ParallelFuture[] = comparison.futures.map((f) => ({
    ...f,
    id: newId("future"),
  }));
  return {
    futures: projected,
    futuresInsight: {
      verdict: comparison.verdict,
      sharedSkills: comparison.sharedSkills,
      switchNote: comparison.switchNote,
      comparedAt: new Date().toISOString(),
    },
  };
}

/** State and actions for Parallel Futures: pick paths, compare them, choose one, log parent briefs. */
export function useParallelFutures() {
  const { profile, recordActivity } = useProfile();
  const suggestions = useMemo(() => suggestPaths(profile), [profile]);
  const [selected, setSelected] = useState<string[]>([]);
  const api = useApiAction<FuturesRequest, FuturesResponse>("/api/futures");

  const compare = async () => {
    const res = await api.run({ student: toProfileBrief(profile), paths: selected });
    if (!res) return;
    recordActivity(comparisonEvent(res.comparison), comparisonChanges(res.comparison));
    setSelected([]);
  };

  const choose = (future: ParallelFuture) => {
    const detail = `${profile.name || "Student"} chose ${future.title}. Roadmap can now be built.`;
    recordActivity(makeEvent("Planner", "Path chosen", detail), { chosenPath: future.title });
  };

  const logParentBrief = (futureTitle: string, language: Language) => {
    const detail = `Explained ${futureTitle} to parents in ${LANGUAGE_LABELS[language]}.`;
    recordActivity(makeEvent("Advocate", "Parent brief generated", detail));
  };

  return {
    profile,
    suggestions,
    selected,
    setSelected,
    loading: api.loading,
    error: api.error,
    compare,
    choose,
    logParentBrief,
  };
}
