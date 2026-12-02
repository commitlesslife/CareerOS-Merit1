"use client";

import { useEffect } from "react";
import { LoaderCircle, Map as MapIcon, Navigation, Sparkles } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { MilestoneList } from "@/components/roadmap/MilestoneList";
import {
  Alert,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  EmptyState,
  LinkButton,
  Progress,
} from "@/components/ui";
import { makeEvent } from "@/lib/client/activity";
import { useApiAction } from "@/lib/client/useApiAction";
import { toProfileBrief } from "@/lib/features/profile-brief";
import {
  applyReroute,
  findSlippedMilestones,
  markOverdue,
  roadmapProgress,
  todayIso,
} from "@/lib/features/roadmap/milestones";
import type { RoadmapRequest, RoadmapResponse } from "@/lib/features/roadmap/schemas";
import { useProfile } from "@/lib/store";
import type { MilestoneStatus } from "@/lib/types";

export default function RoadmapPage() {
  const { profile, hydrated, updateProfile } = useProfile();
  const api = useApiAction<RoadmapRequest, RoadmapResponse>("/api/roadmap");
  const milestones = profile.roadmap.milestones;
  const progress = roadmapProgress(milestones);
  const slipped = findSlippedMilestones(milestones, todayIso());
  const proposal = api.data?.kind === "reroute" ? api.data.proposal : null;

  // GPS behaviour: overdue milestones are flagged as missed as soon as the roadmap is opened.
  useEffect(() => {
    if (!hydrated) return;
    const updated = markOverdue(profile.roadmap.milestones, todayIso());
    if (updated !== profile.roadmap.milestones) updateProfile({ roadmap: { milestones: updated } });
  }, [hydrated, profile.roadmap.milestones, updateProfile]);

  const context = () => ({
    student: toProfileBrief(profile),
    chosenPath: profile.chosenPath,
    skills: profile.skills.map(({ name, level, verified }) => ({ name, level, verified })),
  });

  const generate = async () => {
    const res = await api.run({ action: "generate", ...context() });
    if (res?.kind !== "generated") return;
    updateProfile({
      roadmap: { milestones: applyReroute(milestones, res.milestones) },
      activityLog: [
        makeEvent(
          "Planner",
          "Roadmap generated",
          `${res.milestones.length} milestones for ${profile.chosenPath}. ${res.summary}`
        ),
        ...profile.activityLog,
      ],
    });
  };

  const reroute = () => api.run({ action: "reroute", ...context(), milestones });

  const decide = (accept: boolean) => {
    if (!proposal) return;
    updateProfile({
      ...(accept ? { roadmap: { milestones: applyReroute(milestones, proposal.milestones) } } : {}),
      activityLog: [
        makeEvent(
          "Planner",
          accept ? "Reroute approved" : "Reroute rejected",
          accept
            ? `${proposal.summary} ${proposal.changes.join(" · ")}`
            : "Student kept the current roadmap."
        ),
        ...profile.activityLog,
      ],
    });
    api.reset();
  };

  const setStatus = (id: string, status: MilestoneStatus) => {
    const target = milestones.find((m) => m.id === id);
    updateProfile({
      roadmap: { milestones: milestones.map((m) => (m.id === id ? { ...m, status } : m)) },
      ...(target && status === "done"
        ? {
            activityLog: [
              makeEvent("Planner", "Milestone completed", target.title),
              ...profile.activityLog,
            ],
          }
        : {}),
    });
  };

  return (
    <AppShell
      title="Career GPS Roadmap"
      description="Your dated route to the goal. Miss a turn? The Planner recalculates — you approve the new route."
    >
      <ErrorBoundary title="Roadmap hit a problem">
        {!profile.chosenPath ? (
          <EmptyState
            icon={MapIcon}
            title="Choose a destination first"
            description="Compare career paths in Parallel Futures and pick one — the Planner builds your roadmap from there."
            action={<LinkButton href="/futures">Go to Parallel Futures</LinkButton>}
          />
        ) : (
          <div className="grid gap-6 lg:grid-cols-3">
            <div className="space-y-6 lg:col-span-2">
              <Card>
                <CardHeader>
                  <p className="text-xs font-semibold uppercase tracking-wide text-ink-400">
                    Destination
                  </p>
                  <CardTitle className="text-xl">{profile.chosenPath}</CardTitle>
                  <Progress
                    value={progress.percent}
                    label={`${progress.done} of ${progress.total} milestones done`}
                    className="mt-3"
                  />
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex flex-wrap gap-2">
                    <Button
                      variant={milestones.length === 0 ? "primary" : "secondary"}
                      onClick={generate}
                      disabled={api.loading}
                    >
                      <Sparkles className="h-4 w-4" aria-hidden="true" />
                      {milestones.length === 0 ? "Build my roadmap" : "Add Planner milestones"}
                    </Button>
                    {slipped.length > 0 ? (
                      <Button onClick={reroute} disabled={api.loading}>
                        <Navigation className="h-4 w-4" aria-hidden="true" />
                        Recalculate route ({slipped.length} slipped)
                      </Button>
                    ) : null}
                  </div>
                  {api.loading ? (
                    <p role="status" className="flex items-center gap-2 text-sm text-ink-300">
                      <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" />
                      Planner is recalculating…
                    </p>
                  ) : null}
                  {api.error ? <Alert>{api.error}</Alert> : null}
                  {slipped.length > 0 && !proposal ? (
                    <Alert variant="info" title={`${slipped.length} milestone(s) slipped`}>
                      No guilt — ask the Planner for a new route that still reaches your goal.
                    </Alert>
                  ) : null}
                </CardContent>
              </Card>

              {proposal ? (
                <Card className="border-brand-500/50">
                  <CardHeader>
                    <CardTitle>Recalculated route — your approval needed</CardTitle>
                    <CardDescription>{proposal.summary}</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-5" aria-live="polite">
                    <ul className="list-disc space-y-1 pl-5 text-sm text-ink-200">
                      {proposal.changes.map((c) => (
                        <li key={c}>{c}</li>
                      ))}
                    </ul>
                    <div className="grid gap-6 md:grid-cols-2">
                      <section>
                        <h3 className="mb-3 text-sm font-semibold text-ink-300">Current route</h3>
                        <MilestoneList
                          label="Current milestones"
                          milestones={milestones.filter((m) => m.status !== "done")}
                        />
                      </section>
                      <section>
                        <h3 className="mb-3 text-sm font-semibold text-brand-200">New route</h3>
                        <MilestoneList
                          label="Proposed milestones"
                          milestones={proposal.milestones}
                        />
                      </section>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <Button onClick={() => decide(true)}>Approve new route</Button>
                      <Button variant="ghost" onClick={() => decide(false)}>
                        Keep my current route
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ) : null}

              <Card>
                <CardHeader>
                  <CardTitle>Milestones</CardTitle>
                  <CardDescription>
                    Update the status as you go — the agents watch this.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {milestones.length > 0 ? (
                    <MilestoneList
                      label="Roadmap milestones"
                      milestones={milestones}
                      onStatusChange={setStatus}
                    />
                  ) : (
                    <p className="text-sm text-ink-400">
                      No milestones yet — build your roadmap above.
                    </p>
                  )}
                </CardContent>
              </Card>
            </div>

            <Card className="h-fit">
              <CardHeader>
                <CardTitle>Route summary</CardTitle>
              </CardHeader>
              <CardContent>
                <dl className="grid grid-cols-3 gap-3 text-center">
                  <div className="rounded-xl bg-ink-900/70 p-3">
                    <dt className="text-xs text-ink-400">Done</dt>
                    <dd className="text-2xl font-semibold text-emerald-300">{progress.done}</dd>
                  </div>
                  <div className="rounded-xl bg-ink-900/70 p-3">
                    <dt className="text-xs text-ink-400">Missed</dt>
                    <dd className="text-2xl font-semibold text-rose-300">{progress.missed}</dd>
                  </div>
                  <div className="rounded-xl bg-ink-900/70 p-3">
                    <dt className="text-xs text-ink-400">Total</dt>
                    <dd className="text-2xl font-semibold text-ink-100">{progress.total}</dd>
                  </div>
                </dl>
              </CardContent>
            </Card>
          </div>
        )}
      </ErrorBoundary>
    </AppShell>
  );
}
