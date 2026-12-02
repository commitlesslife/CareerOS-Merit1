import { MilestoneList } from "@/components/roadmap/MilestoneList";
import { Button, Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui";
import type { RerouteProposal } from "@/lib/features/roadmap/schemas";
import type { Milestone } from "@/lib/types";

export interface RerouteProposalCardProps {
  proposal: RerouteProposal;
  milestones: Milestone[];
  onDecide: (accept: boolean) => void;
}

/** Side-by-side view of the current and recalculated route, waiting for the student's approval. */
export function RerouteProposalCard({ proposal, milestones, onDecide }: RerouteProposalCardProps) {
  return (
    <Card className="border-brand-500/50">
      <CardHeader>
        <CardTitle>Recalculated route — your approval needed</CardTitle>
        <CardDescription>{proposal.summary}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-5" aria-live="polite">
        <ul className="list-disc space-y-1 pl-5 text-sm text-ink-200">
          {proposal.changes.map((c) => (
            <li key={c}>{c}</li>
          ))}
        </ul>
        <div className="grid gap-6 md:grid-cols-2">
          <section>
            <h3 className="mb-3 text-sm font-semibold text-ink-300">Current route</h3>
            <MilestoneList
              label="Current milestones"
              milestones={milestones.filter((m) => m.status !== "done")}
            />
          </section>
          <section>
            <h3 className="mb-3 text-sm font-semibold text-brand-200">New route</h3>
            <MilestoneList label="Proposed milestones" milestones={proposal.milestones} />
          </section>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button onClick={() => onDecide(true)}>Approve new route</Button>
          <Button variant="ghost" onClick={() => onDecide(false)}>
            Keep my current route
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
