// @vitest-environment jsdom
import React from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { OpportunityList } from "@/components/agent/OpportunityList";
import { DEMO_PERSONAS } from "@/lib/demo";
import { matchOpportunities, toOpportunity } from "@/lib/features/agent/matching";
import { trackingId } from "@/lib/features/tracker/pipeline";
import { getAllKnowledge } from "@/lib/knowledge";

const [opportunity] = DEMO_PERSONAS.arjun.opportunities;

describe("OpportunityList tracking", () => {
  it("offers to track an opportunity and reports which one", async () => {
    const onTrack = vi.fn();
    render(<OpportunityList opportunities={[opportunity]} onTrack={onTrack} />);

    await userEvent.click(screen.getByRole("button", { name: /Track application/ }));

    expect(onTrack).toHaveBeenCalledWith(opportunity);
  });

  it("shows Tracking instead of the button once it is on the tracker", () => {
    render(
      <OpportunityList
        opportunities={[opportunity]}
        trackedIds={new Set([trackingId(opportunity)])}
        onTrack={vi.fn()}
      />
    );

    expect(screen.getByText("Tracking")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Track application/ })).not.toBeInTheDocument();
  });

  it("hides tracking entirely when no handler is given", () => {
    render(<OpportunityList opportunities={[opportunity]} />);
    expect(screen.queryByText(/Track application|Tracking/)).not.toBeInTheDocument();
  });
});

describe("OpportunityList timing", () => {
  it("shows when a yearly programme usually opens instead of a bare rolling deadline", () => {
    const profile = { ...DEMO_PERSONAS.arjun, interests: ["Coding", "GitHub"], opportunities: [] };
    const gsoc = matchOpportunities(profile, getAllKnowledge(), "2026-12-03", 40).find(
      (m) => m.item.id === "opp-gsoc"
    );
    expect(gsoc).toBeDefined();
    render(<OpportunityList opportunities={[toOpportunity(gsoc!)]} />);
    expect(screen.getByText(/usually open in March/)).toBeInTheDocument();
  });
});
