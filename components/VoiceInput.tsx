"use client";

import { Mic, MicOff } from "lucide-react";
import { useVoiceInput } from "./speech/useVoiceInput";
import { Button } from "./ui/Button";

import type { SpeechLang } from "@/lib/language";

export type { SpeechLang };

const LANG_LABELS: Record<SpeechLang, string> = {
  "en-IN": "English (India)",
  "hi-IN": "Hindi",
  "te-IN": "Telugu",
};

/** Disabled stand-in shown when the browser has no speech recognition. */
function VoiceUnavailable({ langLabel }: { langLabel: string }) {
  return (
    <div className="inline-flex items-center gap-2">
      <Button
        variant="outline"
        size="sm"
        disabled
        aria-label={`Voice input in ${langLabel} unavailable in this browser`}
      >
        <MicOff className="h-3.5 w-3.5" aria-hidden="true" />
        <span>Voice unavailable (use Chrome or Edge)</span>
      </Button>
    </div>
  );
}

export interface VoiceInputProps {
  lang?: SpeechLang;
  onTranscript: (text: string) => void;
  disabled?: boolean;
}

/** Microphone toggle that dictates speech in the chosen language into a text field. */
export function VoiceInput({ lang = "en-IN", onTranscript, disabled = false }: VoiceInputProps) {
  const { supported, listening, toggle } = useVoiceInput(lang, onTranscript);
  const langLabel = LANG_LABELS[lang];

  if (!supported) return <VoiceUnavailable langLabel={langLabel} />;

  return (
    <Button
      variant={listening ? "danger" : "secondary"}
      size="sm"
      onClick={toggle}
      disabled={disabled}
      aria-pressed={listening}
      aria-label={
        listening ? `Stop voice input in ${langLabel}` : `Start voice input in ${langLabel}`
      }
    >
      <Mic className={`h-3.5 w-3.5 ${listening ? "animate-pulse" : ""}`} aria-hidden="true" />
      <span>{listening ? "Stop Mic" : `Speak (${lang.split("-")[0].toUpperCase()})`}</span>
    </Button>
  );
}
