// @vitest-environment jsdom
import React from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { ApprovalsPanel } from "@/components/agent/ApprovalsPanel";
import type { PendingApproval } from "@/lib/types";

function approval(id: string, overrides: Partial<PendingApproval> = {}): PendingApproval {
  return {
    id,
    agent: "Planner",
    title: `Proposal ${id}`,
    description: `Details for ${id}`,
    actionType: "reroute_roadmap",
    createdAt: "2026-01-01T00:00:00Z",
    status: "pending",
    ...overrides,
  };
}

describe("ApprovalsPanel", () => {
  it("shows an empty state when nothing is pending", () => {
    render(
      <ApprovalsPanel approvals={[approval("a", { status: "approved" })]} onDecide={vi.fn()} />
    );

    expect(screen.getByText(/Nothing waiting/)).toBeInTheDocument();
    expect(screen.queryByRole("list")).not.toBeInTheDocument();
  });

  it("lists only pending approvals with their agent and action label", () => {
    render(
      <ApprovalsPanel
        approvals={[
          approval("a"),
          approval("b", { status: "rejected" }),
          approval("c", { actionType: "apply_opportunity", agent: "Scout" }),
        ]}
        onDecide={vi.fn()}
      />
    );

    expect(screen.getAllByRole("listitem")).toHaveLength(2);
    expect(screen.getByText("Proposal a")).toBeInTheDocument();
    expect(screen.queryByText("Proposal b")).not.toBeInTheDocument();
    expect(screen.getByText("Roadmap change")).toBeInTheDocument();
    expect(screen.getByText("Opportunity")).toBeInTheDocument();
    expect(screen.getByText("Scout")).toBeInTheDocument();
  });

  it("calls onDecide with true when Approve is clicked", async () => {
    const onDecide = vi.fn();
    render(<ApprovalsPanel approvals={[approval("a"), approval("b")]} onDecide={onDecide} />);

    await userEvent.click(screen.getByRole("button", { name: "Approve: Proposal b" }));

    expect(onDecide).toHaveBeenCalledExactlyOnceWith("b", true);
  });

  it("calls onDecide with false when Not now is clicked", async () => {
    const onDecide = vi.fn();
    render(<ApprovalsPanel approvals={[approval("a")]} onDecide={onDecide} />);

    await userEvent.click(screen.getByRole("button", { name: "Not now: Proposal a" }));

    expect(onDecide).toHaveBeenCalledExactlyOnceWith("a", false);
  });
});
