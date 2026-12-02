"use client";

import { SpeakButton } from "@/components/SpeakButton";
import { Badge, Progress } from "@/components/ui";
import { AnswerForm } from "./AnswerForm";
import { FeedbackPanel } from "./FeedbackPanel";
import type { MockInterview } from "./useMockInterview";

/** One question of the mock interview: ask it, take the answer, then show feedback. */
export function QuestionStep({ interview }: { interview: MockInterview }) {
  const { state, phase } = interview;
  const question = state.questions[state.index];
  const reviewed = phase === "reviewing" ? state.answers[state.index] : undefined;

  return (
    <section aria-labelledby="interview-question" className="space-y-4">
      <Progress
        value={state.index}
        max={state.questions.length}
        label={`Question ${state.index + 1} of ${state.questions.length}`}
      />
      <div className="flex flex-wrap items-center gap-2">
        <Badge variant="teal">{question.kind}</Badge>
        <Badge variant="outline">{interview.targetRole}</Badge>
      </div>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <h3 id="interview-question" className="text-lg font-semibold text-ink-100">
          {question.question}
        </h3>
        <SpeakButton text={question.question} lang="en-IN" label="Ask me aloud" />
      </div>
      {reviewed ? (
        <FeedbackPanel
          answer={reviewed}
          isLast={state.index + 1 >= state.questions.length}
          onNext={interview.advance}
        />
      ) : (
        <AnswerForm
          key={state.index}
          onSubmit={interview.submit}
          loading={interview.loading}
          error={interview.error}
        />
      )}
    </section>
  );
}
