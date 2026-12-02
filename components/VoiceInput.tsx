"use client";

import React, { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Mic, MicOff } from "lucide-react";
import { Button } from "./ui/Button";

import type { SpeechLang } from "@/lib/language";

export type { SpeechLang };

const LANG_LABELS: Record<SpeechLang, string> = {
  "en-IN": "English (India)",
  "hi-IN": "Hindi",
  "te-IN": "Telugu",
};

const emptySubscribe = () => () => {};

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  0: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike {
  results: ArrayLike<SpeechRecognitionResultLike>;
}

interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

type SpeechRecognitionCtor = new () => SpeechRecognitionLike;

export function VoiceInput({
  lang = "en-IN",
  onTranscript,
  disabled = false,
}: {
  lang?: SpeechLang;
  onTranscript: (text: string) => void;
  disabled?: boolean;
}) {
  const supported = useSyncExternalStore(
    emptySubscribe,
    () => {
      const win = window as unknown as {
        SpeechRecognition?: SpeechRecognitionCtor;
        webkitSpeechRecognition?: SpeechRecognitionCtor;
      };
      return Boolean(win.SpeechRecognition || win.webkitSpeechRecognition);
    },
    () => false
  );
  const [listening, setListening] = useState(false);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);

  useEffect(() => {
    return () => {
      recognitionRef.current?.stop();
    };
  }, []);

  const toggle = () => {
    if (!supported) return;
    if (listening) {
      recognitionRef.current?.stop();
      setListening(false);
      return;
    }

    const win = window as unknown as {
      SpeechRecognition?: SpeechRecognitionCtor;
      webkitSpeechRecognition?: SpeechRecognitionCtor;
    };
    const Ctor = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!Ctor) return;

    const rec = new Ctor();
    rec.lang = lang;
    rec.interimResults = false;
    rec.maxAlternatives = 1;
    rec.onresult = (event) => {
      const transcript = event.results?.[0]?.[0]?.transcript ?? "";
      if (transcript.trim()) onTranscript(transcript.trim());
    };
    rec.onerror = () => setListening(false);
    rec.onend = () => setListening(false);
    recognitionRef.current = rec;
    setListening(true);
    rec.start();
  };

  const langLabel = LANG_LABELS[lang];

  if (!supported) {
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
