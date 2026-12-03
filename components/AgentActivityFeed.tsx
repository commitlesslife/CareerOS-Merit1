"use client";

import React from "react";
import {
  Compass,
  Cpu,
  Map,
  MessageSquareHeart,
  Radar,
  ShieldCheck,
  type LucideIcon,
} from "lucide-react";
import type { AgentEvent, AgentName } from "@/lib/types";
import { Badge } from "./ui/Badge";
import { LocalTime } from "./ui/LocalTime";

const AGENT_ICONS: Record<AgentName, LucideIcon> = {
  Explorer: Compass,
  Planner: Map,
  Scout: Radar,
  Advocate: MessageSquareHeart,
  Verifier: ShieldCheck,
  Orchestrator: Cpu,
};

const formatTime = (date: Date) =>
  date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

export function AgentActivityFeed({ events }: { events: AgentEvent[] }) {
  return (
    <section aria-live="polite" aria-label="Agent activity feed">
      {events.length === 0 ? (
        <p className="text-sm text-ink-400">
          No agent activity recorded yet. Trigger an agent or switch demo personas to see live
          events.
        </p>
      ) : (
        <ol className="relative space-y-4 border-l border-ink-800 pl-5">
          {events.map((evt, idx) => {
            const Icon = AGENT_ICONS[evt.agent] ?? Cpu;
            return (
              <li key={evt.id ?? `${evt.timestamp}-${idx}`} className="relative">
                <span
                  aria-hidden="true"
                  className="absolute -left-[29px] top-0.5 flex h-6 w-6 items-center justify-center rounded-full border border-brand-500/30 bg-surface text-brand-300"
                >
                  <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="teal">{evt.agent}</Badge>
                  <span className="text-sm font-medium text-ink-100">{evt.action}</span>
                  <span className="ml-auto text-xs font-mono text-ink-400">
                    <LocalTime iso={evt.timestamp} format={formatTime} />
                  </span>
                </div>
                <p className="mt-1 text-xs sm:text-sm text-ink-300 leading-relaxed">{evt.detail}</p>
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
}
