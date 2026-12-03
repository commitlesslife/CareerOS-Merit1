import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

/**
 * axe-core in a real browser, so the rules jsdom cannot run (colour contrast above all)
 * are checked on the rendered pages, with a demo student loaded so every card has content.
 */
const PAGES = [
  "/",
  "/onboard",
  "/base-camp?demo=arjun",
  "/test-drive?demo=priya",
  "/futures?demo=priya",
  "/roadmap?demo=arjun",
  "/proof?demo=arjun",
  "/gap?demo=arjun",
  "/resume?demo=arjun",
  "/interview?demo=arjun",
  "/agent?demo=arjun",
  "/account",
];

for (const path of PAGES) {
  test(`${path} has no WCAG 2.1 A or AA violations`, async ({ page }) => {
    await page.goto(path);
    await page.waitForLoadState("networkidle");
    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .analyze();
    const violations = results.violations.map(
      (v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`
    );
    expect(violations).toEqual([]);
  });
}
