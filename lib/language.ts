import type { Language } from "./types";

/** Speech API locale codes supported by VoiceInput / SpeakButton. */
export type SpeechLang = "en-IN" | "hi-IN" | "te-IN";

/** Human-readable language names shown in the UI. */
export const LANGUAGE_LABELS: Record<Language, string> = {
  en: "English",
  hi: "हिन्दी (Hindi)",
  te: "తెలుగు (Telugu)",
};

/** Language names used inside AI prompts, including the expected script. */
export const LANGUAGE_PROMPT_NAMES: Record<Language, string> = {
  en: "simple Indian English",
  hi: "Hindi written in Devanagari script",
  te: "Telugu written in Telugu script",
};

/** Maps a profile language to the browser speech locale. */
export const SPEECH_LANG: Record<Language, SpeechLang> = {
  en: "en-IN",
  hi: "hi-IN",
  te: "te-IN",
};
