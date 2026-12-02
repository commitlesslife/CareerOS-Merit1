"use client";

import { useId, useState } from "react";
import { LoaderCircle, Send } from "lucide-react";
import { VoiceInput } from "@/components/VoiceInput";
import { Alert, Button } from "@/components/ui";
import { useApiAction } from "@/lib/client/useApiAction";
import type { SpeechLang } from "@/lib/language";
import type { AgentEvent, StudentProfile } from "@/lib/types";

interface ChatMessage {
  id: string;
  role: "student" | "agent";
  text: string;
}

interface AgentChatResponse {
  ok: true;
  result: string;
  profile: StudentProfile;
  events: AgentEvent[];
}

const SUGGESTIONS = [
  "What should I focus on this week?",
  "Which hackathons or scholarships fit me right now?",
  "Explain the BiPC vs MPC choice for me",
];

export interface AgentChatProps {
  profile: StudentProfile;
  speechLang: SpeechLang;
  onProfileUpdate: (next: StudentProfile) => void;
}

/** Free-form chat with the Career Agent, which can call tools on the student's profile. */
export function AgentChat({ profile, speechLang, onProfileUpdate }: AgentChatProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const api = useApiAction<{ prompt: string; profile: StudentProfile }, AgentChatResponse>(
    "/api/agent"
  );
  const inputId = useId();

  const ask = async (text: string) => {
    const prompt = text.trim();
    if (!prompt || api.loading) return;
    setMessages((m) => [...m, { id: crypto.randomUUID(), role: "student", text: prompt }]);
    setInput("");
    const res = await api.run({ prompt, profile });
    if (!res) return;
    onProfileUpdate(res.profile);
    setMessages((m) => [
      ...m,
      {
        id: crypto.randomUUID(),
        role: "agent",
        text: res.result || "Done — check your activity feed for what changed.",
      },
    ]);
  };

  return (
    <div className="space-y-4">
      <div
        role="log"
        aria-live="polite"
        aria-label="Conversation with your Career Agent"
        className="max-h-80 space-y-3 overflow-y-auto"
      >
        {messages.length === 0 ? (
          <div className="flex flex-wrap gap-2">
            {SUGGESTIONS.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => ask(s)}
                className="rounded-full border border-ink-700 px-3 py-1.5 text-xs text-ink-200 hover:border-brand-500/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400 cursor-pointer"
              >
                {s}
              </button>
            ))}
          </div>
        ) : null}
        {messages.map((m) => (
          <div
            key={m.id}
            className={`max-w-[90%] whitespace-pre-line rounded-2xl px-4 py-2.5 text-sm ${
              m.role === "student"
                ? "ml-auto bg-brand-500/15 text-brand-50"
                : "bg-ink-900 text-ink-100"
            }`}
          >
            <span className="sr-only">{m.role === "student" ? "You said: " : "Agent: "}</span>
            {m.text}
          </div>
        ))}
        {api.loading ? (
          <p role="status" className="flex items-center gap-2 text-xs text-ink-300">
            <LoaderCircle className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
            Agent is checking your profile and tools…
          </p>
        ) : null}
      </div>
      {api.error ? <Alert>{api.error}</Alert> : null}
      <form
        className="flex flex-wrap gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          void ask(input);
        }}
      >
        <label htmlFor={inputId} className="sr-only">
          Ask your Career Agent
        </label>
        <input
          id={inputId}
          value={input}
          maxLength={2000}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask anything about your career…"
          className="h-10 min-w-48 flex-1 rounded-xl border border-ink-700 bg-paper px-3 text-sm text-ink-100 placeholder:text-ink-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400"
        />
        <VoiceInput lang={speechLang} disabled={api.loading} onTranscript={(t) => setInput(t)} />
        <Button type="submit" disabled={api.loading || !input.trim()}>
          <Send className="h-4 w-4" aria-hidden="true" />
          Ask
        </Button>
      </form>
    </div>
  );
}
