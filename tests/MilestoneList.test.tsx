// @vitest-environment jsdom
import React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { MilestoneList } from "@/components/roadmap/MilestoneList";
import type { Milestone } from "@/lib/types";

const milestones: Milestone[] = [
  { id: "a", title: "Ship API", dueDate: "2026-01-05", status: "done", skills: ["Node"] },
  { id: "b", title: "DSA set", dueDate: "2026-02-05", status: "missed", skills: [] },
  { id: "c", title: "Mock interview", dueDate: "2026-03-05", status: "todo", skills: [] },
];

describe("MilestoneList", () => {
  it("shows a read-only status badge per milestone", () => {
    render(<MilestoneList milestones={milestones} label="Roadmap" />);

    expect(screen.getByRole("list", { name: "Roadmap" })).toBeInTheDocument();
    expect(screen.getByText("Done")).toHaveClass("text-emerald-300");
    expect(screen.getByText("Missed")).toHaveClass("text-rose-300");
    expect(screen.getByText("To do")).toHaveClass("text-ink-200");
    expect(screen.queryByRole("combobox")).not.toBeInTheDocument();
  });

  it("lets the student change a status when editable", () => {
    const onStatusChange = vi.fn();
    render(
      <MilestoneList milestones={milestones} label="Roadmap" onStatusChange={onStatusChange} />
    );

    fireEvent.change(screen.getByLabelText("Status of DSA set"), { target: { value: "done" } });

    expect(onStatusChange).toHaveBeenCalledWith("b", "done");
  });
});
