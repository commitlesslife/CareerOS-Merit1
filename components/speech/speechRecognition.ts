import type { SpeechLang } from "@/lib/language";

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  0: SpeechRecognitionAlternativeLike;
}

export interface SpeechRecognitionEventLike {
  results: ArrayLike<SpeechRecognitionResultLike>;
}

/** The subset of the Web Speech API recognition object we use. */
export interface SpeechRecognitionLike {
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

/** The browser's speech recognition constructor (standard or webkit-prefixed), if any. */
export function getRecognitionCtor(): SpeechRecognitionCtor | undefined {
  const win = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  };
  return win.SpeechRecognition || win.webkitSpeechRecognition;
}

/** The trimmed first transcript of a recognition result ("" when there is none). */
export function firstTranscript(event: SpeechRecognitionEventLike): string {
  return (event.results?.[0]?.[0]?.transcript ?? "").trim();
}

export interface RecognitionHandlers {
  onTranscript: (text: string) => void;
  onStop: () => void;
}

/** Creates a single-shot, final-results-only recogniser for the language. */
export function createRecognition(
  Ctor: SpeechRecognitionCtor,
  lang: SpeechLang,
  { onTranscript, onStop }: RecognitionHandlers
): SpeechRecognitionLike {
  const rec = new Ctor();
  rec.lang = lang;
  rec.interimResults = false;
  rec.maxAlternatives = 1;
  rec.onresult = (event) => {
    const transcript = firstTranscript(event);
    if (transcript) onTranscript(transcript);
  };
  rec.onerror = onStop;
  rec.onend = onStop;
  return rec;
}
