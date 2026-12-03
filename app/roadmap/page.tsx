"use client";

import { Map as MapIcon } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { LearningResourcesCard } from "@/components/learning/LearningResourcesCard";
import { RerouteProposalCard } from "@/components/roadmap/RerouteProposalCard";
import { RoadmapDestinationCard } from "@/components/roadmap/RoadmapDestinationCard";
import { RoadmapMilestonesCard } from "@/components/roadmap/RoadmapMilestonesCard";
import { RouteSummaryCard } from "@/components/roadmap/RouteSummaryCard";
import { useRoadmap } from "@/components/roadmap/useRoadmap";
import { EmptyState, LinkButton } from "@/components/ui";

function NoDestination() {
  return (
    <EmptyState
      icon={MapIcon}
      title="Choose a destination first"
      description="Compare career paths in Parallel Futures and pick one — the Planner builds your roadmap from there."
      action={<LinkButton href="/futures">Go to Parallel Futures</LinkButton>}
    />
  );
}

export default function RoadmapPage() {
  const roadmap = useRoadmap();

  return (
    <AppShell
      title="Career GPS Roadmap"
      description="Your dated route to the goal. Miss a turn? The Planner recalculates — you approve the new route."
    >
      <ErrorBoundary title="Roadmap hit a problem">
        {roadmap.chosenPath ? (
          <div className="grid gap-6 lg:grid-cols-3">
            <div className="space-y-6 lg:col-span-2">
              <RoadmapDestinationCard
                destination={roadmap.chosenPath}
                progress={roadmap.progress}
                hasMilestones={roadmap.milestones.length > 0}
                slippedCount={roadmap.slipped.length}
                hasProposal={roadmap.proposal !== null}
                loading={roadmap.loading}
                error={roadmap.error}
                onGenerate={() => void roadmap.generate()}
                onReroute={() => void roadmap.reroute()}
              />
              {roadmap.proposal ? (
                <RerouteProposalCard
                  proposal={roadmap.proposal}
                  milestones={roadmap.milestones}
                  onDecide={roadmap.decide}
                />
              ) : null}
              <RoadmapMilestonesCard
                milestones={roadmap.milestones}
                onStatusChange={roadmap.setStatus}
              />
            </div>
            <div className="space-y-6">
              <RouteSummaryCard progress={roadmap.progress} />
              <LearningResourcesCard />
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            <NoDestination />
            <LearningResourcesCard />
          </div>
        )}
      </ErrorBoundary>
    </AppShell>
  );
}
