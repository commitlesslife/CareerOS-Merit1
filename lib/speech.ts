import type { Language } from "./types";
import type { SpeechLang } from "./language";

/** Maximum characters per text-to-speech request (keeps the first audio fast). */
export const SPEECH_CHUNK_CHARS = 380;

const SPEECH_TO_LANGUAGE: Record<SpeechLang, Language> = {
  "en-IN": "en",
  "hi-IN": "hi",
  "te-IN": "te",
};

/** Converts a browser speech locale back to a profile language. */
export function speechLangToLanguage(lang: SpeechLang): Language {
  return SPEECH_TO_LANGUAGE[lang];
}

/**
 * Splits text into sentence-aligned chunks of at most `maxChars`, so audio
 * can start playing while later chunks are still being generated. Handles
 * Latin punctuation and the Devanagari danda (।).
 */
export function splitForSpeech(text: string, maxChars = SPEECH_CHUNK_CHARS): string[] {
  const sentences = text
    .replace(/\s+/g, " ")
    .trim()
    .split(/(?<=[.!?।])\s+/)
    .filter(Boolean);

  const chunks: string[] = [];
  let current = "";
  for (const sentence of sentences) {
    // Hard-wrap sentences that are longer than a chunk on their own.
    const pieces =
      sentence.length > maxChars
        ? (sentence.match(new RegExp(`.{1,${maxChars}}(\\s|$)`, "g")) ?? [sentence])
        : [sentence];
    for (const piece of pieces) {
      const candidate = current ? `${current} ${piece.trim()}` : piece.trim();
      if (candidate.length > maxChars && current) {
        chunks.push(current);
        current = piece.trim();
      } else {
        current = candidate;
      }
    }
  }
  if (current) chunks.push(current);
  return chunks;
}

/** Wraps raw 16-bit little-endian PCM in a WAV container. */
export function pcmToWav(pcm: Uint8Array, sampleRate = 24_000, channels = 1): Uint8Array {
  const bitsPerSample = 16;
  const blockAlign = (channels * bitsPerSample) / 8;
  const header = new DataView(new ArrayBuffer(44));
  const writeAscii = (offset: number, text: string) =>
    [...text].forEach((ch, i) => header.setUint8(offset + i, ch.charCodeAt(0)));

  writeAscii(0, "RIFF");
  header.setUint32(4, 36 + pcm.length, true);
  writeAscii(8, "WAVE");
  writeAscii(12, "fmt ");
  header.setUint32(16, 16, true);
  header.setUint16(20, 1, true);
  header.setUint16(22, channels, true);
  header.setUint32(24, sampleRate, true);
  header.setUint32(28, sampleRate * blockAlign, true);
  header.setUint16(32, blockAlign, true);
  header.setUint16(34, bitsPerSample, true);
  writeAscii(36, "data");
  header.setUint32(40, pcm.length, true);

  const wav = new Uint8Array(44 + pcm.length);
  wav.set(new Uint8Array(header.buffer), 0);
  wav.set(pcm, 44);
  return wav;
}

/**
 * Normalises model audio to WAV: passes through RIFF/WAV data and wraps raw
 * PCM (e.g. `audio/L16;rate=24000`) with a header.
 */
export function toWav(audio: Uint8Array, mimeType: string): Uint8Array {
  const isRiff =
    audio.length >= 4 && String.fromCharCode(audio[0], audio[1], audio[2], audio[3]) === "RIFF";
  if (isRiff) return audio;
  const rate = Number(/rate=(\d+)/i.exec(mimeType)?.[1] ?? 24_000);
  return pcmToWav(audio, rate);
}
