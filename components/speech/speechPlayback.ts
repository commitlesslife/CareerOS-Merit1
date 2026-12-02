import type { SpeechLang } from "@/lib/language";
import { speechLangToLanguage, splitForSpeech } from "@/lib/speech";

/** Mutable handles for one read-aloud session, so it can be cancelled from anywhere. */
export interface Playback {
  cancelled: boolean;
  controller: AbortController | null;
  audio: HTMLAudioElement | null;
  objectUrls: string[];
}

/** A fresh, idle playback session. */
export function createPlayback(): Playback {
  return { cancelled: false, controller: null, audio: null, objectUrls: [] };
}

function hasSpeechSynthesis(): boolean {
  return typeof window !== "undefined" && "speechSynthesis" in window;
}

/** Finds an installed browser voice for the language (exact locale first, then same language). */
export function findBrowserVoice(lang: SpeechLang): SpeechSynthesisVoice | undefined {
  if (!hasSpeechSynthesis()) return undefined;
  const voices = window.speechSynthesis.getVoices();
  const normalised = (v: SpeechSynthesisVoice) => v.lang.replace("_", "-").toLowerCase();
  return (
    voices.find((v) => normalised(v) === lang.toLowerCase()) ??
    voices.find((v) => normalised(v).startsWith(lang.slice(0, 2).toLowerCase()))
  );
}

/** Voices load asynchronously in Chrome; touching the list triggers loading early. */
export function warmUpVoices(): void {
  if ("speechSynthesis" in window) window.speechSynthesis.getVoices();
}

/** Stops everything the session started: requests, audio, browser speech and blob URLs. */
export function stopPlayback(playback: Playback): void {
  playback.cancelled = true;
  playback.controller?.abort();
  playback.audio?.pause();
  if (hasSpeechSynthesis()) window.speechSynthesis.cancel();
  playback.objectUrls.forEach((u) => URL.revokeObjectURL(u));
  playback.objectUrls = [];
}

/** Speaks the text with an installed browser voice; `onDone` runs when it ends or fails. */
export function speakWithVoice(text: string, voice: SpeechSynthesisVoice, onDone: () => void) {
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.voice = voice;
  utterance.lang = voice.lang;
  utterance.onend = onDone;
  utterance.onerror = onDone;
  window.speechSynthesis.speak(utterance);
}

async function fetchChunk(
  chunk: string,
  lang: SpeechLang,
  signal: AbortSignal,
  playback: Playback
): Promise<string> {
  const res = await fetch("/api/tts", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text: chunk, language: speechLangToLanguage(lang) }),
    signal,
  });
  if (!res.ok) throw new Error(`TTS failed with ${res.status}`);
  const url = URL.createObjectURL(await res.blob());
  playback.objectUrls.push(url);
  return url;
}

function playUrl(url: string, playback: Playback): Promise<void> {
  return new Promise<void>((resolve, reject) => {
    const el = new Audio(url);
    playback.audio = el;
    el.onended = () => resolve();
    el.onerror = () => reject(new Error("Audio playback failed"));
    el.play().catch(reject);
  });
}

/**
 * Streams Gemini text-to-speech chunk by chunk, prefetching the next chunk
 * while the current one plays. Calls `onPlaying` as each chunk starts.
 * Resolves early if the session is cancelled; rejects on network or audio errors.
 */
export async function streamCloudSpeech(
  text: string,
  lang: SpeechLang,
  playback: Playback,
  onPlaying: () => void
): Promise<void> {
  const chunks = splitForSpeech(text);
  const controller = new AbortController();
  playback.controller = controller;
  const { signal } = controller;
  let next: Promise<string> | null = fetchChunk(chunks[0], lang, signal, playback);
  for (let i = 0; i < chunks.length && next; i++) {
    const url: string = await next;
    if (playback.cancelled) return;
    next = i + 1 < chunks.length ? fetchChunk(chunks[i + 1], lang, signal, playback) : null;
    onPlaying();
    await playUrl(url, playback);
  }
}
