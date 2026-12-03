"use client";

import { useId } from "react";
import { ExternalLink, Trash2 } from "lucide-react";
import { Badge, Button } from "@/components/ui";
import { daysUntil, deadlineLabel, deadlineTone } from "@/lib/features/tracker/pipeline";
import {
  ApplicationStatusSchema,
  type Application,
  type ApplicationStatus,
} from "@/lib/features/tracker/records";
import { KIND_LABELS, STATUS_LABELS } from "./labels";

export interface ApplicationRowProps {
  app: Application;
  today: string | null;
  onStatusChange: (id: string, status: ApplicationStatus) => void;
  onRemove: (id: string) => void;
}

function Countdown({ deadline, today }: { deadline: string; today: string | null }) {
  if (!today) return null;
  const days = daysUntil(deadline, today);
  return <Badge variant={deadlineTone(days)}>{deadlineLabel(days)}</Badge>;
}

/** One tracked application: what it is, its countdown, its stage and quick actions. */
export function ApplicationRow({ app, today, onStatusChange, onRemove }: ApplicationRowProps) {
  const statusId = useId();
  return (
    <li className="space-y-3 rounded-xl border border-ink-800 p-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h3 className="text-sm font-semibold text-ink-100">{app.title}</h3>
          {app.organisation ? <p className="text-xs text-ink-400">{app.organisation}</p> : null}
        </div>
        <div className="flex flex-wrap gap-1.5">
          <Badge variant="teal">{KIND_LABELS[app.kind]}</Badge>
          <Countdown deadline={app.deadline} today={today} />
        </div>
      </div>
      {app.notes ? <p className="text-xs leading-relaxed text-ink-300">{app.notes}</p> : null}
      <div className="flex flex-wrap items-center gap-2">
        <label htmlFor={statusId} className="sr-only">
          Stage for {app.title}
        </label>
        <select
          id={statusId}
          value={app.status}
          onChange={(e) => onStatusChange(app.id, ApplicationStatusSchema.parse(e.target.value))}
          className="rounded-lg border border-ink-700 bg-paper px-2 py-1.5 text-sm text-ink-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400"
        >
          {ApplicationStatusSchema.options.map((s) => (
            <option key={s} value={s}>
              {STATUS_LABELS[s]}
            </option>
          ))}
        </select>
        {app.url ? (
          <a
            href={app.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-xs font-medium text-brand-300 underline hover:text-brand-200"
          >
            <ExternalLink className="h-3 w-3" aria-hidden="true" />
            Open link<span className="sr-only"> for {app.title} (opens in new tab)</span>
          </a>
        ) : null}
        <Button
          variant="ghost"
          size="sm"
          onClick={() => onRemove(app.id)}
          aria-label={`Stop tracking ${app.title}`}
        >
          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
        </Button>
      </div>
    </li>
  );
}
