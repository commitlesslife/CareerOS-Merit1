// @vitest-environment jsdom
import React from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { FutureCard } from "@/components/futures/FutureCard";
import { briefFuture } from "@/components/futures/brief/useParentBrief";
import { hasPath, togglePath } from "@/components/futures/picker/usePathPicker";
import type { ParallelFuture } from "@/lib/types";

const future: ParallelFuture = {
  id: "f1",
  title: "MBBS Doctor",
  streamOrDegree: "BiPC → MBBS",
  keyExams: [],
  estimatedCostInr: "₹10L",
  yearsToEarning: 6,
  salaryRangeInr: "₹8–12 LPA",
  riskLevel: "high",
  dayInLifeAt25: "Ward rounds at 7am.",
  fitScore: 81,
  timeline: [{ age: 17, title: "NEET" }],
};

describe("FutureCard", () => {
  it("shows the facts, risk and timeline, and lets the student choose it", async () => {
    const onChoose = vi.fn();
    render(<FutureCard future={future} chosen={false} onChoose={onChoose} />);

    expect(screen.getByText("81% fit")).toBeInTheDocument();
    expect(screen.getByText("High risk")).toBeInTheDocument();
    expect(screen.getByText("None")).toBeInTheDocument();
    expect(screen.getByRole("region", { name: "MBBS Doctor timeline" })).toBeInTheDocument();
    expect(screen.queryByText("Pros")).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Choose MBBS Doctor as my path" }));
    expect(onChoose).toHaveBeenCalledOnce();
  });

  it("marks the chosen path and disables choosing it again", () => {
    render(<FutureCard future={{ ...future, pros: ["Respect"] }} chosen onChoose={vi.fn()} />);

    expect(screen.getByText("Your chosen path")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "MBBS Doctor is your chosen path" })).toBeDisabled();
    expect(screen.getByText("Pros")).toBeInTheDocument();
    expect(screen.getByText("Cons")).toBeInTheDocument();
  });
});

describe("path selection helpers", () => {
  it("matches paths case-insensitively", () => {
    expect(hasPath(["MBBS"], "mbbs")).toBe(true);
    expect(hasPath(["MBBS"], "CA")).toBe(false);
  });

  it("toggles paths in and out without exceeding the maximum", () => {
    expect(togglePath(["A"], "B")).toEqual(["A", "B"]);
    expect(togglePath(["A", "B"], "a")).toEqual(["B"]);
    expect(togglePath(["A", "B", "C"], "D")).toEqual(["A", "B", "C"]);
  });
});

describe("briefFuture", () => {
  it("sends only the fields the parent brief needs", () => {
    expect(Object.keys(briefFuture(future)).sort()).toEqual([
      "dayInLifeAt25",
      "estimatedCostInr",
      "keyExams",
      "riskLevel",
      "salaryRangeInr",
      "streamOrDegree",
      "title",
      "yearsToEarning",
    ]);
  });
});
