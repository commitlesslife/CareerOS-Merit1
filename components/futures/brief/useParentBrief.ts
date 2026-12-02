"use client";

import { useState } from "react";
import { useApiAction } from "@/lib/client/useApiAction";
import type { ParentBriefRequest, ParentBriefResponse } from "@/lib/features/parents/schemas";
import type { Language, ParallelFuture } from "@/lib/types";

export interface ParentBriefPanelProps {
  studentName: string;
  defaultLanguage: Language;
  futures: ParallelFuture[];
  defaultFutureId: string;
  onGenerated: (futureTitle: string, language: Language) => void;
}

/** The parts of a future the parent-brief API needs. */
export function briefFuture(future: ParallelFuture): ParentBriefRequest["future"] {
  return {
    title: future.title,
    streamOrDegree: future.streamOrDegree,
    keyExams: future.keyExams,
    estimatedCostInr: future.estimatedCostInr,
    yearsToEarning: future.yearsToEarning,
    salaryRangeInr: future.salaryRangeInr,
    riskLevel: future.riskLevel,
    dayInLifeAt25: future.dayInLifeAt25,
  };
}

/** Selected path, language and parental concern, plus the call that writes the brief. */
export function useParentBrief({
  studentName,
  defaultLanguage,
  futures,
  defaultFutureId,
  onGenerated,
}: ParentBriefPanelProps) {
  const [language, setLanguage] = useState<Language>(defaultLanguage);
  const [futureId, setFutureId] = useState(defaultFutureId);
  const [concern, setConcern] = useState("");
  const api = useApiAction<ParentBriefRequest, ParentBriefResponse>("/api/parent-brief");

  const future = futures.find((f) => f.id === futureId) ?? futures[0];

  const generate = async () => {
    if (!future) return;
    const res = await api.run({ studentName, language, concern, future: briefFuture(future) });
    if (res) onGenerated(future.title, language);
  };

  return { future, language, setLanguage, setFutureId, concern, setConcern, api, generate };
}
