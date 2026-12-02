import { describe, expect, it } from "vitest";
import { preferModel } from "@/lib/gemini/client";
import { collectGroundedSources } from "@/lib/gemini/grounding";
import { extractSpeech } from "@/lib/gemini/speech";

describe("preferModel", () => {
  it("moves the preferred model to the front without duplicating it", () => {
    expect(preferModel(["a", "b", "c"], "b")).toEqual(["b", "a", "c"]);
    expect(preferModel(["a", "b"], "z")).toEqual(["z", "a", "b"]);
  });

  it("returns the chain unchanged when no model is preferred", () => {
    expect(preferModel(["a", "b"])).toEqual(["a", "b"]);
  });
});

describe("collectGroundedSources", () => {
  it("keeps unique web URIs, falls back to the URI as title and caps title length", () => {
    const sources = collectGroundedSources([
      { web: { uri: "https://a.example", title: "A" } },
      { web: { uri: "https://a.example", title: "A again" } },
      { web: { uri: "https://b.example" } },
      { web: { title: "no uri" } },
      { web: { uri: "https://c.example", title: "x".repeat(300) } },
    ]);
    expect(sources.map((s) => s.uri)).toEqual([
      "https://a.example",
      "https://b.example",
      "https://c.example",
    ]);
    expect(sources[0].title).toBe("A");
    expect(sources[1].title).toBe("https://b.example");
    expect(sources[2].title).toHaveLength(200);
  });
});

describe("extractSpeech", () => {
  it("decodes the first inline audio part and defaults the MIME type", () => {
    const data = Buffer.from("RIFF").toString("base64");
    const speech = extractSpeech({
      candidates: [{ content: { parts: [{}, { inlineData: { data } }] } }],
    });
    expect(Buffer.from(speech.audio).toString()).toBe("RIFF");
    expect(speech.mimeType).toBe("audio/wav");
  });

  it("throws when the response has no audio", () => {
    expect(() => extractSpeech({ candidates: [] })).toThrow("TTS model returned no audio");
  });
});
