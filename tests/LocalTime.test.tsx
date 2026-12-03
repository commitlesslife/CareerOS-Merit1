// @vitest-environment jsdom
import React from "react";
import { render } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { LocalTime } from "@/components/ui";

const format = (d: Date) => `day ${d.getUTCDate()}`;

describe("LocalTime", () => {
  it("leaves the text empty on the server so hydration cannot mismatch", () => {
    const html = renderToString(<LocalTime iso="2026-12-03T10:00:00Z" format={format} />);
    expect(html).toBe('<time dateTime="2026-12-03T10:00:00Z"></time>');
  });

  it("formats the time in the browser", () => {
    const { container } = render(<LocalTime iso="2026-12-03T10:00:00Z" format={format} />);
    expect(container.querySelector("time")).toHaveTextContent("day 3");
  });

  it("shows nothing for an invalid date", () => {
    const { container } = render(<LocalTime iso="not a date" format={format} />);
    expect(container.querySelector("time")).toHaveTextContent("");
  });
});
