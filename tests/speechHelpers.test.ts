// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { createPlayback, findBrowserVoice, stopPlayback } from "@/components/speech/speechPlayback";
import { createRecognition, firstTranscript } from "@/components/speech/speechRecognition";

const voice = (lang: string) => ({ lang }) as SpeechSynthesisVoice;

function stubVoices(langs: string[]) {
  const cancel = vi.fn();
  vi.stubGlobal("speechSynthesis", { getVoices: () => langs.map(voice), cancel });
  return { cancel };
}

afterEach(() => vi.unstubAllGlobals());

describe("findBrowserVoice", () => {
  it("prefers an exact locale match, normalising underscores and case", () => {
    stubVoices(["hi-IN", "te_in"]);
    expect(findBrowserVoice("te-IN")?.lang).toBe("te_in");
  });

  it("falls back to any voice for the same language", () => {
    stubVoices(["en-US", "fr-FR"]);
    expect(findBrowserVoice("en-IN")?.lang).toBe("en-US");
  });

  it("returns undefined when no voice speaks the language", () => {
    stubVoices(["en-US"]);
    expect(findBrowserVoice("te-IN")).toBeUndefined();
  });
});

describe("stopPlayback", () => {
  it("cancels requests, audio and browser speech, and frees blob URLs", () => {
    const { cancel } = stubVoices([]);
    const revoke = vi.spyOn(URL, "revokeObjectURL").mockImplementation(() => {});
    const playback = createPlayback();
    playback.controller = new AbortController();
    const pause = vi.fn();
    playback.audio = { pause } as unknown as HTMLAudioElement;
    playback.objectUrls = ["blob:a", "blob:b"];

    stopPlayback(playback);

    expect(playback.cancelled).toBe(true);
    expect(playback.controller.signal.aborted).toBe(true);
    expect(pause).toHaveBeenCalled();
    expect(cancel).toHaveBeenCalled();
    expect(revoke).toHaveBeenCalledTimes(2);
    expect(playback.objectUrls).toEqual([]);
    revoke.mockRestore();
  });
});

describe("speech recognition helpers", () => {
  it("extracts and trims the first transcript", () => {
    expect(firstTranscript({ results: [{ 0: { transcript: "  hello  " } }] })).toBe("hello");
    expect(firstTranscript({ results: [] })).toBe("");
  });

  it("configures a single-shot recogniser and forwards non-empty transcripts", () => {
    class FakeRecognition {
      lang = "";
      interimResults = true;
      maxAlternatives = 5;
      onresult = null;
      onerror = null;
      onend = null;
      start() {}
      stop() {}
    }
    const onTranscript = vi.fn();
    const onStop = vi.fn();
    const rec = createRecognition(FakeRecognition, "hi-IN", { onTranscript, onStop });

    expect(rec.lang).toBe("hi-IN");
    expect(rec.interimResults).toBe(false);
    expect(rec.maxAlternatives).toBe(1);

    rec.onresult?.({ results: [{ 0: { transcript: "   " } }] });
    expect(onTranscript).not.toHaveBeenCalled();
    rec.onresult?.({ results: [{ 0: { transcript: " namaste " } }] });
    expect(onTranscript).toHaveBeenCalledWith("namaste");

    rec.onend?.();
    rec.onerror?.();
    expect(onStop).toHaveBeenCalledTimes(2);
  });
});
