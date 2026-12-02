import { MilestoneList } from "@/components/roadmap/MilestoneList";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui";
import type { Milestone, MilestoneStatus } from "@/lib/types";

export interface RoadmapMilestonesCardProps {
  milestones: Milestone[];
  onStatusChange: (id: string, status: MilestoneStatus) => void;
}

/** Editable milestone timeline; the agents watch the statuses set here. */
export function RoadmapMilestonesCard({ milestones, onStatusChange }: RoadmapMilestonesCardProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Milestones</CardTitle>
        <CardDescription>Update the status as you go — the agents watch this.</CardDescription>
      </CardHeader>
      <CardContent>
        {milestones.length > 0 ? (
          <MilestoneList
            label="Roadmap milestones"
            milestones={milestones}
            onStatusChange={onStatusChange}
          />
        ) : (
          <p className="text-sm text-ink-400">No milestones yet — build your roadmap above.</p>
        )}
      </CardContent>
    </Card>
  );
}
