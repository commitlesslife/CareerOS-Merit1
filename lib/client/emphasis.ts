/** One run of chat text, bold or plain. */
export interface TextRun {
  text: string;
  bold: boolean;
}

const BOLD = /\*\*(.+?)\*\*/g;

/**
 * Splits model text on **bold** markers so the chat can show emphasis as real bold text,
 * and turns "* " list markers into bullets. Everything stays plain text; no HTML is parsed.
 */
export function toTextRuns(text: string): TextRun[] {
  const normalized = text.replace(/^(\s*)\* /gm, "$1• ");
  const runs: TextRun[] = [];
  let last = 0;
  for (const match of normalized.matchAll(BOLD)) {
    if (match.index > last) runs.push({ text: normalized.slice(last, match.index), bold: false });
    runs.push({ text: match[1] ?? "", bold: true });
    last = match.index + match[0].length;
  }
  if (last < normalized.length) runs.push({ text: normalized.slice(last), bold: false });
  return runs;
}
