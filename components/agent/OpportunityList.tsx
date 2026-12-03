"use client";

import { CalendarPlus, Check, Download, ExternalLink, ListPlus } from "lucide-react";
import { KIND_LABELS } from "@/components/tracker/labels";
import { Badge } from "@/components/ui";
import { buildGoogleCalendarUrl, buildIcsContent } from "@/lib/calendar";
import { trackingId } from "@/lib/features/tracker/pipeline";
import type { Opportunity, OpportunityStatus } from "@/lib/types";
import { isSafeHttpsUrl } from "@/lib/url";

const STATUS_BADGE: Record<OpportunityStatus, "default" | "emerald" | "teal" | "outline"> = {
  suggested: "default",
  approved: "emerald",
  applied: "teal",
  dismissed: "outline",
};

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;
const ACTION_LINK =
  "inline-flex items-center gap-1 text-brand-300 hover:text-brand-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400 cursor-pointer";

function downloadIcs(o: Opportunity) {
  const ics = buildIcsContent({
    title: `Deadline: ${o.title}`,
    description: o.matchReason,
    deadlineIso: o.deadline,
    url: isSafeHttpsUrl(o.link) ? o.link : undefined,
  });
  const url = URL.createObjectURL(new Blob([ics], { type: "text/calendar" }));
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = `${o.id}.ics`;
  anchor.click();
  URL.revokeObjectURL(url);
}

/** Calendar links, shown once the student has approved a dated opportunity. */
function CalendarActions({ o }: { o: Opportunity }) {
  return (
    <>
      <a
        href={buildGoogleCalendarUrl({ title: `Deadline: ${o.title}`, deadlineIso: o.deadline })}
        target="_blank"
        rel="noopener noreferrer"
        className={ACTION_LINK}
      >
        <CalendarPlus className="h-3.5 w-3.5" aria-hidden="true" />
        Add to Google Calendar<span className="sr-only"> (opens in new tab)</span>
      </a>
      <button type="button" onClick={() => downloadIcs(o)} className={ACTION_LINK}>
        <Download className="h-3.5 w-3.5" aria-hidden="true" />
        Download reminder (.ics)
      </button>
    </>
  );
}

/** "Track application" button, or a confirmation once it is on the tracker. */
function TrackAction({
  o,
  tracked,
  onTrack,
}: {
  o: Opportunity;
  tracked: boolean;
  onTrack: (o: Opportunity) => void;
}) {
  if (tracked) {
    return (
      <span className="inline-flex items-center gap-1 text-emerald-300">
        <Check className="h-3.5 w-3.5" aria-hidden="true" />
        Tracking
      </span>
    );
  }
  return (
    <button type="button" onClick={() => onTrack(o)} className={ACTION_LINK}>
      <ListPlus className="h-3.5 w-3.5" aria-hidden="true" />
      Track application<span className="sr-only"> for {o.title}</span>
    </button>
  );
}

interface OpportunityItemProps {
  o: Opportunity;
  tracked: boolean;
  onTrack?: (o: Opportunity) => void;
}

/** One matched opportunity: why it fits, its deadline and what the student can do next. */
function OpportunityItem({ o, tracked, onTrack }: OpportunityItemProps) {
  const dated = ISO_DATE.test(o.deadline);
  const deadlineNote = dated
    ? `Indicative deadline ${new Date(o.deadline).toLocaleDateString("en-IN")} — confirm on the official site`
    : `${o.window ?? "Rolling deadline."} Check the official site for this year's dates.`;
  return (
    <li className="rounded-xl border border-ink-800 bg-surface p-4">
      <div className="flex flex-wrap items-center gap-2">
        <Badge variant="teal">{o.matchScore}% match</Badge>
        <Badge variant="outline">{KIND_LABELS[o.type]}</Badge>
        <Badge variant={STATUS_BADGE[o.status]}>{o.status}</Badge>
      </div>
      <p className="mt-2 text-sm font-semibold text-ink-100">{o.title}</p>
      <p className="mt-1 text-xs text-ink-300">{o.matchReason}</p>
      <p className="mt-1 text-xs text-ink-400">{deadlineNote}</p>
      <div className="mt-3 flex flex-wrap gap-3 text-xs">
        {isSafeHttpsUrl(o.link) ? (
          <a href={o.link} target="_blank" rel="noopener noreferrer" className={ACTION_LINK}>
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            Official site<span className="sr-only"> for {o.title} (opens in new tab)</span>
          </a>
        ) : null}
        {dated && o.status === "approved" ? <CalendarActions o={o} /> : null}
        {onTrack ? <TrackAction o={o} tracked={tracked} onTrack={onTrack} /> : null}
      </div>
    </li>
  );
}

export interface OpportunityListProps {
  opportunities: Opportunity[];
  /** Tracker ids already in use, so tracked opportunities show as "Tracking". */
  trackedIds?: ReadonlySet<string>;
  onTrack?: (o: Opportunity) => void;
}

/** Opportunities the Scout matched, with explainable scores and deadline reminders. */
export function OpportunityList({ opportunities, trackedIds, onTrack }: OpportunityListProps) {
  const visible = opportunities.filter((o) => o.status !== "dismissed");
  if (visible.length === 0) {
    return <p className="text-sm text-ink-400">Run a cycle and the Scout will find matches.</p>;
  }
  return (
    <ul className="space-y-3" aria-label="Matched opportunities">
      {visible.map((o) => (
        <OpportunityItem
          key={o.id}
          o={o}
          tracked={trackedIds?.has(trackingId(o)) ?? false}
          onTrack={onTrack}
        />
      ))}
    </ul>
  );
}
