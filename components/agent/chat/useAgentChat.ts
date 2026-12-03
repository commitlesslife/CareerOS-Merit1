"use client";

import { useState } from "react";
import {
  MAX_CHAT_HISTORY,
  MAX_CHAT_TURN_CHARS,
  type AgentChatRequest,
  type AgentChatResponse,
  type ChatTurn,
} from "@/lib/agents/chat-schemas";
import { useApiAction } from "@/lib/client/useApiAction";
import type { StudentProfile } from "@/lib/types";

export interface ChatMessage {
  id: string;
  role: "student" | "agent";
  text: string;
}

function message(role: ChatMessage["role"], text: string): ChatMessage {
  return { id: crypto.randomUUID(), role, text };
}

/** The last few messages, trimmed, so the agent can follow up on what was said. */
function recentTurns(messages: readonly ChatMessage[]): ChatTurn[] {
  return messages
    .slice(-MAX_CHAT_HISTORY)
    .map(({ role, text }) => ({ role, text: text.slice(0, MAX_CHAT_TURN_CHARS) }));
}

/** Conversation state with the Career Agent; replies may update the student's profile. */
export function useAgentChat(
  profile: StudentProfile,
  onProfileUpdate: (next: StudentProfile) => void
) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const api = useApiAction<AgentChatRequest, AgentChatResponse>("/api/agent");

  const ask = async (text: string) => {
    const prompt = text.trim();
    if (!prompt || api.loading) return;
    const history = recentTurns(messages);
    setMessages((m) => [...m, message("student", prompt)]);
    setInput("");
    const res = await api.run({ prompt, profile, history });
    if (!res) return;
    onProfileUpdate(res.profile);
    setMessages((m) => [...m, message("agent", res.result)]);
  };

  return { messages, input, setInput, ask, loading: api.loading, error: api.error };
}
