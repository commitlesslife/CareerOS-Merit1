// @vitest-environment jsdom
import React from "react";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { RoleGrid, type RoleGridProps } from "@/components/test-drive/RoleGrid";
import { recommendRoles, TEST_DRIVE_ROLES } from "@/lib/features/test-drive/roles";

function renderGrid(overrides: Partial<RoleGridProps> = {}) {
  const onStart = vi.fn();
  render(
    <RoleGrid
      roles={TEST_DRIVE_ROLES}
      recommendations={[]}
      completedRoleIds={new Set()}
      disabled={false}
      onStart={onStart}
      {...overrides}
    />
  );
  return { onStart };
}

describe("RoleGrid", () => {
  it("renders one button per role", () => {
    renderGrid();

    expect(screen.getAllByRole("button")).toHaveLength(TEST_DRIVE_ROLES.length);
  });

  it("marks recommended roles and lists them first", () => {
    const recommendations = recommendRoles(
      { interests: ["coding", "computers"], strengths: [], favouriteSubjects: [] },
      1
    );
    renderGrid({ recommendations });

    const [firstItem] = screen.getAllByRole("listitem");
    expect(within(firstItem).getByText("Recommended")).toBeInTheDocument();
    expect(
      within(firstItem).getByRole("heading", { name: "Software Engineer" })
    ).toBeInTheDocument();
    expect(screen.getAllByText("Recommended")).toHaveLength(1);
  });

  it("shows a completed badge for finished roles", () => {
    renderGrid({ completedRoleIds: new Set(["lawyer"]) });

    expect(screen.getAllByText("Completed")).toHaveLength(1);
  });

  it("calls onStart with the role id when a card is clicked", async () => {
    const { onStart } = renderGrid();

    await userEvent.click(screen.getByRole("button", { name: /Lawyer/ }));

    expect(onStart).toHaveBeenCalledWith("lawyer");
  });

  it("disables every button when disabled", () => {
    renderGrid({ disabled: true });

    for (const button of screen.getAllByRole("button")) {
      expect(button).toBeDisabled();
    }
  });
});
