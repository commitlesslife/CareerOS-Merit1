"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { LoaderCircle, Volume2, VolumeX } from "lucide-react";
import type { SpeechLang } from "@/lib/language";
import { speechLangToLanguage, splitForSpeech } from "@/lib/speech";
import { Button } from "./ui/Button";

type Status = "idle" | "loading" | "playing";

const LANG_NAMES: Record<SpeechLang, string> = {
  "en-IN": "English",
  "hi-IN": "Hindi",
  "te-IN": "Telugu",
};

/** Finds an installed browser voice for the language (exact locale first, then same language). */
function findBrowserVoice(lang: SpeechLang): SpeechSynthesisVoice | undefined {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return undefined;
  const voices = window.speechSynthesis.getVoices();
  const normalised = (v: SpeechSynthesisVoice) => v.lang.replace("_", "-").toLowerCase();
  return (
    voices.find((v) => normalised(v) === lang.toLowerCase()) ??
    voices.find((v) => normalised(v).startsWith(lang.slice(0, 2).toLowerCase()))
  );
}

export interface SpeakButtonProps {
  text: string;
  lang?: SpeechLang;
  label?: string;
}

/**
 * Reads text aloud. Uses an installed browser voice when one exists for the
 * language; otherwise (typical for Telugu/Hindi on desktop) streams Gemini
 * text-to-speech chunk by chunk, prefetching the next chunk while playing.
 */
export function SpeakButton({ text, lang = "en-IN", label = "Read aloud" }: SpeakButtonProps) {
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState<string | null>(null);
  const cancelled = useRef(false);
  const controller = useRef<AbortController | null>(null);
  const audio = useRef<HTMLAudioElement | null>(null);
  const objectUrls = useRef<string[]>([]);

  const stop = useCallback(() => {
    cancelled.current = true;
    controller.current?.abort();
    audio.current?.pause();
    if (typeof window !== "undefined" && "speechSynthesis" in window)
      window.speechSynthesis.cancel();
    objectUrls.current.forEach((u) => URL.revokeObjectURL(u));
    objectUrls.current = [];
    setStatus("idle");
  }, []);

  // Voices load asynchronously in Chrome; touching the list triggers loading early.
  useEffect(() => {
    if ("speechSynthesis" in window) window.speechSynthesis.getVoices();
    return stop;
  }, [stop]);

  const speakWithBrowser = (voice: SpeechSynthesisVoice) => {
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.voice = voice;
    utterance.lang = voice.lang;
    utterance.onend = () => setStatus("idle");
    utterance.onerror = () => setStatus("idle");
    setStatus("playing");
    window.speechSynthesis.speak(utterance);
  };

  const fetchChunk = async (chunk: string, signal: AbortSignal): Promise<string> => {
    const res = await fetch("/api/tts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: chunk, language: speechLangToLanguage(lang) }),
      signal,
    });
    if (!res.ok) throw new Error(`TTS failed with ${res.status}`);
    const url = URL.createObjectURL(await res.blob());
    objectUrls.current.push(url);
    return url;
  };

  const playUrl = (url: string) =>
    new Promise<void>((resolve, reject) => {
      const el = new Audio(url);
      audio.current = el;
      el.onended = () => resolve();
      el.onerror = () => reject(new Error("Audio playback failed"));
      el.play().catch(reject);
    });

  const speakWithCloud = async () => {
    const chunks = splitForSpeech(text);
    const abort = new AbortController();
    controller.current = abort;
    setStatus("loading");
    try {
      let next: Promise<string> | null = fetchChunk(chunks[0], abort.signal);
      for (let i = 0; i < chunks.length && next; i++) {
        const url: string = await next;
        if (cancelled.current) return;
        next = i + 1 < chunks.length ? fetchChunk(chunks[i + 1], abort.signal) : null;
        setStatus("playing");
        await playUrl(url);
      }
    } catch {
      if (!cancelled.current) setError("Couldn't generate audio right now. Please try again.");
    } finally {
      if (!cancelled.current) setStatus("idle");
    }
  };

  const toggle = () => {
    if (status !== "idle") {
      stop();
      return;
    }
    if (!text.trim()) return;
    cancelled.current = false;
    setError(null);
    const voice = findBrowserVoice(lang);
    if (voice) speakWithBrowser(voice);
    else void speakWithCloud();
  };

  return (
    <span className="inline-flex flex-col items-start gap-1">
      <Button
        variant="outline"
        size="sm"
        onClick={toggle}
        aria-pressed={status !== "idle"}
        aria-label={status === "idle" ? `${label} in ${LANG_NAMES[lang]}` : "Stop reading aloud"}
      >
        {status === "loading" ? (
          <LoaderCircle className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
        ) : status === "playing" ? (
          <VolumeX className="h-3.5 w-3.5" aria-hidden="true" />
        ) : (
          <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
        )}
        <span>
          {status === "loading" ? "Preparing audio…" : status === "playing" ? "Stop" : label}
        </span>
      </Button>
      {error ? (
        <span role="alert" className="text-xs text-rose-300">
          {error}
        </span>
      ) : null}
    </span>
  );
}
