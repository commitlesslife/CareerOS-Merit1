import { AppShell } from "@/components/AppShell";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { ResumeStudio } from "@/components/resume/ResumeStudio";

/** Chapter: Resume Studio. */
export default function ResumePage() {
  return (
    <AppShell
      title="Resume Studio"
      description="Present the work you've proven: a print-ready resume, a LinkedIn headline and About section, and a pitch you can say in 30 seconds."
    >
      <ErrorBoundary>
        <ResumeStudio />
      </ErrorBoundary>
    </AppShell>
  );
}
