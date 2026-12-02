"use client";

import { useMemo, useState } from "react";
import { LoaderCircle } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { RoleGrid } from "@/components/test-drive/RoleGrid";
import { SimulationPlayer, type SimulationStep } from "@/components/test-drive/SimulationPlayer";
import { TestDriveResultView } from "@/components/test-drive/TestDriveResultView";
import { Alert, Badge } from "@/components/ui";
import { makeEvent } from "@/lib/client/activity";
import { newId } from "@/lib/client/http";
import { useApiAction } from "@/lib/client/useApiAction";
import { toProfileBrief } from "@/lib/features/profile-brief";
import {
  getTestDriveRole,
  recommendRoles,
  TEST_DRIVE_ROLES,
} from "@/lib/features/test-drive/roles";
import {
  TEST_DRIVE_ROUNDS,
  type TestDriveEvaluation,
  type TestDriveRequest,
  type TestDriveResponse,
  type TestDriveTurn,
} from "@/lib/features/test-drive/schemas";
import { SPEECH_LANG } from "@/lib/language";
import { useProfile } from "@/lib/store";
import type { TestDriveResult } from "@/lib/types";

interface ScenarioMeta {
  title: string;
  setting: string;
  briefing: string;
}

type Phase =
  | { name: "pick" }
  | {
      name: "playing";
      roleId: string;
      scenario: ScenarioMeta;
      step: SimulationStep;
      turns: TestDriveTurn[];
    }
  | { name: "result"; roleId: string; scenario: ScenarioMeta; evaluation: TestDriveEvaluation };

export default function TestDrivePage() {
  const { profile, updateProfile } = useProfile();
  const [phase, setPhase] = useState<Phase>({ name: "pick" });
  const [pendingRoleId, setPendingRoleId] = useState<string | null>(null);
  const api = useApiAction<TestDriveRequest, TestDriveResponse>("/api/test-drive");

  const brief = useMemo(() => toProfileBrief(profile), [profile]);
  const recommendations = useMemo(() => recommendRoles(brief), [brief]);
  const completedRoleIds = useMemo(
    () =>
      new Set(
        profile.testDriveResults.map((r) => r.roleId).filter((id): id is string => Boolean(id))
      ),
    [profile.testDriveResults]
  );

  const startDrive = async (roleId: string) => {
    setPendingRoleId(roleId);
    const res = await api.run({ action: "start", roleId, student: brief });
    setPendingRoleId(null);
    if (res?.kind !== "opening") return;
    const { title, setting, briefing, situation, question, options } = res.step;
    setPhase({
      name: "playing",
      roleId,
      scenario: { title, setting, briefing },
      step: { situation, question, options },
      turns: [],
    });
  };

  const saveResult = (roleId: string, scenario: ScenarioMeta, evaluation: TestDriveEvaluation) => {
    const role = getTestDriveRole(roleId);
    if (!role) return;
    const result: TestDriveResult = {
      id: newId("td"),
      roleId,
      role: role.title,
      scenarioTitle: scenario.title,
      completedAt: new Date().toISOString(),
      instinctScore: evaluation.instinctScore,
      summary: evaluation.summary,
      strengthsObserved: evaluation.strengthsObserved,
      traits: evaluation.traits,
      fitVerdict: evaluation.fitVerdict,
      growthAreas: evaluation.growthAreas,
      realityCheck: evaluation.realityCheck,
      nextStep: evaluation.nextStep,
    };
    const event = makeEvent(
      "Explorer",
      `Completed ${role.title} test drive`,
      `Instinct score ${evaluation.instinctScore}/100 (${evaluation.fitVerdict}). ${evaluation.nextStep}`
    );
    updateProfile({
      testDriveResults: [
        result,
        ...profile.testDriveResults.filter((r) => r.roleId !== roleId),
      ].slice(0, 20),
      activityLog: [event, ...profile.activityLog],
    });
  };

  const answer = async (text: string) => {
    if (phase.name !== "playing") return;
    const turns = [
      ...phase.turns,
      { situation: phase.step.situation, question: phase.step.question, answer: text },
    ];
    const res = await api.run({
      action: "respond",
      roleId: phase.roleId,
      student: brief,
      scenario: { title: phase.scenario.title, setting: phase.scenario.setting },
      turns,
    });
    if (!res) return;
    if (res.kind === "next") {
      setPhase({ ...phase, step: res.step, turns });
    } else if (res.kind === "result") {
      saveResult(phase.roleId, phase.scenario, res.evaluation);
      setPhase({
        name: "result",
        roleId: phase.roleId,
        scenario: phase.scenario,
        evaluation: res.evaluation,
      });
    }
  };

  const backToPicker = () => {
    api.reset();
    setPhase({ name: "pick" });
  };

  const activeRole = phase.name === "pick" ? undefined : getTestDriveRole(phase.roleId);

  return (
    <AppShell
      title="Career Test Drive"
      description="Try a career for 3 minutes. We learn your instincts by what you do, not by a quiz."
    >
      <ErrorBoundary title="Test Drive hit a problem">
        {phase.name === "pick" ? (
          <div className="space-y-6">
            <section aria-labelledby="td-intro" className="space-y-2">
              <h2 id="td-intro" className="text-xl font-semibold text-ink-100">
                Pick a career to step into
              </h2>
              <p className="max-w-2xl text-sm leading-relaxed text-ink-300">
                Each drive is {TEST_DRIVE_ROUNDS} real decisions from a day on the job. There are no
                right answers — the Explorer agent watches <em>how</em> you think: curiosity,
                reasoning, empathy, composure and creativity.
              </p>
              {profile.testDriveResults.length > 0 ? (
                <div className="flex flex-wrap gap-2 pt-1" aria-label="Your completed test drives">
                  {profile.testDriveResults.map((r) => (
                    <Badge key={r.id} variant="emerald">
                      {r.role}: {r.instinctScore}/100
                    </Badge>
                  ))}
                </div>
              ) : null}
            </section>
            {pendingRoleId ? (
              <p role="status" className="flex items-center gap-2 text-sm text-brand-200">
                <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" />
                Building your {getTestDriveRole(pendingRoleId)?.title} scenario…
              </p>
            ) : null}
            {api.error ? <Alert>{api.error}</Alert> : null}
            <RoleGrid
              roles={TEST_DRIVE_ROLES}
              recommendations={recommendations}
              completedRoleIds={completedRoleIds}
              disabled={api.loading}
              onStart={startDrive}
            />
          </div>
        ) : null}

        {phase.name === "playing" && activeRole ? (
          <SimulationPlayer
            roleTitle={activeRole.title}
            scenario={phase.scenario}
            step={phase.step}
            round={phase.turns.length + 1}
            totalRounds={TEST_DRIVE_ROUNDS}
            loading={api.loading}
            error={api.error}
            speechLang={SPEECH_LANG[profile.language]}
            onAnswer={answer}
            onQuit={backToPicker}
          />
        ) : null}

        {phase.name === "result" && activeRole ? (
          <TestDriveResultView
            roleTitle={activeRole.title}
            scenarioTitle={phase.scenario.title}
            evaluation={phase.evaluation}
            onTryAnother={backToPicker}
          />
        ) : null}
      </ErrorBoundary>
    </AppShell>
  );
}
