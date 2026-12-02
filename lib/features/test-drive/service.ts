import "server-only";
import { generateJSON } from "@/lib/gemini";
import {
  buildEvaluationPrompt,
  buildNextPrompt,
  buildOpeningPrompt,
  TEST_DRIVE_SYSTEM,
} from "./prompts";
import { getTestDriveRole } from "./roles";
import {
  ScenarioNextSchema,
  ScenarioOpeningSchema,
  TEST_DRIVE_ROUNDS,
  TestDriveEvaluationSchema,
  type TestDriveRequest,
  type TestDriveResponse,
} from "./schemas";

/**
 * Advances a Career Test Drive: opens a scenario, continues it, or evaluates
 * the student once all rounds are answered.
 */
export async function runTestDriveStep(req: TestDriveRequest): Promise<TestDriveResponse> {
  const role = getTestDriveRole(req.roleId);
  if (!role) {
    throw new Error(`Unknown test drive role: ${req.roleId}`);
  }

  if (req.action === "start") {
    const step = await generateJSON(buildOpeningPrompt(role, req.student), ScenarioOpeningSchema, {
      systemInstruction: TEST_DRIVE_SYSTEM,
    });
    return { ok: true, kind: "opening", step };
  }

  if (req.turns.length < TEST_DRIVE_ROUNDS) {
    const step = await generateJSON(
      buildNextPrompt(role, req.student, req.scenario, req.turns),
      ScenarioNextSchema,
      { systemInstruction: TEST_DRIVE_SYSTEM }
    );
    return { ok: true, kind: "next", step };
  }

  const evaluation = await generateJSON(
    buildEvaluationPrompt(role, req.student, req.scenario, req.turns),
    TestDriveEvaluationSchema,
    { systemInstruction: TEST_DRIVE_SYSTEM }
  );
  return { ok: true, kind: "result", evaluation };
}
