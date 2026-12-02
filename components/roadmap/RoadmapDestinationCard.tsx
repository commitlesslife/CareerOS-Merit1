import { LoaderCircle, Navigation, Sparkles } from "lucide-react";
import { Alert, Button, Card, CardContent, CardHeader, CardTitle, Progress } from "@/components/ui";
import type { RoadmapProgress } from "@/lib/features/roadmap/milestones";

export interface RoadmapDestinationCardProps {
  destination: string;
  progress: RoadmapProgress;
  hasMilestones: boolean;
  slippedCount: number;
  hasProposal: boolean;
  loading: boolean;
  error: string | null;
  onGenerate: () => void;
  onReroute: () => void;
}

type PlannerActionsProps = Pick<
  RoadmapDestinationCardProps,
  "hasMilestones" | "slippedCount" | "loading" | "onGenerate" | "onReroute"
>;

function PlannerActions({
  hasMilestones,
  slippedCount,
  loading,
  onGenerate,
  onReroute,
}: PlannerActionsProps) {
  return (
    <div className="flex flex-wrap gap-2">
      <Button
        variant={hasMilestones ? "secondary" : "primary"}
        onClick={onGenerate}
        disabled={loading}
      >
        <Sparkles className="h-4 w-4" aria-hidden="true" />
        {hasMilestones ? "Add Planner milestones" : "Build my roadmap"}
      </Button>
      {slippedCount > 0 ? (
        <Button onClick={onReroute} disabled={loading}>
          <Navigation className="h-4 w-4" aria-hidden="true" />
          Recalculate route ({slippedCount} slipped)
        </Button>
      ) : null}
    </div>
  );
}

/** Destination header with progress, Planner actions and slipped-milestone notices. */
export function RoadmapDestinationCard(props: RoadmapDestinationCardProps) {
  const { destination, progress, slippedCount, hasProposal, loading, error } = props;
  return (
    <Card>
      <CardHeader>
        <p className="text-xs font-semibold uppercase tracking-wide text-ink-400">Destination</p>
        <CardTitle className="text-xl">{destination}</CardTitle>
        <Progress
          value={progress.percent}
          label={`${progress.done} of ${progress.total} milestones done`}
          className="mt-3"
        />
      </CardHeader>
      <CardContent className="space-y-4">
        <PlannerActions {...props} />
        {loading ? (
          <p role="status" className="flex items-center gap-2 text-sm text-ink-300">
            <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" />
            Planner is recalculating…
          </p>
        ) : null}
        {error ? <Alert>{error}</Alert> : null}
        {slippedCount > 0 && !hasProposal ? (
          <Alert variant="info" title={`${slippedCount} milestone(s) slipped`}>
            No guilt — ask the Planner for a new route that still reaches your goal.
          </Alert>
        ) : null}
      </CardContent>
    </Card>
  );
}
