import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

/**
 * jsdom cannot lay out a page, so axe's colour-contrast rule is checked here instead:
 * every colour token used for text is measured against the backgrounds it sits on,
 * using the WCAG 2 relative-luminance formula and the values in app/globals.css.
 */
const css = readFileSync(path.resolve(import.meta.dirname, "../app/globals.css"), "utf8");
const TOKENS = Object.fromEntries(
  [...css.matchAll(/--color-([a-z]+(?:-\d+)?):\s*(#[0-9a-fA-F]{6})/g)].map((m) => [m[1], m[2]])
);

function luminance(hex: string): number {
  const [r = 0, g = 0, b = 0] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(foreground: string, background: string): number {
  const [light, dark] = [luminance(token(foreground)), luminance(token(background))].sort(
    (a, b) => b - a
  );
  return ((light ?? 0) + 0.05) / ((dark ?? 0) + 0.05);
}

function token(name: string): string {
  const value = TOKENS[name];
  if (!value) throw new Error(`Unknown colour token: ${name}`);
  return value;
}

/** Text colours used on the light paper and card surfaces. */
const TEXT_ON_LIGHT = [
  "ink-50",
  "ink-100",
  "ink-200",
  "ink-300",
  "ink-400",
  "ink-500",
  "brand-50",
  "brand-100",
  "brand-200",
  "brand-300",
  "brand-400",
  "rose-200",
  "rose-300",
  "emerald-200",
  "emerald-300",
  "amber-100",
  "amber-200",
  "amber-300",
  "sky-100",
  "marigold-600",
];

/** Light text on dark fills: buttons, the persona switch, the hero chat bubble. */
const TEXT_ON_DARK: [string, string][] = [
  ["ink-950", "brand-500"],
  ["ink-950", "ink-100"],
  ["marigold-300", "ink-100"],
];

describe("colour contrast (WCAG 2.1 AA, 4.5:1 for normal text)", () => {
  it.each(TEXT_ON_LIGHT)("%s is readable on paper and on cards", (name) => {
    expect(contrast(name, "paper")).toBeGreaterThanOrEqual(4.5);
    expect(contrast(name, "surface")).toBeGreaterThanOrEqual(4.5);
  });

  it.each(TEXT_ON_DARK)("%s is readable on %s", (text, background) => {
    expect(contrast(text, background)).toBeGreaterThanOrEqual(4.5);
  });

  it("measures known pairs correctly", () => {
    expect(contrast("ink-50", "paper")).toBeGreaterThan(15);
  });
});
