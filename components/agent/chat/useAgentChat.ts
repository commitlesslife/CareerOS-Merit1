"use client";

import { useState } from "react";
import { useApiAction } from "@/lib/client/useApiAction";
import type { AgentEvent, StudentProfile } from "@/lib/types";

export interface ChatMessage {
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

const EMPTY_REPLY = "Done — check your activity feed for what changed.";

function message(role: ChatMessage["role"], text: string): ChatMessage {
  return { id: crypto.randomUUID(), role, text };
}

/** Conversation state with the Career Agent; replies may update the student's profile. */
export function useAgentChat(
  profile: StudentProfile,
  onProfileUpdate: (next: StudentProfile) => void
) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const api = useApiAction<{ prompt: string; profile: StudentProfile }, AgentChatResponse>(
    "/api/agent"
  );

  const ask = async (text: string) => {
    const prompt = text.trim();
    if (!prompt || api.loading) return;
    setMessages((m) => [...m, message("student", prompt)]);
    setInput("");
    const res = await api.run({ prompt, profile });
    if (!res) return;
    onProfileUpdate(res.profile);
    setMessages((m) => [...m, message("agent", res.result || EMPTY_REPLY)]);
  };

  return { messages, input, setInput, ask, loading: api.loading, error: api.error };
}
