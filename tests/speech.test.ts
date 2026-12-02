import { beforeEach, describe, expect, it, vi } from "vitest";
import { POST } from "@/app/api/tts/route";
import { TtsRequestSchema } from "@/lib/features/tts/schemas";
import { generateSpeech } from "@/lib/gemini";
import {
  pcmToWav,
  SPEECH_CHUNK_CHARS,
  speechLangToLanguage,
  splitForSpeech,
  toWav,
} from "@/lib/speech";

vi.mock("@/lib/gemini", () => ({ generateSpeech: vi.fn() }));

const ascii = (bytes: Uint8Array, from: number, to: number) =>
  String.fromCharCode(...bytes.slice(from, to));

describe("splitForSpeech", () => {
  it("keeps short text as a single chunk", () => {
    expect(splitForSpeech("Hello there. How are you?")).toEqual(["Hello there. How are you?"]);
  });

  it("splits long text on sentence boundaries without exceeding the limit", () => {
    const sentence = "This is a reasonably long sentence about career choices.";
    const chunks = splitForSpeech(Array(20).fill(sentence).join(" "), 120);
    expect(chunks.length).toBeGreaterThan(1);
    for (const chunk of chunks) {
      expect(chunk.length).toBeLessThanOrEqual(120);
      expect(chunk.endsWith(".")).toBe(true);
    }
  });

  it("treats the Devanagari danda as a sentence end", () => {
    const chunks = splitForSpeech("पहला वाक्य। दूसरा वाक्य।", 12);
    expect(chunks).toEqual(["पहला वाक्य।", "दूसरा वाक्य।"]);
  });

  it("hard-wraps a single sentence longer than the limit", () => {
    const chunks = splitForSpeech("word ".repeat(200), 50);
    expect(chunks.every((c) => c.length <= 50)).toBe(true);
    expect(chunks.join(" ").split(/\s+/).filter(Boolean)).toHaveLength(200);
  });

  it("returns no chunks for blank text", () => {
    expect(splitForSpeech("   ")).toEqual([]);
  });
});

describe("WAV helpers", () => {
  it("wraps PCM in a valid 44-byte RIFF header", () => {
    const pcm = new Uint8Array([1, 2, 3, 4]);
    const wav = pcmToWav(pcm, 24_000);
    const view = new DataView(wav.buffer);
    expect(ascii(wav, 0, 4)).toBe("RIFF");
    expect(ascii(wav, 8, 12)).toBe("WAVE");
    expect(view.getUint32(24, true)).toBe(24_000);
    expect(view.getUint32(40, true)).toBe(4);
    expect(wav.length).toBe(48);
  });

  it("passes WAV through untouched and wraps raw PCM using the mime rate", () => {
    const existing = pcmToWav(new Uint8Array([9, 9]), 16_000);
    expect(toWav(existing, "audio/wav")).toBe(existing);
    const wrapped = toWav(new Uint8Array([1, 2]), "audio/L16;codec=pcm;rate=16000");
    expect(new DataView(wrapped.buffer).getUint32(24, true)).toBe(16_000);
  });

  it("maps speech locales back to profile languages", () => {
    expect(speechLangToLanguage("te-IN")).toBe("te");
    expect(speechLangToLanguage("hi-IN")).toBe("hi");
  });
});

describe("POST /api/tts", () => {
  let ip = 0;
  const post = (body: unknown) =>
    new Request("http://localhost/api/tts", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-forwarded-for": `10.9.0.${++ip}` },
      body: JSON.stringify(body),
    });

  beforeEach(() => vi.mocked(generateSpeech).mockReset());

  it("returns audio/wav for a valid chunk", async () => {
    vi.mocked(generateSpeech).mockResolvedValueOnce({
      audio: new Uint8Array([1, 2, 3, 4]),
      mimeType: "audio/L16;rate=24000",
    });
    const res = await POST(post({ text: "నమస్తే", language: "te" }));
    expect(res.status).toBe(200);
    expect(res.headers.get("Content-Type")).toBe("audio/wav");
    const bytes = new Uint8Array(await res.arrayBuffer());
    expect(ascii(bytes, 0, 4)).toBe("RIFF");
    // Only the text is sent; the language travels as a BCP-47 code, never as spoken instructions.
    expect(vi.mocked(generateSpeech)).toHaveBeenCalledWith("నమస్తే", "te-IN");
  });

  it("rejects unsupported languages and oversized chunks without calling the model", async () => {
    expect((await POST(post({ text: "hi", language: "fr" }))).status).toBe(400);
    expect(
      TtsRequestSchema.safeParse({ text: "x".repeat(SPEECH_CHUNK_CHARS * 2 + 1), language: "en" })
        .success
    ).toBe(false);
    expect(generateSpeech).not.toHaveBeenCalled();
  });
});
