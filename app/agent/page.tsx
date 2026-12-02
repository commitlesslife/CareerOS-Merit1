"use client";

import { useEffect, useState } from "react";
import { ExternalLink, LoaderCircle, Play } from "lucide-react";
import { AgentActivityFeed } from "@/components/AgentActivityFeed";
import { AgentChat } from "@/components/agent/AgentChat";
import { AgentTeam } from "@/components/agent/AgentTeam";
import { ApprovalsPanel } from "@/components/agent/ApprovalsPanel";
import { OpportunityList } from "@/components/agent/OpportunityList";
import { TelegramConnect } from "@/components/agent/TelegramConnect";
import { WeeklyPlanCard } from "@/components/agent/WeeklyPlanCard";
import { AppShell } from "@/components/AppShell";
import { ErrorBoundary } from "@/components/ErrorBoundary";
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
import { useApiAction } from "@/lib/client/useApiAction";
import { resolveApproval } from "@/lib/features/agent/approvals";
import type { AgentCycleRequest, AgentCycleResponse } from "@/lib/features/agent/cycle-schemas";
import { SPEECH_LANG } from "@/lib/language";
import { useProfile } from "@/lib/store";
import type { AgentEvent } from "@/lib/types";
import { isSafeHttpsUrl } from "@/lib/url";

const REVEAL_MS = 650;

const TELEGRAM_NOTE: Record<AgentCycleResponse["telegram"], string> = {
  sent: "Digest sent to your Telegram.",
  "not-linked": "Connect Telegram to get this digest on your phone.",
  "not-configured": "Telegram is not configured on the server.",
  failed: "Telegram delivery failed — everything is still saved here.",
};

