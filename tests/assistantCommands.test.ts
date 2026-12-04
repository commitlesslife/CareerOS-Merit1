import { describe, expect, it } from "vitest";
import { formatList, HELP_TEXT, routeMessage } from "@/lib/features/assistant/commands";

/** The text of a direct reply, or an empty string when the message goes to the AI. */
const replyText = (text: string) => {
  const route = routeMessage(text);
  return route.kind === "reply" ? route.text : "";
};

describe("Assistant bot commands", () => {
  it("sends plain messages to the Career Agent", () => {
    expect(routeMessage("  Is BCA good after Class 12? ")).toEqual({
      kind: "ask",
      question: "Is BCA good after Class 12?",
    });
  });

  it("answers /start, /help and empty messages with the command list", () => {
    for (const text of ["/start", "/help", "/start abc123", "   "]) {
      expect(routeMessage(text)).toEqual({ kind: "reply", text: HELP_TEXT });
    }
  });

  it("passes the text after /ask to the Career Agent, and explains /ask on its own", () => {
    expect(routeMessage("/ask Which skills first?")).toEqual({
      kind: "ask",
      question: "Which skills first?",
    });
    expect(replyText("/ask")).toMatch(/Write your question after \/ask/);
  });

  it("accepts commands addressed to the bot by name, in any case", () => {
    expect(replyText("/Hackathons@CareerOSAssistantBot")).toBe(formatList("hackathons"));
  });

  it("lists catalog hackathons with their official links", () => {
    const text = formatList("hackathons");
    expect(text).toMatch(/^Hackathons and competitions:/);
    expect(text).toContain("https://");
    expect(text).toMatch(/check each official page/);
    expect(text.split("\n\n").length).toBeLessThanOrEqual(8);
  });

  it("narrows a list to the student's stage", () => {
    const school = replyText("/hackathons school");
    expect(school).toMatch(/for school students:/);
    expect(school).not.toMatch(/Smart India Hackathon/);
    expect(replyText("/scholarships college")).toMatch(/^Scholarships for college students:/);
  });

  it("ignores an unknown stage word instead of returning nothing", () => {
    expect(replyText("/internships anything")).toBe(formatList("internships"));
  });

  it("says when a stage has no entries for a list", () => {
    expect(formatList("opensource", "class10")).toMatch(/No open-source programmes/);
  });

  it("explains unknown commands and shows what is available", () => {
    const text = replyText("/dance");
    expect(text).toMatch(/I don't know \/dance yet/);
    expect(text).toContain("/hackathons");
  });
});
