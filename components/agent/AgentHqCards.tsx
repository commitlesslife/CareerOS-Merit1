import { AgentActivityFeed } from "@/components/AgentActivityFeed";
import { AgentChat } from "@/components/agent/AgentChat";
import { ApprovalsPanel } from "@/components/agent/ApprovalsPanel";
import { OpportunityList, type OpportunityListProps } from "@/components/agent/OpportunityList";
import { TelegramConnect } from "@/components/agent/TelegramConnect";
import { WeeklyPlanCard } from "@/components/agent/WeeklyPlanCard";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui";
import { SPEECH_LANG } from "@/lib/language";
import type { AgentEvent, PendingApproval, StudentProfile, WeeklyPlan } from "@/lib/types";

/** Pending agent proposals that wait for the student's approve / decline decision. */
export function ApprovalsCard({
  approvals,
  onDecide,
}: {
  approvals: PendingApproval[];
  onDecide: (id: string, approve: boolean) => void;
}) {
  const pendingCount = approvals.filter((a) => a.status === "pending").length;
  return (
    <Card>
      <CardHeader>
        <CardTitle>
          Waiting for your decision{pendingCount > 0 ? ` (${pendingCount})` : ""}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <ApprovalsPanel approvals={approvals} onDecide={onDecide} />
      </CardContent>
    </Card>
  );
}

/** The current week's plan with tickable tasks. */
export function ThisWeekCard({
  plan,
  onToggle,
}: {
  plan: WeeklyPlan | undefined;
  onToggle: (taskId: string) => void;
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>This week&apos;s plan</CardTitle>
      </CardHeader>
      <CardContent>
        <WeeklyPlanCard plan={plan} onToggle={onToggle} />
      </CardContent>
    </Card>
  );
}

/** Free-form chat with the tool-using Career Agent. */
export function AskAgentCard({
  profile,
  onProfileUpdate,
}: {
  profile: StudentProfile;
  onProfileUpdate: (next: StudentProfile) => void;
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Ask your Career Agent</CardTitle>
        <CardDescription>
          The agent reads your profile and uses tools — knowledge base, opportunity matcher, roadmap
          — to answer.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <AgentChat
          profile={profile}
          speechLang={SPEECH_LANG[profile.language]}
          onProfileUpdate={onProfileUpdate}
        />
      </CardContent>
    </Card>
  );
}

/** Explainable opportunity matches found by the Scout. */
export function OpportunityRadarCard({ opportunities, trackedIds, onTrack }: OpportunityListProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Opportunity radar</CardTitle>
        <CardDescription>
          Explainable matches — approve one to add a deadline reminder.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <OpportunityList opportunities={opportunities} trackedIds={trackedIds} onTrack={onTrack} />
      </CardContent>
    </Card>
  );
}

/** Connect or disconnect Telegram for weekly digests. */
export function TelegramAlertsCard({
  chatId,
  onLinked,
  onUnlink,
}: {
  chatId: string;
  onLinked: (chatId: string) => void;
  onUnlink: () => void;
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Telegram alerts</CardTitle>
      </CardHeader>
      <CardContent>
        <TelegramConnect chatId={chatId} onLinked={onLinked} onUnlink={onUnlink} />
      </CardContent>
    </Card>
  );
}

/** Scrollable log of everything the agents have done. */
export function ActivityLogCard({ events }: { events: AgentEvent[] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Activity feed</CardTitle>
        <CardDescription>Everything your agents have done ({events.length} events)</CardDescription>
      </CardHeader>
      <CardContent className="max-h-[28rem] overflow-y-auto">
        <AgentActivityFeed events={events} />
      </CardContent>
    </Card>
  );
}
