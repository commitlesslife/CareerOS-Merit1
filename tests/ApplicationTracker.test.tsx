// @vitest-environment jsdom
import React from "react";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";
import { ApplicationTracker } from "@/components/tracker/ApplicationTracker";
import { useApplications } from "@/components/tracker/useApplications";
import { DEMO_PERSONAS } from "@/lib/demo";
import { ProfileProvider, STORAGE_KEY } from "@/lib/store";

function TrackerHarness() {
  return <ApplicationTracker tracker={useApplications()} />;
}

function renderTracker() {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(DEMO_PERSONAS.arjun));
  return render(
    <ProfileProvider>
      <TrackerHarness />
    </ProfileProvider>
  );
}

const saved = () => JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "{}");

describe("ApplicationTracker", () => {
  beforeEach(() => window.localStorage.clear());

  it("lists the demo student's applications with a stage selector for each", () => {
    renderTracker();
    expect(screen.getByText("Smart India Hackathon — Software Edition")).toBeInTheDocument();
    expect(screen.getByLabelText("Stage for SDE Intern (Summer 2027)")).toHaveValue("saved");
  });

  it("moves an application to a new stage and saves it", async () => {
    const user = userEvent.setup();
    renderTracker();
    await user.selectOptions(
      screen.getByLabelText("Stage for SDE Intern (Summer 2027)"),
      "applied"
    );

    await waitFor(() => {
      const intern = saved().applications.find((a: { id: string }) => a.id === "app-arjun-intern");
      expect(intern.status).toBe("applied");
    });
  });

  it("adds an application by hand and rejects unsafe links", async () => {
    const user = userEvent.setup();
    renderTracker();
    await user.click(screen.getByText("Add an application"));
    const form = screen.getByRole("button", { name: "Track it" }).closest("form") as HTMLElement;

    await user.type(within(form).getByLabelText("Title"), "Google STEP Internship");
    await user.type(within(form).getByLabelText("Link (https, optional)"), "http://localhost:3000");
    await user.click(within(form).getByRole("button", { name: "Track it" }));
    expect(await screen.findByText("Use a public https link")).toBeInTheDocument();

    await user.clear(within(form).getByLabelText("Link (https, optional)"));
    await user.click(within(form).getByRole("button", { name: "Track it" }));
    expect(await screen.findByText("Google STEP Internship")).toBeInTheDocument();
  });

  it("stops tracking an application", async () => {
    const user = userEvent.setup();
    renderTracker();
    await user.click(
      screen.getByRole("button", { name: "Stop tracking SDE Intern (Summer 2027)" })
    );
    await waitFor(() => expect(saved().applications).toHaveLength(1));
  });
});
