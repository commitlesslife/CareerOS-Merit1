// @vitest-environment jsdom
import React from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { WeeklyPlanCard } from "@/components/agent/WeeklyPlanCard";
import type { WeeklyPlan } from "@/lib/types";

const plan: WeeklyPlan = {
  id: "w1",
  weekOf: "2026-06-01",
  focus: "Ship the portfolio",
  tasks: [
    { id: "t1", title: "Write README", done: true },
    { id: "t2", title: "Deploy site", done: false },
  ],
};

describe("WeeklyPlanCard", () => {
  it("shows an empty state when there is no plan", () => {
    render(<WeeklyPlanCard plan={undefined} onToggle={vi.fn()} />);

    expect(screen.getByText(/Run a cycle to get this week/)).toBeInTheDocument();
    expect(screen.queryByRole("checkbox")).not.toBeInTheDocument();
  });

  it("shows the focus, progress and each task's checked state", () => {
    render(<WeeklyPlanCard plan={plan} onToggle={vi.fn()} />);

    expect(screen.getByText("Ship the portfolio")).toBeInTheDocument();
    expect(screen.getByText(/1 of 2 done/)).toBeInTheDocument();
    expect(screen.getByRole("checkbox", { name: "Write README" })).toBeChecked();
    expect(screen.getByRole("checkbox", { name: "Deploy site" })).not.toBeChecked();
  });

  it("calls onToggle with the task id when a checkbox is clicked", async () => {
    const onToggle = vi.fn();
    render(<WeeklyPlanCard plan={plan} onToggle={onToggle} />);

    await userEvent.click(screen.getByRole("checkbox", { name: "Deploy site" }));

    expect(onToggle).toHaveBeenCalledExactlyOnceWith("t2");
  });

  it("allows un-ticking a completed task", async () => {
    const onToggle = vi.fn();
    render(<WeeklyPlanCard plan={plan} onToggle={onToggle} />);

    await userEvent.click(screen.getByRole("checkbox", { name: "Write README" }));

    expect(onToggle).toHaveBeenCalledExactlyOnceWith("t1");
  });
});
