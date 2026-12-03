"use client";

import { useMemo, useState } from "react";
import type { SimulationStep } from "@/components/test-drive/SimulationPlayer";
import { makeEvent } from "@/lib/client/activity";
import { newId } from "@/lib/client/http";
import { useApiAction } from "@/lib/client/useApiAction";
import { toProfileBrief } from "@/lib/features/profile-brief";
import { getTestDriveRole, recommendRoles } from "@/lib/features/test-drive/roles";
import type {
  TestDriveEvaluation,
  TestDriveRequest,
  TestDriveResponse,
  TestDriveTurn,
} from "@/lib/features/test-drive/schemas";
import { useProfile } from "@/lib/store";
import type { TestDriveResult } from "@/lib/types";

/** Scenario details shown throughout one test drive. */
export interface ScenarioMeta {
  title: string;
  setting: string;
  briefing: string;
}

/** Where the student is in a test drive: picking a role, playing it, or reading the result. */
export type TestDrivePhase =
  | { name: "pick" }
  | {
      name: "playing";
      roleId: string;
      scenario: ScenarioMeta;
      step: SimulationStep;
      turns: TestDriveTurn[];
    }
  | { name: "result"; roleId: string; scenario: ScenarioMeta; evaluation: TestDriveEvaluation };

type PlayingPhase = Extract<TestDrivePhase, { name: "playing" }>;

function toResult(
  roleId: string,
  roleTitle: string,
  scenario: ScenarioMeta,
  evaluation: TestDriveEvaluation
): TestDriveResult {
  return {
    id: newId("td"),
    roleId,
    role: roleTitle,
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
}

function withAnswer(phase: PlayingPhase, answer: string): TestDriveTurn[] {
  const { situation, question } = phase.step;
  return [...phase.turns, { situation, question, answer }];
}

/** Keeps one result per role, newest first, at most 20. */
function withLatestResult(results: TestDriveResult[], result: TestDriveResult): TestDriveResult[] {
  return [result, ...results.filter((r) => r.roleId !== result.roleId)].slice(0, 20);
}

function completedEvent(roleTitle: string, evaluation: TestDriveEvaluation) {
  return makeEvent(
    "Explorer",
    `Completed ${roleTitle} test drive`,
    `Instinct score ${evaluation.instinctScore}/100 (${evaluation.fitVerdict}). ${evaluation.nextStep}`
  );
}

/** State and actions for the Career Test Drive: start a role, answer rounds, save the result. */
export function useTestDrive() {
  const { profile, recordActivity } = useProfile();
  const [phase, setPhase] = useState<TestDrivePhase>({ name: "pick" });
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
    const scenario = { title, setting, briefing };
    setPhase({
      name: "playing",
      roleId,
      scenario,
      step: { situation, question, options },
      turns: [],
    });
  };

  const saveResult = (roleId: string, scenario: ScenarioMeta, evaluation: TestDriveEvaluation) => {
    const role = getTestDriveRole(roleId);
    if (!role) return;
    const result = toResult(roleId, role.title, scenario, evaluation);
    recordActivity(completedEvent(role.title, evaluation), (current) => ({
      testDriveResults: withLatestResult(current.testDriveResults, result),
    }));
  };

  const answer = async (text: string) => {
    if (phase.name !== "playing") return;
    const turns = withAnswer(phase, text);
    const { roleId, scenario } = phase;
    const res = await api.run({
      action: "respond",
      roleId,
      student: brief,
      scenario: { title: scenario.title, setting: scenario.setting },
      turns,
    });
    if (res?.kind === "next") {
      setPhase({ ...phase, step: res.step, turns });
    } else if (res?.kind === "result") {
      saveResult(roleId, scenario, res.evaluation);
      setPhase({ name: "result", roleId, scenario, evaluation: res.evaluation });
    }
  };

  const backToPicker = () => {
    api.reset();
    setPhase({ name: "pick" });
  };

  return {
    profile,
    phase,
    activeRole: phase.name === "pick" ? undefined : getTestDriveRole(phase.roleId),
    pendingRoleId,
    recommendations,
    completedRoleIds,
    loading: api.loading,
    error: api.error,
    startDrive,
    answer,
    backToPicker,
  };
}
