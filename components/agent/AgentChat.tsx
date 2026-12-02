"use client";

import { Alert } from "@/components/ui";
import type { SpeechLang } from "@/lib/language";
import type { StudentProfile } from "@/lib/types";
import { ChatComposer, ChatLog } from "./chat/ChatParts";
import { useAgentChat } from "./chat/useAgentChat";

export interface AgentChatProps {
  profile: StudentProfile;
  speechLang: SpeechLang;
  onProfileUpdate: (next: StudentProfile) => void;
}

/** Free-form chat with the Career Agent, which can call tools on the student's profile. */
export function AgentChat({ profile, speechLang, onProfileUpdate }: AgentChatProps) {
  const chat = useAgentChat(profile, onProfileUpdate);

  return (
    <div className="space-y-4">
      <ChatLog messages={chat.messages} loading={chat.loading} onAsk={chat.ask} />
      {chat.error ? <Alert>{chat.error}</Alert> : null}
      <ChatComposer
        value={chat.input}
        onChange={chat.setInput}
        onSubmit={() => void chat.ask(chat.input)}
        loading={chat.loading}
        speechLang={speechLang}
      />
    </div>
  );
}
