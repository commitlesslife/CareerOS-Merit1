"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import type { SpeechLang } from "@/lib/language";
import {
  createRecognition,
  getRecognitionCtor,
  type SpeechRecognitionLike,
} from "./speechRecognition";

const emptySubscribe = () => () => {};

/** Whether the browser supports speech recognition; false during server render. */
function useRecognitionSupported(): boolean {
  return useSyncExternalStore(
    emptySubscribe,
    () => Boolean(getRecognitionCtor()),
    () => false
  );
}

/** Push-to-talk speech recognition: toggles listening and reports final transcripts. */
export function useVoiceInput(lang: SpeechLang, onTranscript: (text: string) => void) {
  const supported = useRecognitionSupported();
  const [listening, setListening] = useState(false);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);

  useEffect(() => {
    return () => {
      recognitionRef.current?.stop();
    };
  }, []);

  const start = () => {
    const Ctor = getRecognitionCtor();
    if (!Ctor) return;
    const rec = createRecognition(Ctor, lang, {
      onTranscript,
      onStop: () => setListening(false),
    });
    recognitionRef.current = rec;
    setListening(true);
    rec.start();
  };

  const toggle = () => {
    if (!supported) return;
    if (!listening) {
      start();
      return;
    }
    recognitionRef.current?.stop();
    setListening(false);
  };

  return { supported, listening, toggle };
}
