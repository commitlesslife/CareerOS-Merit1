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

/** Turns a Planner comparison into the profile fields it updates. */
function comparisonChanges(
  profile: StudentProfile,
  comparison: FuturesComparison
): Partial<StudentProfile> {
  const projected: ParallelFuture[] = comparison.futures.map((f) => ({
    ...f,
    id: newId("future"),
  }));
  const titles = projected.map((f) => f.title).join(" vs ");
  const shared = comparison.sharedSkills.join(", ") || "none";
  return {
    futures: projected,
    futuresInsight: {
      verdict: comparison.verdict,
      sharedSkills: comparison.sharedSkills,
      switchNote: comparison.switchNote,
      comparedAt: new Date().toISOString(),
    },
    activityLog: [
      makeEvent(
        "Planner",
        "Simulated parallel futures",
        `Compared ${titles}. Shared skills to start now: ${shared}.`
      ),
      ...profile.activityLog,
    ],
  };
}

/** State and actions for Parallel Futures: pick paths, compare them, choose one, log parent briefs. */
export function useParallelFutures() {
  const { profile, updateProfile } = useProfile();
  const suggestions = useMemo(() => suggestPaths(profile), [profile]);
  const [selected, setSelected] = useState<string[]>([]);
  const api = useApiAction<FuturesRequest, FuturesResponse>("/api/futures");

  const compare = async () => {
    const res = await api.run({ student: toProfileBrief(profile), paths: selected });
    if (!res) return;
    updateProfile(comparisonChanges(profile, res.comparison));
    setSelected([]);
  };

  const choose = (future: ParallelFuture) => {
    const detail = `${profile.name || "Student"} chose ${future.title}. Roadmap can now be built.`;
    updateProfile({
      chosenPath: future.title,
      activityLog: [makeEvent("Planner", "Path chosen", detail), ...profile.activityLog],
    });
  };

  const logParentBrief = (futureTitle: string, language: Language) => {
    const detail = `Explained ${futureTitle} to parents in ${LANGUAGE_LABELS[language]}.`;
    updateProfile({
      activityLog: [
        makeEvent("Advocate", "Parent brief generated", detail),
        ...profile.activityLog,
      ],
    });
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
