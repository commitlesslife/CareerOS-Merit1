"use client";

import { useId } from "react";
import { LoaderCircle, Send } from "lucide-react";
import { VoiceInput } from "@/components/VoiceInput";
import { Button } from "@/components/ui";
import { toTextRuns } from "@/lib/client/emphasis";
import type { SpeechLang } from "@/lib/language";
import type { ChatMessage } from "./useAgentChat";

const SUGGESTIONS = [
  "I don't know what career to choose. Guide me step by step.",
  "What should I focus on this week?",
  "Which hackathons or scholarships fit me right now?",
  "Explain the BiPC vs MPC choice for me",
];

const BUBBLE: Record<ChatMessage["role"], { className: string; speaker: string }> = {
  student: { className: "ml-auto bg-brand-500/15 text-brand-50", speaker: "You said: " },
  agent: { className: "bg-ink-900 text-ink-100", speaker: "Agent: " },
};

/** Starter questions shown before the first message. */
function Suggestions({ onAsk }: { onAsk: (text: string) => void }) {
  return (
    <div className="flex flex-wrap gap-2">
      {SUGGESTIONS.map((s) => (
        <button
          key={s}
          type="button"
          onClick={() => onAsk(s)}
          className="rounded-full border border-ink-700 px-3 py-1.5 text-xs text-ink-200 hover:border-brand-500/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400 cursor-pointer"
        >
          {s}
        </button>
      ))}
    </div>
  );
}

/** One chat bubble, with a screen-reader prefix naming the speaker. */
function MessageBubble({ message }: { message: ChatMessage }) {
  const bubble = BUBBLE[message.role];
  return (
    <div
      className={`max-w-[90%] whitespace-pre-line rounded-2xl px-4 py-2.5 text-sm ${bubble.className}`}
    >
      <span className="sr-only">{bubble.speaker}</span>
      {toTextRuns(message.text).map((run, i) =>
        run.bold ? <strong key={i}>{run.text}</strong> : <span key={i}>{run.text}</span>
      )}
    </div>
  );
}

interface ChatLogProps {
  messages: ChatMessage[];
  loading: boolean;
  onAsk: (text: string) => void;
}

/** Live conversation log: suggestions, messages and a thinking indicator. */
export function ChatLog({ messages, loading, onAsk }: ChatLogProps) {
  return (
    <div
      role="log"
      aria-live="polite"
      aria-label="Conversation with your Career Agent"
      className="max-h-80 space-y-3 overflow-y-auto"
    >
      {messages.length === 0 ? <Suggestions onAsk={onAsk} /> : null}
      {messages.map((m) => (
        <MessageBubble key={m.id} message={m} />
      ))}
      {loading ? (
        <p role="status" className="flex items-center gap-2 text-xs text-ink-300">
          <LoaderCircle className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
          Agent is checking your profile and tools…
        </p>
      ) : null}
    </div>
  );
}

interface ChatComposerProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  loading: boolean;
  speechLang: SpeechLang;
}

/** Text (or voice) input for the next question. */
export function ChatComposer({
  value,
  onChange,
  onSubmit,
  loading,
  speechLang,
}: ChatComposerProps) {
  const inputId = useId();
  return (
    <form
      className="flex flex-wrap gap-2"
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit();
      }}
    >
      <label htmlFor={inputId} className="sr-only">
        Ask your Career Agent
      </label>
      <input
        id={inputId}
        value={value}
        maxLength={2000}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Ask anything about your career…"
        className="h-10 min-w-48 flex-1 rounded-xl border border-ink-700 bg-paper px-3 text-sm text-ink-100 placeholder:text-ink-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400"
      />
      <VoiceInput lang={speechLang} disabled={loading} onTranscript={(t) => onChange(t)} />
      <Button type="submit" disabled={loading || !value.trim()}>
        <Send className="h-4 w-4" aria-hidden="true" />
        Ask
      </Button>
    </form>
  );
}
