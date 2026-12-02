// @vitest-environment jsdom
import React from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { OpportunityList } from "@/components/agent/OpportunityList";
import { DEMO_PERSONAS } from "@/lib/demo";
import { trackingId } from "@/lib/features/tracker/pipeline";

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
