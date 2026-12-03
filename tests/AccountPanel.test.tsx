// @vitest-environment jsdom
import React from "react";
import { render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

/**
 * The Firebase config is cached per page load (module state), so each test
 * re-imports the account modules after resetting them.
 */
async function renderWithConfig(enabled: boolean, which: "panel" | "button") {
  vi.stubGlobal(
    "fetch",
    vi.fn(async () => new Response(JSON.stringify({ enabled }), { status: 200 }))
  );
  const { ProfileProvider } = await import("@/lib/store");
  const { AccountProvider } = await import("@/components/account/AccountProvider");
  const { AccountPanel } = await import("@/components/account/AccountPanel");
  const { AccountButton } = await import("@/components/account/AccountButton");
  return render(
    <ProfileProvider>
      <AccountProvider>{which === "panel" ? <AccountPanel /> : <AccountButton />}</AccountProvider>
    </ProfileProvider>
  );
}

describe("optional account", () => {
  beforeEach(() => vi.resetModules());
  afterEach(() => {
    vi.unstubAllGlobals();
    window.localStorage.clear();
  });

  it("explains that everything still works when accounts are switched off", async () => {
    await renderWithConfig(false, "panel");
    expect(await screen.findByText(/Accounts aren't switched on/)).toBeInTheDocument();
  });

  it("hides the top-bar button when accounts are off", async () => {
    await renderWithConfig(false, "button");
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(screen.queryByRole("button", { name: /Sign in/ })).not.toBeInTheDocument();
  });

  it("offers Google sign-in when accounts are on, before loading Firebase", async () => {
    await renderWithConfig(true, "panel");
    expect(await screen.findByRole("button", { name: /Sign in with Google/ })).toBeEnabled();
    expect(screen.getByText(/Everything already works without an account/)).toBeInTheDocument();
  });

  it("shows a Sign in button in the top bar and landing header when accounts are on", async () => {
    await renderWithConfig(true, "button");
    expect(await screen.findByRole("button", { name: "Sign in" })).toBeEnabled();
  });

  it("renders nothing outside an AccountProvider", async () => {
    const { AccountButton } = await import("@/components/account/AccountButton");
    const { container } = render(<AccountButton />);
    expect(container).toBeEmptyDOMElement();
  });
});
