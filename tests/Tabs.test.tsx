// @vitest-environment jsdom
import React from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { Tabs } from "@/components/ui/Tabs";

describe("Tabs", () => {
  it("supports ArrowRight, ArrowLeft, Home, and End keyboard navigation", async () => {
    const user = userEvent.setup();
    render(
      <Tabs
        items={[
          { id: "one", label: "First", content: <div>Panel One</div> },
          { id: "two", label: "Second", content: <div>Panel Two</div> },
          { id: "three", label: "Third", content: <div>Panel Three</div> },
        ]}
      />
    );

    const tabOne = screen.getByRole("tab", { name: "First" });
    const tabTwo = screen.getByRole("tab", { name: "Second" });
    const tabThree = screen.getByRole("tab", { name: "Third" });

    tabOne.focus();
    expect(tabOne).toHaveAttribute("aria-selected", "true");

    await user.keyboard("{ArrowRight}");
    expect(tabTwo).toHaveFocus();
    expect(tabTwo).toHaveAttribute("aria-selected", "true");
    expect(screen.getByText("Panel Two")).toBeInTheDocument();

    await user.keyboard("{End}");
    expect(tabThree).toHaveFocus();
    expect(tabThree).toHaveAttribute("aria-selected", "true");

    await user.keyboard("{Home}");
    expect(tabOne).toHaveFocus();
    expect(tabOne).toHaveAttribute("aria-selected", "true");

    await user.keyboard("{ArrowLeft}");
    expect(tabThree).toHaveFocus();
    expect(tabThree).toHaveAttribute("aria-selected", "true");
  });
});
