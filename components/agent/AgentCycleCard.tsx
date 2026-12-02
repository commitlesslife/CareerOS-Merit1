import { LoaderCircle, Play } from "lucide-react";
import { AgentActivityFeed } from "@/components/AgentActivityFeed";
import { AgentLiveLeads } from "@/components/agent/AgentLiveLeads";
import { AgentTeam } from "@/components/agent/AgentTeam";
import {
  Alert,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui";
import type { AgentCycleResponse } from "@/lib/features/agent/cycle-schemas";
import type { AgentEvent } from "@/lib/types";

const TELEGRAM_NOTE: Record<AgentCycleResponse["telegram"], string> = {
  sent: "Digest sent to your Telegram.",
  "not-linked": "Connect Telegram to get this digest on your phone.",
  "not-configured": "Telegram is not configured on the server.",
  failed: "Telegram delivery failed — everything is still saved here.",
};

export interface AgentCycleCardProps {
  liveSearch: boolean;
  loading: boolean;
  revealing: boolean;
  error: string | null;
  shownEvents: AgentEvent[];
  result: AgentCycleResponse | null;
  onLiveSearchChange: (value: boolean) => void;
  onRun: () => void;
}

type CycleControlsProps = Pick<
  AgentCycleCardProps,
  "liveSearch" | "loading" | "revealing" | "onLiveSearchChange" | "onRun"
>;

function CycleControls({
  liveSearch,
  loading,
  revealing,
  onLiveSearchChange,
  onRun,
}: CycleControlsProps) {
  return (
    <div className="flex flex-wrap items-center gap-4">
      <Button onClick={onRun} disabled={loading || revealing} size="lg">
        {loading ? (
          <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" />
        ) : (
          <Play className="h-4 w-4" aria-hidden="true" />
        )}
        {loading ? "Agents are working…" : "Run my weekly cycle"}
      </Button>
      <label className="flex cursor-pointer items-center gap-2 text-sm text-ink-300">
        <input
          type="checkbox"
          checked={liveSearch}
          onChange={(e) => onLiveSearchChange(e.target.checked)}
          className="h-4 w-4 accent-brand-500"
        />
        Also scan live with Google Search
      </label>
    </div>
  );
}

function CycleFeed({
  events,
  telegramNote,
}: {
  events: AgentEvent[];
  telegramNote: string | null;
}) {
  if (events.length === 0) return null;
  return (
    <section aria-label="This cycle" className="rounded-xl border border-ink-800 bg-ink-950/50 p-4">
      <AgentActivityFeed events={events} />
      {telegramNote ? <p className="mt-4 text-xs text-ink-400">{telegramNote}</p> : null}
    </section>
  );
}

/** The weekly agent cycle: team status, run controls, revealed events and live search finds. */
export function AgentCycleCard(props: AgentCycleCardProps) {
  const { revealing, error, shownEvents, result } = props;
  const finished = !revealing && result ? result : null;
  return (
    <Card>
      <CardHeader>
        <CardTitle>Weekly agent cycle</CardTitle>
        <CardDescription>
          Planner checks your roadmap and reroutes slipped milestones → Scout matches opportunities
          → Planner writes this week&apos;s plan → Advocate sends your digest.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <AgentTeam liveEvents={shownEvents} running={props.loading || revealing} />
        <CycleControls {...props} />
        {error ? <Alert>{error}</Alert> : null}
        <CycleFeed
          events={shownEvents}
          telegramNote={finished ? TELEGRAM_NOTE[finished.telegram] : null}
        />
        {finished ? <AgentLiveLeads result={finished} /> : null}
      </CardContent>
    </Card>
  );
}
