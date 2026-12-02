"use client";

import { useId, useState } from "react";
import { Send } from "lucide-react";
import { VoiceInput } from "@/components/VoiceInput";
import { Button } from "@/components/ui";
import { appendTranscript } from "@/components/speech/appendTranscript";
import type { SpeechLang } from "@/lib/language";

const MAX_ANSWER = 600;

export interface OwnAnswerBoxProps {
  loading: boolean;
  speechLang: SpeechLang;
  onAnswer: (answer: string) => void;
  onQuit: () => void;
}

/** Free-text (or spoken) answer, plus the quit button. */
export function OwnAnswerBox({ loading, speechLang, onAnswer, onQuit }: OwnAnswerBoxProps) {
  const [ownAnswer, setOwnAnswer] = useState("");
  const textareaId = useId();

  const submitOwn = () => {
    const trimmed = ownAnswer.trim();
    if (!trimmed) return;
    onAnswer(trimmed);
    setOwnAnswer("");
  };

  return (
    <div className="rounded-xl border border-ink-800 p-4">
      <label htmlFor={textareaId} className="text-sm font-medium text-ink-200">
        Or answer in your own words — explaining <em>why</em> tells us more about you
      </label>
      <textarea
        id={textareaId}
        value={ownAnswer}
        onChange={(e) => setOwnAnswer(e.target.value)}
        maxLength={MAX_ANSWER}
        rows={3}
        disabled={loading}
        className="mt-2 w-full rounded-xl border border-ink-700 bg-paper p-3 text-sm text-ink-100 placeholder:text-ink-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400"
        placeholder="I would first..."
      />
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <Button onClick={submitOwn} disabled={loading || !ownAnswer.trim()}>
          <Send className="h-4 w-4" aria-hidden="true" />
          Submit my answer
        </Button>
        <VoiceInput
          lang={speechLang}
          disabled={loading}
          onTranscript={(text) => setOwnAnswer((prev) => appendTranscript(prev, text, MAX_ANSWER))}
        />
        <Button variant="ghost" onClick={onQuit} disabled={loading} className="ml-auto">
          Quit drive
        </Button>
      </div>
    </div>
  );
}
