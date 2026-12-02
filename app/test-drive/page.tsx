"use client";

import { AppShell } from "@/components/AppShell";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { SimulationPlayer } from "@/components/test-drive/SimulationPlayer";
import { TestDrivePicker } from "@/components/test-drive/TestDrivePicker";
import { TestDriveResultView } from "@/components/test-drive/TestDriveResultView";
import { useTestDrive } from "@/components/test-drive/useTestDrive";
import { TEST_DRIVE_ROUNDS } from "@/lib/features/test-drive/schemas";
import { SPEECH_LANG } from "@/lib/language";

type TestDrive = ReturnType<typeof useTestDrive>;

function TestDriveStage({ drive }: { drive: TestDrive }) {
  const { phase, activeRole } = drive;
  switch (phase.name) {
    case "pick":
      return (
        <TestDrivePicker
          results={drive.profile.testDriveResults}
          recommendations={drive.recommendations}
          completedRoleIds={drive.completedRoleIds}
          pendingRoleId={drive.pendingRoleId}
          loading={drive.loading}
          error={drive.error}
          onStart={(roleId) => void drive.startDrive(roleId)}
        />
      );
    case "playing":
      if (!activeRole) return null;
      return (
        <SimulationPlayer
          roleTitle={activeRole.title}
          scenario={phase.scenario}
          step={phase.step}
          round={phase.turns.length + 1}
          totalRounds={TEST_DRIVE_ROUNDS}
          loading={drive.loading}
          error={drive.error}
          speechLang={SPEECH_LANG[drive.profile.language]}
          onAnswer={drive.answer}
          onQuit={drive.backToPicker}
        />
      );
    case "result":
      if (!activeRole) return null;
      return (
        <TestDriveResultView
          roleTitle={activeRole.title}
          scenarioTitle={phase.scenario.title}
          evaluation={phase.evaluation}
          onTryAnother={drive.backToPicker}
        />
      );
  }
}

export default function TestDrivePage() {
  const drive = useTestDrive();
  return (
    <AppShell
      title="Career Test Drive"
      description="Try a career for 3 minutes. We learn your instincts by what you do, not by a quiz."
    >
      <ErrorBoundary title="Test Drive hit a problem">
        <TestDriveStage drive={drive} />
      </ErrorBoundary>
    </AppShell>
  );
}
