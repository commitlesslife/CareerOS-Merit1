import {
  Compass,
  Cpu,
  Map as MapIcon,
  MessageSquareHeart,
  Radar,
  ShieldCheck,
  type LucideIcon,
} from "lucide-react";
import type { AgentEvent, AgentName } from "@/lib/types";

const TEAM: { name: AgentName; role: string; icon: LucideIcon }[] = [
  { name: "Explorer", role: "Career Test Drives", icon: Compass },
  { name: "Planner", role: "Roadmaps, reroutes, weekly plans", icon: MapIcon },
  { name: "Scout", role: "Hackathons, internships, scholarships", icon: Radar },
  { name: "Verifier", role: "Code audit + viva", icon: ShieldCheck },
  { name: "Advocate", role: "Parents & Telegram", icon: MessageSquareHeart },
  { name: "Orchestrator", role: "Coordinates the team", icon: Cpu },
];

/** Where an agent is in the current cycle. */
export type AgentActivity = "working" | "done" | "waiting";

const CARD_CLASS: Record<AgentActivity, string> = {
  working: "border-brand-400 bg-brand-500/15 shadow-lg shadow-brand-500/10",
  done: "border-brand-500/30 bg-brand-500/5",
  waiting: "border-ink-800 bg-surface",
};

/** Working beats done: the agent currently acting is highlighted even if it acted before. */
export function agentActivity(isActive: boolean, wasTouched: boolean): AgentActivity {
  if (isActive) return "working";
  return wasTouched ? "done" : "waiting";
}

interface AgentCardProps {
  name: AgentName;
  role: string;
  icon: LucideIcon;
  activity: AgentActivity;
}

/** One agent tile; pulses while that agent is working. */
function AgentCard({ name, role, icon: Icon, activity }: AgentCardProps) {
  const isActive = activity === "working";
  return (
    <li className={`rounded-xl border p-3 transition-colors ${CARD_CLASS[activity]}`}>
      <div className="flex items-center gap-2">
        <Icon
          className={`h-4 w-4 ${isActive ? "animate-pulse text-brand-200" : "text-brand-300"}`}
          aria-hidden="true"
        />
        <span className="text-sm font-semibold text-ink-100">{name}</span>
        {isActive ? <span className="sr-only">(working now)</span> : null}
      </div>
      <p className="mt-1 text-xs text-ink-400">{role}</p>
    </li>
  );
}

export interface AgentTeamProps {
  /** Events from the cycle currently being revealed (empty when idle). */
  liveEvents: AgentEvent[];
  running: boolean;
}

/** The agent team; agents light up as the live cycle reaches them. */
export function AgentTeam({ liveEvents, running }: AgentTeamProps) {
  const active = liveEvents.at(-1)?.agent;
  const touched = new Set(liveEvents.map((e) => e.agent));
  return (
    <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3" aria-label="Your agent team">
      {TEAM.map((agent) => (
        <AgentCard
          key={agent.name}
          {...agent}
          activity={agentActivity(running && active === agent.name, touched.has(agent.name))}
        />
      ))}
    </ul>
  );
}
