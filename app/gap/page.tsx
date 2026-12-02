"use client";

import { useId, useState } from "react";
import { LoaderCircle, Target } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { GapReportView } from "@/components/gap/GapReportView";
import {
  Alert,
  Badge,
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
import { SAMPLE_JOB_DESCRIPTION } from "@/lib/features/gap/sample";
import { MIN_JD_CHARS, type GapRequest, type GapResponse } from "@/lib/features/gap/schemas";
import { toProfileBrief } from "@/lib/features/profile-brief";
import { applyReroute, sprintToMilestones, todayIso } from "@/lib/features/roadmap/milestones";
import { useProfile } from "@/lib/store";
import type { GapReport } from "@/lib/types";

export default function GapPage() {
  const { profile, updateProfile } = useProfile();
  const [jd, setJd] = useState("");
  const [addedReportId, setAddedReportId] = useState<string | null>(null);
  const [reportId, setReportId] = useState<string | null>(null);
  const api = useApiAction<GapRequest, GapResponse>("/api/gap");
  const jdId = useId();
  const jdHelpId = useId();
  const analysis = api.data?.analysis;

  const compile = async () => {
    const res = await api.run({
      student: toProfileBrief(profile),
      skills: profile.skills.map(({ name, level, verified }) => ({ name, level, verified })),
      jobDescription: jd,
    });
    if (!res) return;
    const a = res.analysis;
    const report: GapReport = {
      id: newId("gap"),
      targetRole: a.targetRole,
      company: a.company || undefined,
      hireabilityScore: a.hireabilityScore,
      missingSkills: a.missingSkills.map((m) => m.skill),
      sprintWeeks: a.sprintWeeks,
      createdAt: new Date().toISOString(),
      verdict: a.verdict,
      matchedSkills: a.matchedSkills.map((m) => m.skill),
      resumeBullets: a.resumeBullets,
      projectIdea: a.projectIdea,
    };
    setReportId(report.id);
    updateProfile({
      gapReports: [report, ...profile.gapReports].slice(0, 10),
      activityLog: [
        makeEvent(
          "Planner",
          `Gap compiled: ${a.targetRole}`,
          `Hireability ${a.hireabilityScore}/100. Top gaps: ${a.missingSkills
            .slice(0, 3)
            .map((m) => m.skill)
            .join(", ")}.`
        ),
        ...profile.activityLog,
      ],
    });
  };

  const addToRoadmap = () => {
    if (!analysis || !reportId) return;
    const sprint = sprintToMilestones(
      analysis.sprintWeeks,
      analysis.targetRole,
      analysis.missingSkills.map((m) => m.skill),
      todayIso(),
      (week) => newId(`m-sprint-w${week}`)
    );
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
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2 text-brand-300">
                <Target className="h-5 w-5" aria-hidden="true" />
                <CardTitle>Which role do you want?</CardTitle>
              </div>
              <CardDescription>
                Your verified skills count fully; self-reported skills count about half. Verify
                skills in Proof of Work to raise your score.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <label htmlFor={jdId} className="text-sm font-medium text-ink-200">
                Job or internship description
              </label>
              <textarea
                id={jdId}
                rows={9}
                maxLength={8000}
                value={jd}
                aria-describedby={jdHelpId}
                onChange={(e) => setJd(e.target.value)}
                placeholder="Paste the full description from LinkedIn, Internshala, a careers page…"
                className="w-full rounded-xl border border-ink-700 bg-paper p-3 text-sm text-ink-100 placeholder:text-ink-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400"
              />
              <p id={jdHelpId} className="text-xs text-ink-400">
                {jd.trim().length}/8000 characters · minimum {MIN_JD_CHARS}
              </p>
              <div className="flex flex-wrap gap-2">
                <Button onClick={compile} disabled={api.loading || jd.trim().length < MIN_JD_CHARS}>
                  {api.loading ? (
                    <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" />
                  ) : null}
                  {api.loading ? "Compiling your gap…" : "Compile my gap"}
                </Button>
                <Button
                  variant="ghost"
                  onClick={() => setJd(SAMPLE_JOB_DESCRIPTION)}
                  disabled={api.loading}
                >
                  Try a sample SDE internship
                </Button>
              </div>
              {api.error ? <Alert>{api.error}</Alert> : null}
            </CardContent>
          </Card>

          {analysis ? (
            <GapReportView
              analysis={analysis}
              addedToRoadmap={addedReportId === reportId}
              onAddToRoadmap={addToRoadmap}
            />
          ) : null}

          {!analysis && profile.gapReports.length > 0 ? (
            <Card>
              <CardHeader>
                <CardTitle>Previous reports</CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2">
                  {profile.gapReports.map((r) => (
                    <li
                      key={r.id}
                      className="flex flex-wrap items-center gap-2 text-sm text-ink-200"
                    >
                      <Badge variant="teal">{r.hireabilityScore}/100</Badge>
                      {r.targetRole}
                      {r.company ? <span className="text-ink-400">· {r.company}</span> : null}
                      <span className="text-xs text-ink-400">
                        {new Date(r.createdAt).toLocaleDateString("en-IN")}
                      </span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          ) : null}
        </div>
      </ErrorBoundary>
    </AppShell>
  );
}
