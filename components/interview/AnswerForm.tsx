"use client";

import { useId, useState } from "react";
import { LoaderCircle, Send } from "lucide-react";
import { VoiceInput } from "@/components/VoiceInput";
import { Alert, Button } from "@/components/ui";

const MAX_ANSWER = 4000;

export interface AnswerFormProps {
  onSubmit: (answer: string) => void;
  loading: boolean;
  error: string | null;
}

/** Type or speak an answer, then send it to the Coach for scoring. */
export function AnswerForm({ onSubmit, loading, error }: AnswerFormProps) {
  const [answer, setAnswer] = useState("");
  const answerId = useId();
  const appendSpoken = (text: string) =>
    setAnswer((prev) => `${prev} ${text}`.trim().slice(0, MAX_ANSWER));

  return (
    <form
      className="space-y-3"
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit(answer.trim());
      }}
    >
      <label htmlFor={answerId} className="text-sm font-medium text-ink-200">
        Your answer, as you would say it to the interviewer
      </label>
      <textarea
        id={answerId}
        rows={5}
        maxLength={MAX_ANSWER}
        value={answer}
        disabled={loading}
        onChange={(e) => setAnswer(e.target.value)}
        className="w-full rounded-xl border border-ink-700 bg-paper p-3 text-sm text-ink-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400"
      />
      <div className="flex flex-wrap gap-2">
        <Button type="submit" disabled={loading || answer.trim().length < 10}>
          {loading ? (
            <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" />
          ) : (
            <Send className="h-4 w-4" aria-hidden="true" />
          )}
          {loading ? "Coach is listening…" : "Submit answer"}
        </Button>
        <VoiceInput lang="en-IN" disabled={loading} onTranscript={appendSpoken} />
      </div>
      {error ? <Alert>{error}</Alert> : null}
    </form>
  );
}
