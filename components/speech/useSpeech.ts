"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { SpeechLang } from "@/lib/language";
import {
  createPlayback,
  findBrowserVoice,
  speakWithVoice,
  stopPlayback,
  streamCloudSpeech,
  warmUpVoices,
} from "./speechPlayback";

export type SpeechStatus = "idle" | "loading" | "playing";

const CLOUD_ERROR = "Couldn't generate audio right now. Please try again.";

/**
 * Read-aloud state for a piece of text: prefers an installed browser voice,
 * falls back to streamed cloud speech, and cleans up on stop or unmount.
 */
export function useSpeech(text: string, lang: SpeechLang) {
  const [status, setStatus] = useState<SpeechStatus>("idle");
  const [error, setError] = useState<string | null>(null);
  const playback = useRef(createPlayback());

  const stop = useCallback(() => {
    stopPlayback(playback.current);
    setStatus("idle");
  }, []);

  useEffect(() => {
    warmUpVoices();
    return stop;
  }, [stop]);

  const speakWithCloud = async () => {
    const session = playback.current;
    setStatus("loading");
    try {
      await streamCloudSpeech(text, lang, session, () => setStatus("playing"));
    } catch {
      if (!session.cancelled) setError(CLOUD_ERROR);
    } finally {
      if (!session.cancelled) setStatus("idle");
    }
  };

  const start = () => {
    playback.current.cancelled = false;
    setError(null);
    const voice = findBrowserVoice(lang);
    if (!voice) {
      void speakWithCloud();
      return;
    }
    setStatus("playing");
    speakWithVoice(text, voice, () => setStatus("idle"));
  };

  const toggle = () => {
    if (status !== "idle") stop();
    else if (text.trim()) start();
  };

  return { status, error, toggle };
}
