"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui";
import { InterviewSetup } from "./InterviewSetup";
import { InterviewSummary } from "./InterviewSummary";
import { PastSessions } from "./PastSessions";
import { QuestionStep } from "./QuestionStep";
import { useMockInterview, type MockInterview } from "./useMockInterview";

function SetupStep({ interview }: { interview: MockInterview }) {
  return (
    <div className="space-y-8">
      <InterviewSetup
        targetRole={interview.targetRole}
        onRoleChange={interview.setTargetRole}
        onStart={interview.start}
        loading={interview.loading}
        error={interview.error}
      />
      <PastSessions sessions={interview.pastSessions} />
    </div>
  );
}

/** Renders the right step for the current phase of the mock interview. */
function CurrentStep({ interview }: { interview: MockInterview }) {
  switch (interview.phase) {
    case "setup":
      return <SetupStep interview={interview} />;
    case "summary":
      return (
        <InterviewSummary
          targetRole={interview.targetRole}
          answers={interview.state.answers}
          onRestart={interview.restart}
        />
      );
    default:
      return <QuestionStep interview={interview} />;
  }
}

/** The Interview Coach: a spoken or typed mock interview with scored feedback. */
export function InterviewCoach() {
  const interview = useMockInterview();
  return (
    <Card>
      <CardHeader>
        <CardTitle>Mock interview</CardTitle>
        <CardDescription>
          Five questions pitched at your level. Answer out loud or type, and the Coach scores each
          answer and shows you a stronger version.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <CurrentStep interview={interview} />
      </CardContent>
    </Card>
  );
}
