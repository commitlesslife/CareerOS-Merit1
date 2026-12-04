import {
  Compass,
  Cpu,
  Map as MapIcon,
  MessageSquareHeart,
  Mic,
  Radar,
  ShieldCheck,
  Sparkles,
  type LucideIcon,
} from "lucide-react";
import { AGENT_TEAM, type TeamMember } from "@/lib/agents/team";
import { Reveal } from "./Reveal";

interface AgentCard {
  member: TeamMember;
  name: string;
  icon: LucideIcon;
  /** Shown instead of the team role when that role repeats the name. */
  role?: string;
}

const AGENTS: AgentCard[] = [
  {
    member: "Orchestrator",
    name: "Career Agent",
    icon: Cpu,
    role: "Coordinates the team and answers your questions on every page",
  },
  { member: "Explorer", name: "Explorer", icon: Compass },
  { member: "Planner", name: "Planner", icon: MapIcon },
  { member: "Scout", name: "Scout", icon: Radar },
  { member: "Verifier", name: "Verifier", icon: ShieldCheck },
  { member: "Advocate", name: "Advocate", icon: MessageSquareHeart },
  { member: "Coach", name: "Coach", icon: Mic },
];

/** Badge distance from the centre, as a share of the orbit's width (container query units). */
const ORBIT_RADIUS_CQW = 38;

/** Seven agents circling the student, who stays at the centre (decorative). */
function AgentOrbit() {
  return (
    <div
      aria-hidden="true"
      className="orbit relative mx-auto aspect-square w-full max-w-[24rem] [container-type:inline-size]"
    >
      <div className="absolute inset-[12%] rounded-full border border-dashed border-ink-700" />
      <div className="absolute inset-[34%] flex flex-col items-center justify-center rounded-full bg-[radial-gradient(circle,#24315a_0%,#141a33_70%)] text-center text-ink-950 shadow-xl">
        <Sparkles className="h-6 w-6 text-marigold-300" />
        <span className="mt-1 font-display text-lg font-semibold">You</span>
        <span className="text-[11px] text-ink-700">decide</span>
      </div>
      <div className="orbit-ring absolute inset-0">
        {AGENTS.map((agent, i) => {
          const angle = (360 / AGENTS.length) * i;
          const Icon = agent.icon;
          return (
            <div
              key={agent.member}
              className="absolute top-1/2 left-1/2"
              style={{
                transform: `translate(-50%, -50%) rotate(${angle}deg) translateY(-${ORBIT_RADIUS_CQW}cqw) rotate(-${angle}deg)`,
              }}
            >
              <span className="orbit-badge flex items-center gap-1.5 rounded-full border border-ink-700 bg-surface px-3 py-1.5 text-xs font-semibold whitespace-nowrap text-ink-100 shadow-md">
                <Icon className="h-3.5 w-3.5 text-brand-400" />
                {agent.name}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/** "Meet your agent team": who does what, with the student always deciding. */
export function LandingAgents() {
  return (
    <section aria-labelledby="agents-heading" className="mx-auto max-w-6xl px-4 py-16 sm:px-8">
      <div className="grid items-center gap-12 lg:grid-cols-[1fr_1.1fr]">
        <AgentOrbit />
        <Reveal>
          <p className="font-mono text-xs tracking-[0.2em] text-marigold-600 uppercase">
            Meet your agent team
          </p>
          <h2
            id="agents-heading"
            className="mt-3 font-display text-4xl font-semibold tracking-tight text-ink-50"
          >
            Seven agents. <em className="font-normal italic">One decision-maker: you.</em>
          </h2>
          <ul className="mt-8 grid gap-3 sm:grid-cols-2">
            {AGENTS.map(({ member, name, icon: Icon, role }) => (
              <li
                key={member}
                className="flex gap-3 rounded-2xl border border-ink-800 bg-surface/80 p-4"
              >
                <Icon className="mt-0.5 h-5 w-5 shrink-0 text-brand-400" aria-hidden="true" />
                <span>
                  <span className="block font-semibold text-ink-100">{name}</span>
                  <span className="block text-sm leading-snug text-ink-300">
                    {role ?? AGENT_TEAM[member].role}
                  </span>
                </span>
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </section>
  );
}
