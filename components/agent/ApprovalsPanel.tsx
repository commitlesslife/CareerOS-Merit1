import { Check, X } from "lucide-react";
import { Badge, Button } from "@/components/ui";
import type { PendingApproval } from "@/lib/types";

const ACTION_LABEL: Record<PendingApproval["actionType"], string> = {
  reroute_roadmap: "Roadmap change",
  apply_opportunity: "Opportunity",
  send_telegram: "Notification",
  update_goal: "Goal change",
  other: "Suggestion",
};

export interface ApprovalsPanelProps {
  approvals: PendingApproval[];
  onDecide: (id: string, approve: boolean) => void;
}

/** Human-in-the-loop queue: agents propose, the student decides. */
export function ApprovalsPanel({ approvals, onDecide }: ApprovalsPanelProps) {
  const pending = approvals.filter((a) => a.status === "pending");
  if (pending.length === 0) {
    return (
      <p className="text-sm text-ink-400">
        Nothing waiting. Agents never change your roadmap or applications without your approval.
      </p>
    );
  }
  return (
    <ul className="space-y-3" aria-label="Decisions waiting for you">
      {pending.map((a) => (
        <li key={a.id} className="rounded-xl border border-amber-500/30 bg-amber-500/5 p-4">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="teal">{a.agent}</Badge>
            <Badge variant="outline">{ACTION_LABEL[a.actionType]}</Badge>
          </div>
          <p className="mt-2 text-sm font-semibold text-ink-100">{a.title}</p>
          <p className="mt-1 text-sm text-ink-300">{a.description}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Button
              size="sm"
              onClick={() => onDecide(a.id, true)}
              aria-label={`Approve: ${a.title}`}
            >
              <Check className="h-3.5 w-3.5" aria-hidden="true" />
              Approve
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => onDecide(a.id, false)}
              aria-label={`Not now: ${a.title}`}
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
              Not now
            </Button>
          </div>
        </li>
      ))}
    </ul>
  );
}