function prefersReducedMotion(): boolean {
  return (
    typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

export default function AgentPage() {
  const { profile, setProfile, updateProfile } = useProfile();
  const [liveSearch, setLiveSearch] = useState(false);
  const [liveEvents, setLiveEvents] = useState<AgentEvent[]>([]);
  const [revealed, setRevealed] = useState(0);
  const api = useApiAction<AgentCycleRequest, AgentCycleResponse>("/api/agent/cycle");
  const result = api.data;
  const revealing = revealed < liveEvents.length;

  // Reveal cycle events one by one so the audience can follow the agents.
  useEffect(() => {
    if (!revealing) return;
    const timer = setTimeout(() => setRevealed((n) => n + 1), REVEAL_MS);
    return () => clearTimeout(timer);
  }, [revealing, revealed]);

  const runCycle = async () => {
    setLiveEvents([]);
    setRevealed(0);
    const res = await api.run({ profile, liveSearch });
    if (!res) return;
    const known = new Set(profile.opportunities.map((o) => o.id));
    updateProfile({
      weeklyPlans: [res.weeklyPlan, ...profile.weeklyPlans].slice(0, 12),
      opportunities: [
        ...res.newOpportunities.filter((o) => !known.has(o.id)),
        ...profile.opportunities,
      ].slice(0, 50),
      pendingApprovals: [...res.newApprovals, ...profile.pendingApprovals].slice(0, 50),
      activityLog: [...[...res.events].reverse(), ...profile.activityLog],
    });
    setLiveEvents(res.events);
    setRevealed(prefersReducedMotion() ? res.events.length : 1);
  };

  const decide = (id: string, approve: boolean) => {
    const changes = resolveApproval(profile, id, approve ? "approved" : "rejected");
    if (!changes) return;
    const approval = profile.pendingApprovals.find((a) => a.id === id);
    updateProfile({
      ...changes,
      activityLog: [
        makeEvent(
          approval?.agent ?? "Orchestrator",
          approve ? "Approved by student" : "Declined by student",
          approval?.title ?? ""
        ),
        ...profile.activityLog,
      ],
    });
  };

  const toggleTask = (taskId: string) => {
    const [current, ...rest] = profile.weeklyPlans;
    if (!current) return;
    updateProfile({
      weeklyPlans: [
        {
          ...current,
          tasks: current.tasks.map((t) => (t.id === taskId ? { ...t, done: !t.done } : t)),
        },
        ...rest,
      ],
    });
  };

  const shownEvents = liveEvents.slice(0, revealed);
  const pendingCount = profile.pendingApprovals.filter((a) => a.status === "pending").length;

  return (
    <AppShell
      title="Career Agent HQ"
      description="Your agent team works every week — finding, planning and reminding. You stay in control of every decision."
    >
      <ErrorBoundary title="Agent HQ hit a problem">
        <div className="grid gap-6 lg:grid-cols-5">
          <div className="space-y-6 lg:col-span-3">
            <Card>
              <CardHeader>
                <CardTitle>Weekly agent cycle</CardTitle>
                <CardDescription>
                  Planner checks your roadmap and reroutes slipped milestones → Scout matches
                  opportunities → Planner writes this week&apos;s plan → Advocate sends your digest.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <AgentTeam liveEvents={shownEvents} running={api.loading || revealing} />
                <div className="flex flex-wrap items-center gap-4">
                  <Button onClick={runCycle} disabled={api.loading || revealing} size="lg">
                    {api.loading ? (
                      <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" />
                    ) : (
                      <Play className="h-4 w-4" aria-hidden="true" />
                    )}
                    {api.loading ? "Agents are working…" : "Run my weekly cycle"}
                  </Button>
                  <label className="flex cursor-pointer items-center gap-2 text-sm text-ink-300">
                    <input
                      type="checkbox"
                      checked={liveSearch}
                      onChange={(e) => setLiveSearch(e.target.checked)}
                      className="h-4 w-4 accent-brand-500"
                    />
                    Also scan live with Google Search
                  </label>
                </div>
                {api.error ? <Alert>{api.error}</Alert> : null}
                {shownEvents.length > 0 ? (
                  <section
                    aria-label="This cycle"
                    className="rounded-xl border border-ink-800 bg-ink-950/50 p-4"
                  >
                    <AgentActivityFeed events={shownEvents} />
                    {!revealing && result ? (
                      <p className="mt-4 text-xs text-ink-400">{TELEGRAM_NOTE[result.telegram]}</p>
                    ) : null}
                  </section>
                ) : null}
                {!revealing && result && result.liveLeads.length > 0 ? (
                  <section aria-labelledby="live-leads" className="space-y-2">
                    <h3 id="live-leads" className="text-sm font-semibold text-ink-100">
                      Live finds from Google Search
                    </h3>
                    {result.liveSummary ? (
                      <p className="whitespace-pre-line text-sm text-ink-300">
                        {result.liveSummary}
                      </p>
                    ) : null}
                    <ul className="space-y-1">
                      {result.liveLeads
                        .filter((l) => isSafeHttpsUrl(l.uri))
                        .map((l) => (
                          <li key={l.uri}>
                            <a
                              href={l.uri}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-sm text-brand-300 hover:text-brand-200"
                            >
                              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                              {l.title}
                              <span className="sr-only"> (opens in new tab)</span>
                            </a>
                          </li>
                        ))}
                    </ul>
                  </section>
                ) : null}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>
                  Waiting for your decision{pendingCount > 0 ? ` (${pendingCount})` : ""}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ApprovalsPanel approvals={profile.pendingApprovals} onDecide={decide} />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>This week&apos;s plan</CardTitle>
              </CardHeader>
              <CardContent>
                <WeeklyPlanCard plan={profile.weeklyPlans[0]} onToggle={toggleTask} />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Ask your Career Agent</CardTitle>
                <CardDescription>
                  The agent reads your profile and uses tools — knowledge base, opportunity matcher,
                  roadmap — to answer.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <AgentChat
                  profile={profile}
                  speechLang={SPEECH_LANG[profile.language]}
                  onProfileUpdate={setProfile}
                />
              </CardContent>
            </Card>
          </div>

          <div className="space-y-6 lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle>Opportunity radar</CardTitle>
                <CardDescription>
                  Explainable matches — approve one to add a deadline reminder.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <OpportunityList opportunities={profile.opportunities} />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Telegram alerts</CardTitle>
              </CardHeader>
              <CardContent>
                <TelegramConnect
                  chatId={profile.telegramChatId}
                  onLinked={(chatId) =>
                    updateProfile({
                      telegramChatId: chatId,
                      activityLog: [
                        makeEvent(
                          "Advocate",
                          "Telegram connected",
                          "Weekly digests will be sent to your phone."
                        ),
                        ...profile.activityLog,
                      ],
                    })
                  }
                  onUnlink={() => updateProfile({ telegramChatId: "" })}
                />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Activity feed</CardTitle>
                <CardDescription>
                  Everything your agents have done ({profile.activityLog.length} events)
                </CardDescription>
              </CardHeader>
              <CardContent className="max-h-[28rem] overflow-y-auto">
                <AgentActivityFeed events={profile.activityLog} />
              </CardContent>
            </Card>
          </div>
        </div>
      </ErrorBoundary>
    </AppShell>
  );
}
