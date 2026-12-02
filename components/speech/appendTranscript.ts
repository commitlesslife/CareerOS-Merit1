/** Appends dictated text to what was already typed, trimmed and capped at `max` characters. */
export function appendTranscript(prev: string, text: string, max: number): string {
  return `${prev} ${text}`.trim().slice(0, max);
}
