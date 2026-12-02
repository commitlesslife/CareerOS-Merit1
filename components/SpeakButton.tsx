"use client";

import React, { useEffect, useState, useSyncExternalStore } from "react";
import { Volume2, VolumeX } from "lucide-react";
import { Button } from "./ui/Button";
import type { SpeechLang } from "@/lib/language";

const LANG_LABELS: Record<SpeechLang, string> = {
  "en-IN": "English (India)",
  "hi-IN": "Hindi",
  "te-IN": "Telugu",
};

const emptySubscribe = () => () => {};

export function SpeakButton({
  text,
  lang = "en-IN",
  label = "Read aloud",
}: {
  text: string;
  lang?: SpeechLang;
  label?: string;
}) {
  const supported = useSyncExternalStore(
    emptySubscribe,
    () => typeof window !== "undefined" && "speechSynthesis" in window,
    () => false
  );
  const [speaking, setSpeaking] = useState(false);

  useEffect(() => {
    return () => {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const toggleSpeak = () => {
    if (!supported) return;
    if (speaking) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
      return;
    }

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = lang;
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);
    setSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };

  const langLabel = LANG_LABELS[lang];

  if (!supported) {
    return (
      <Button
        variant="ghost"
        size="sm"
        disabled
        aria-label={`Read aloud in ${langLabel} unavailable in this browser`}
      >
        <VolumeX className="h-3.5 w-3.5" aria-hidden="true" />
        <span>Audio unavailable in this browser</span>
      </Button>
    );
  }

  return (
    <Button
      variant="outline"
      size="sm"
      onClick={toggleSpeak}
      aria-pressed={speaking}
      aria-label={speaking ? `Stop reading aloud in ${langLabel}` : `${label} in ${langLabel}`}
    >
      {speaking ? (
        <VolumeX className="h-3.5 w-3.5" aria-hidden="true" />
      ) : (
        <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
      )}
      <span>{speaking ? "Stop" : label}</span>
    </Button>
  );
}
