import { AppShell } from "@/components/AppShell";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { InterviewCoach } from "@/components/interview/InterviewCoach";

/** Chapter: Interview Coach. */
export default function InterviewPage() {
  return (
    <AppShell
      title="Interview Coach"
      description="Rehearse the real conversation before it counts. The Coach asks, listens and tells you exactly how to sharpen each answer."
    >
      <ErrorBoundary>
        <InterviewCoach />
      </ErrorBoundary>
    </AppShell>
  );
}
