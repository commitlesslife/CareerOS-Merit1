// @vitest-environment jsdom
import React from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { PathPicker, type PathPickerProps } from "@/components/futures/PathPicker";

const suggestions = ["MBBS", "B.Des", "CA", "Law"];

function renderPicker(overrides: Partial<PathPickerProps> = {}) {
  const onChange = vi.fn();
  render(
    <PathPicker
      suggestions={suggestions}
      selected={[]}
      onChange={onChange}
      disabled={false}
      {...overrides}
    />
  );
  return { onChange };
}

describe("PathPicker", () => {
  it("adds a suggestion to the selection when toggled on", async () => {
    const { onChange } = renderPicker({ selected: ["CA"] });

    await userEvent.click(screen.getByRole("button", { name: "MBBS" }));

    expect(onChange).toHaveBeenCalledWith(["CA", "MBBS"]);
  });

  it("removes a selected suggestion when toggled off", async () => {
    const { onChange } = renderPicker({ selected: ["MBBS", "CA"] });

    await userEvent.click(screen.getByRole("button", { name: "MBBS" }));

    expect(onChange).toHaveBeenCalledWith(["CA"]);
  });

  it("disables unselected suggestions once three paths are selected", () => {
    renderPicker({ selected: ["MBBS", "B.Des", "CA"] });

    expect(screen.getByRole("button", { name: "Law" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "MBBS" })).toBeEnabled();
    expect(screen.getByRole("textbox")).toBeDisabled();
  });

  it("adds a typed custom path when Enter is pressed", async () => {
    const { onChange } = renderPicker({ selected: ["MBBS"] });

    await userEvent.type(screen.getByRole("textbox"), "Pilot{Enter}");

    expect(onChange).toHaveBeenCalledWith(["MBBS", "Pilot"]);
  });

  it("ignores a custom path that is already selected", async () => {
    const { onChange } = renderPicker({ selected: ["MBBS"] });

    await userEvent.type(screen.getByRole("textbox"), "mbbs{Enter}");

    expect(onChange).not.toHaveBeenCalled();
  });

  it("removes a path using its accessible remove button", async () => {
    const { onChange } = renderPicker({ selected: ["MBBS", "CA"] });

    await userEvent.click(screen.getByRole("button", { name: "Remove MBBS" }));

    expect(onChange).toHaveBeenCalledWith(["CA"]);
  });
});
