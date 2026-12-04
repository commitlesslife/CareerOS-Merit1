import { expect, test, type Page } from "@playwright/test";

/** Fails the test on any uncaught page error, such as a hydration mismatch. */
function watchForPageErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  return errors;
}

test("a new student goes from the landing page through all four onboarding steps", async ({
  page,
}) => {
  const errors = watchForPageErrors(page);
  await page.goto("/");
  // The hero and the closing call to action both offer this link.
  await page.getByRole("link", { name: "Start my journey" }).first().click();

  await expect(page).toHaveURL(/\/onboard$/);
  await expect(page.getByText(/Step 1 of 4/)).toBeVisible();
  await expect(page.getByLabel("Your name", { exact: true })).toHaveValue("");

  await page.getByLabel("Your name", { exact: true }).fill("Ravi");
  await page.getByLabel("Age", { exact: true }).fill("16");
  await page.getByLabel("State", { exact: true }).selectOption("Telangana");
  await page.getByRole("button", { name: "Continue" }).click();

  await expect(page.getByText(/Step 2 of 4/)).toBeVisible();
  await page.getByLabel("Board", { exact: true }).selectOption("CBSE");
  await page.getByRole("button", { name: "Continue" }).click();

  await expect(page.getByText(/Step 3 of 4/)).toBeVisible();
  await page.getByText("Not sure what you like?").click();
  await page.getByText("I keep asking why something happens.").click();
  await page.getByRole("button", { name: /^Add Science experiments/ }).click();
  await expect(page.getByText(/Added to your answers/)).toBeVisible();
  await page.getByRole("button", { name: "Continue" }).click();

  await expect(page.getByText(/Step 4 of 4/)).toBeVisible();
  await page.getByRole("button", { name: "Find scholarships" }).click();
  await page.getByRole("button", { name: /Save & start/ }).click();

  await expect(page).toHaveURL(/\/test-drive$/);
  expect(errors).toEqual([]);
});

test("a demo student is clearly marked, and leaving the demo starts a fresh profile", async ({
  page,
}) => {
  const errors = watchForPageErrors(page);
  await page.goto("/base-camp?demo=arjun");

  await expect(page.getByRole("status").filter({ hasText: "sample student" })).toContainText(
    "Arjun Kumar"
  );
  await expect(page.getByRole("heading", { name: "Career readiness" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Your Career OS, area by area" })).toBeVisible();

  await page.getByRole("link", { name: "Start my own" }).click();
  await expect(page).toHaveURL(/\/onboard$/);
  await expect(page.getByLabel("Your name", { exact: true })).toHaveValue("");
  expect(errors).toEqual([]);
});

test("chapters show their problem-statement area and the Roadmap suggests courses", async ({
  page,
}) => {
  const errors = watchForPageErrors(page);
  await page.goto("/roadmap?demo=arjun");

  await expect(page.getByText(/Area 2 · Build your career roadmap/i)).toBeVisible();
  await expect(page.getByRole("heading", { name: "Courses & certifications" })).toBeVisible();
  await expect(page.getByRole("link", { name: /Open official site/ }).first()).toBeVisible();
  expect(errors).toEqual([]);
});

test("Ask CareerOS opens with the ultimate-challenge question one tap away", async ({ page }) => {
  await page.goto("/base-camp?demo=priya");
  await page.getByRole("button", { name: "Ask CareerOS" }).click();

  const panel = page.getByRole("region", { name: "Ask CareerOS" });
  await expect(panel).toBeVisible();
  await expect(
    panel.getByRole("button", { name: /I don't know what career to choose/ })
  ).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(panel).toBeHidden();
});

test("the API reports healthy", async ({ request }) => {
  const res = await request.get("/api/health");
  expect(res.ok()).toBe(true);
  expect(await res.json()).toMatchObject({ ok: true, status: "healthy" });
});

test("the hero's North Star opens the night-sky tour of the eight areas", async ({ page }) => {
  const errors = watchForPageErrors(page);
  await page.goto("/");
  await page.getByRole("button", { name: /Tap the star/ }).click();

  const tour = page.getByRole("dialog", { name: /Eight areas/ });
  await expect(tour).toBeVisible();
  await expect(tour.getByText(/Area 1 of 8/)).toBeVisible();
  await tour.getByRole("button", { name: "Pause the tour" }).click();
  await tour.getByRole("button", { name: "Next area" }).click();
  await expect(tour.getByText(/Area 2 of 8/)).toBeVisible();

  await page.keyboard.press("Escape");
  await expect(tour).toBeHidden();
  expect(errors).toEqual([]);
});
