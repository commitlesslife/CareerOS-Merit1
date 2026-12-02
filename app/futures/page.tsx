"use client";

import { useMemo, useState } from "react";
import { GitBranch, LoaderCircle } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { FutureCard } from "@/components/futures/FutureCard";
import { ParentBriefPanel } from "@/components/futures/ParentBriefPanel";
import { PathPicker } from "@/components/futures/PathPicker";
import {
  Alert,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui";
import { makeEvent } from "@/lib/client/activity";
import { newId } from "@/lib/client/http";
import { useApiAction } from "@/lib/client/useApiAction";
import { toProfileBrief } from "@/lib/features/profile-brief";
import {
  MIN_PATHS,
  type FuturesRequest,
  type FuturesResponse,
} from "@/lib/features/futures/schemas";
import { suggestPaths } from "@/lib/features/futures/suggest";
import { LANGUAGE_LABELS } from "@/lib/language";
import { useProfile } from "@/lib/store";
import type { Language, ParallelFuture } from "@/lib/types";

export default function FuturesPage() {
  const { profile, updateProfile } = useProfile();
  const suggestions = useMemo(() => suggestPaths(profile), [profile]);
  const [selected, setSelected] = useState<string[]>([]);
  const api = useApiAction<FuturesRequest, FuturesResponse>("/api/futures");

  const futures = profile.futures;
  const insight = profile.futuresInsight;
  const chosenFuture = futures.find((f) => f.title === profile.chosenPath);

  const compare = async () => {
    const res = await api.run({ student: toProfileBrief(profile), paths: selected });
    if (!res) return;
    const { comparison } = res;
    const projected: ParallelFuture[] = comparison.futures.map((f) => ({
      ...f,
      id: newId("future"),
    }));
    updateProfile({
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
          `Compared ${projected.map((f) => f.title).join(" vs ")}. Shared skills to start now: ${comparison.sharedSkills.join(", ") || "none"}.`
        ),
        ...profile.activityLog,
      ],
    });
    setSelected([]);
  };

  const choose = (future: ParallelFuture) => {
    updateProfile({
      chosenPath: future.title,
      activityLog: [
        makeEvent(
          "Planner",
          "Path chosen",
          `${profile.name || "Student"} chose ${future.title}. Roadmap can now be built.`
        ),
        ...profile.activityLog,
      ],
    });
  };

  const logParentBrief = (futureTitle: string, language: Language) => {
    updateProfile({
      activityLog: [
        makeEvent(
          "Advocate",
          "Parent brief generated",
          `Explained ${futureTitle} to parents in ${LANGUAGE_LABELS[language]}.`
        ),
        ...profile.activityLog,
      ],
    });
  };

  return (
    <AppShell
      title="Parallel Futures"
      description="Branch your life: compare 2–3 career paths side by side from today to age 26."
    >
      <ErrorBoundary title="Parallel Futures hit a problem">
        <div className="space-y-8">
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2 text-brand-300">
                <GitBranch className="h-5 w-5" aria-hidden="true" />
                <CardTitle>Which futures do you want to see?</CardTitle>
              </div>
              <CardDescription>
                The Planner agent simulates each path: exams, cost, years to first salary, risk and
                a day in your life at 25 — grounded in our curated Indian education knowledge base.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <PathPicker
                suggestions={suggestions}
                selected={selected}
                onChange={setSelected}
                disabled={api.loading}
              />
              <Button onClick={compare} disabled={api.loading || selected.length < MIN_PATHS}>
                {api.loading ? (
                  <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" />
                ) : null}
                {api.loading
                  ? "Simulating your futures…"
                  : `Compare ${selected.length >= MIN_PATHS ? `${selected.length} ` : ""}futures`}
              </Button>
              {api.error ? <Alert>{api.error}</Alert> : null}
            </CardContent>
          </Card>

          {futures.length > 0 ? (
            <section aria-labelledby="futures-heading" className="space-y-4">
              <h2 id="futures-heading" className="text-xl font-semibold text-ink-100">
                Your futures, side by side
              </h2>
              <div
                className={`grid gap-4 ${futures.length === 3 ? "lg:grid-cols-3" : "md:grid-cols-2"}`}
              >
                {futures.map((future) => (
                  <FutureCard
                    key={future.id}
                    future={future}
                    chosen={future.title === profile.chosenPath}
                    onChoose={() => choose(future)}
                  />
                ))}
              </div>

              {insight ? (
                <Card>
                  <CardHeader>
                    <CardTitle>Planner&apos;s verdict</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <p className="text-sm leading-relaxed text-ink-200">{insight.verdict}</p>
                    {insight.sharedSkills.length > 0 ? (
                      <div>
                        <h3 className="text-sm font-semibold text-brand-200">
                          Merge plan — start these now, they help in every path
                        </h3>
                        <ul className="mt-2 flex flex-wrap gap-2">
                          {insight.sharedSkills.map((skill) => (
                            <li
                              key={skill}
                              className="rounded-full bg-brand-500/15 px-3 py-1 text-sm text-brand-100"
                            >
                              {skill}
                            </li>
                          ))}
                        </ul>
                      </div>
                    ) : null}
                    <p className="text-sm text-ink-300">
                      <strong className="text-ink-100">Switching later:</strong>{" "}
                      {insight.switchNote}
                    </p>
                  </CardContent>
                </Card>
              ) : null}
            </section>
          ) : null}

          {futures.length > 0 ? (
            <ParentBriefPanel
              key={profile.id}
              studentName={profile.name}
              defaultLanguage={profile.language}
              futures={futures}
              defaultFutureId={chosenFuture?.id ?? futures[0].id}
              onGenerated={logParentBrief}
            />
          ) : null}
        </div>
      </ErrorBoundary>
    </AppShell>
  );
}
