"use client";

import type { ReactNode } from "react";
import { LoaderCircle, Volume2, VolumeX } from "lucide-react";
import type { SpeechLang } from "@/lib/language";
import { useSpeech, type SpeechStatus } from "./speech/useSpeech";
import { Button } from "./ui/Button";

const LANG_NAMES: Record<SpeechLang, string> = {
  "en-IN": "English",
  "hi-IN": "Hindi",
  "te-IN": "Telugu",
};

const STATUS_ICON: Record<SpeechStatus, ReactNode> = {
  idle: <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />,
  loading: <LoaderCircle className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />,
  playing: <VolumeX className="h-3.5 w-3.5" aria-hidden="true" />,
};

/** Visible button text: the caller's label while idle, otherwise what the button will do. */
function statusText(status: SpeechStatus, label: string): string {
  const text: Record<SpeechStatus, string> = {
    idle: label,
    loading: "Preparing audio…",
    playing: "Stop",
  };
  return text[status];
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
  const { status, error, toggle } = useSpeech(text, lang);
  const idle = status === "idle";

  return (
    <span className="inline-flex flex-col items-start gap-1">
      <Button
        variant="outline"
        size="sm"
        onClick={toggle}
        aria-pressed={!idle}
        aria-label={idle ? `${label} in ${LANG_NAMES[lang]}` : "Stop reading aloud"}
      >
        {STATUS_ICON[status]}
        <span>{statusText(status, label)}</span>
      </Button>
      {error ? (
        <span role="alert" className="text-xs text-rose-300">
          {error}
        </span>
      ) : null}
    </span>
  );
}
