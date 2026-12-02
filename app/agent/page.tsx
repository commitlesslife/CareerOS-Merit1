"use client";

import { AgentCycleCard } from "@/components/agent/AgentCycleCard";
import {
  ActivityLogCard,
  ApprovalsCard,
  AskAgentCard,
  OpportunityRadarCard,
  TelegramAlertsCard,
  ThisWeekCard,
} from "@/components/agent/AgentHqCards";
import { useAgentCycle } from "@/components/agent/useAgentCycle";
import { useAgentDecisions } from "@/components/agent/useAgentDecisions";
import { AppShell } from "@/components/AppShell";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { ApplicationTracker } from "@/components/tracker/ApplicationTracker";
import { useApplications } from "@/components/tracker/useApplications";
import { fromOpportunity } from "@/lib/features/tracker/pipeline";
import { useProfile } from "@/lib/store";

export default function AgentPage() {
  const { profile, setProfile } = useProfile();
  const cycle = useAgentCycle();
  const actions = useAgentDecisions();
  const tracker = useApplications();

  return (
    <AppShell
      title="Career Agent HQ"
      description="Your agent team works every week — finding, planning and reminding. You stay in control of every decision."
    >
      <ErrorBoundary title="Agent HQ hit a problem">
        <div className="grid gap-6 lg:grid-cols-5">
          <div className="space-y-6 lg:col-span-3">
            <AgentCycleCard
              liveSearch={cycle.liveSearch}
              loading={cycle.loading}
              revealing={cycle.revealing}
              error={cycle.error}
              shownEvents={cycle.shownEvents}
              result={cycle.result}
              onLiveSearchChange={cycle.setLiveSearch}
              onRun={() => void cycle.runCycle()}
            />
            <ApprovalsCard approvals={profile.pendingApprovals} onDecide={actions.decide} />
            <ThisWeekCard plan={profile.weeklyPlans[0]} onToggle={actions.toggleTask} />
            <AskAgentCard profile={profile} onProfileUpdate={setProfile} />
          </div>

          <div className="space-y-6 lg:col-span-2">
            <OpportunityRadarCard
              opportunities={profile.opportunities}
              trackedIds={tracker.trackedIds}
              onTrack={(o) => tracker.add(fromOpportunity(o, new Date().toISOString()))}
            />
            <ApplicationTracker tracker={tracker} />
            <TelegramAlertsCard
              chatId={profile.telegramChatId}
              onLinked={actions.linkTelegram}
              onUnlink={actions.unlinkTelegram}
            />
            <ActivityLogCard events={profile.activityLog} />
          </div>
        </div>
      </ErrorBoundary>
    </AppShell>
  );
}
