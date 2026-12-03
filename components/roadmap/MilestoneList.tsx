"use client";

import { useId } from "react";
import { Badge } from "@/components/ui";
import { MilestoneStatusSchema } from "@/lib/schemas";
import type { Milestone, MilestoneStatus } from "@/lib/types";

const STATUS_STYLE: Record<MilestoneStatus, string> = {
  todo: "border-ink-600 bg-ink-900",
  done: "border-emerald-400 bg-emerald-500/20",
  missed: "border-rose-400 bg-rose-500/20",
};

const STATUS_LABEL: Record<MilestoneStatus, string> = {
  todo: "To do",
  done: "Done",
  missed: "Missed",
};

const STATUS_BADGE: Record<MilestoneStatus, "default" | "emerald" | "rose"> = {
  todo: "default",
  done: "emerald",
  missed: "rose",
};

const STATUSES = Object.keys(STATUS_LABEL) as MilestoneStatus[];

type StatusChangeHandler = (id: string, status: MilestoneStatus) => void;

/** Due date in Indian short format, e.g. "5 Jan 2026". */
function formatDue(dueDate: string): string {
  return new Date(dueDate).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

/** Editable status dropdown with a screen-reader label naming the milestone. */
function StatusSelect({
  milestone,
  onStatusChange,
}: {
  milestone: Milestone;
  onStatusChange: StatusChangeHandler;
}) {
  const selectId = useId();
  return (
    <div>
      <label htmlFor={selectId} className="sr-only">
        Status of {milestone.title}
      </label>
      <select
        id={selectId}
        value={milestone.status}
        onChange={(e) => {
          const status = MilestoneStatusSchema.safeParse(e.target.value);
          if (status.success) onStatusChange(milestone.id, status.data);
        }}
        className="h-8 rounded-lg border border-ink-700 bg-paper px-2 text-xs text-ink-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400"
      >
        {STATUSES.map((s) => (
          <option key={s} value={s}>
            {STATUS_LABEL[s]}
          </option>
        ))}
      </select>
    </div>
  );
}

function MilestoneItem({
  milestone,
  onStatusChange,
}: {
  milestone: Milestone;
  onStatusChange?: StatusChangeHandler;
}) {
  return (
    <li className="relative pl-6">
      <span
        aria-hidden="true"
        className={`absolute left-0 top-1.5 h-3 w-3 rounded-full border-2 ${STATUS_STYLE[milestone.status]}`}
      />
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          <p
            className={`text-sm font-medium ${
              milestone.status === "done" ? "text-ink-400 line-through" : "text-ink-100"
            }`}
          >
            {milestone.title}
          </p>
          <div className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-ink-400">
            <span>Due {formatDue(milestone.dueDate)}</span>
            {milestone.kind ? <Badge variant="outline">{milestone.kind}</Badge> : null}
            {milestone.skills.slice(0, 3).map((s) => (
              <Badge key={s}>{s}</Badge>
            ))}
          </div>
        </div>
        {onStatusChange ? (
          <StatusSelect milestone={milestone} onStatusChange={onStatusChange} />
        ) : (
          <Badge variant={STATUS_BADGE[milestone.status]}>{STATUS_LABEL[milestone.status]}</Badge>
        )}
      </div>
    </li>
  );
}

export interface MilestoneListProps {
  milestones: Milestone[];
  label: string;
  onStatusChange?: (id: string, status: MilestoneStatus) => void;
}

/** Vertical timeline of milestones; editable when onStatusChange is provided. */
export function MilestoneList({ milestones, label, onStatusChange }: MilestoneListProps) {
  return (
    <ol aria-label={label} className="space-y-4 border-l border-ink-800 pl-2">
      {milestones.map((m) => (
        <MilestoneItem key={m.id} milestone={m} onStatusChange={onStatusChange} />
      ))}
    </ol>
  );
}
