import { z, type ZodType } from "zod";
import { AgentChatRequestSchema } from "@/lib/agents/chat-schemas";
import { AgentCycleRequestSchema } from "@/lib/features/agent/cycle-schemas";
import { TelegramRequestSchema } from "@/lib/features/agent/telegram-schemas";
import { TelegramUpdateSchema } from "@/lib/features/assistant/schemas";
import { TodayPlanRequestSchema } from "@/lib/features/base-camp/schemas";
import { FuturesRequestSchema } from "@/lib/features/futures/schemas";
import { GapRequestSchema } from "@/lib/features/gap/schemas";
import { IdentityRequestSchema } from "@/lib/features/identity/schemas";
import { InterviewRequestSchema } from "@/lib/features/interview/schemas";
import { ParentBriefRequestSchema } from "@/lib/features/parents/schemas";
import { ProofRequestSchema } from "@/lib/features/proof/schemas";
import { ResumeImportRequestSchema } from "@/lib/features/resume-import/schemas";
import { RoadmapRequestSchema } from "@/lib/features/roadmap/schemas";
import { TestDriveRequestSchema } from "@/lib/features/test-drive/schemas";
import { TtsRequestSchema } from "@/lib/features/tts/schemas";

/**
 * The API contract, generated from the same zod schemas the routes validate with, so the
 * document cannot drift from the code. tests/openapi.test.ts compares it with the committed
 * docs/api/openapi.json; `npm run openapi` regenerates that file.
 */
interface PostRoute {
  path: string;
  summary: string;
  /** The agent that owns the route, used as the OpenAPI tag. */
  agent: string;
  schema: ZodType;
  /** Set for the Telegram webhook, which also refuses calls without Telegram's secret header. */
  secretHeader?: string;
}

const route = (path: string, agent: string, summary: string, schema: ZodType): PostRoute => ({
  path,
  agent,
  summary,
  schema,
});

export const POST_ROUTES: readonly PostRoute[] = [
  route(
    "/api/test-drive",
    "Explorer",
    "Start, continue or evaluate a Career Test Drive",
    TestDriveRequestSchema
  ),
  route(
    "/api/futures",
    "Planner",
    "Compare two or three career paths as parallel futures",
    FuturesRequestSchema
  ),
  route(
    "/api/parent-brief",
    "Advocate",
    "Write a parent brief in English, Hindi or Telugu",
    ParentBriefRequestSchema
  ),
  route(
    "/api/roadmap",
    "Planner",
    "Generate a dated roadmap or propose a reroute",
    RoadmapRequestSchema
  ),
  route(
    "/api/today-plan",
    "Planner",
    "Turn the time a student has today into a short plan",
    TodayPlanRequestSchema
  ),
  route(
    "/api/proof",
    "Verifier",
    "List repositories, audit one, or grade a viva answer",
    ProofRequestSchema
  ),
  route(
    "/api/gap",
    "Planner",
    "Hireability report and four-week sprint for a job description",
    GapRequestSchema
  ),
  route(
    "/api/identity",
    "Advocate",
    "Resume, LinkedIn copy and pitch for a target role",
    IdentityRequestSchema
  ),
  route(
    "/api/interview",
    "Coach",
    "Write a mock-interview question set or evaluate an answer",
    InterviewRequestSchema
  ),
  route(
    "/api/resume-import",
    "Explorer",
    "Read a pasted or uploaded resume into onboarding answers",
    ResumeImportRequestSchema
  ),
  route(
    "/api/agent",
    "Orchestrator",
    "Career Agent chat with tools and the recent conversation",
    AgentChatRequestSchema
  ),
  route(
    "/api/agent/cycle",
    "Orchestrator",
    "Run the weekly multi-agent cycle (returns proposals only)",
    AgentCycleRequestSchema
  ),
  route(
    "/api/telegram",
    "Advocate",
    "Telegram config, chat linking, test alert or deadline reminder",
    TelegramRequestSchema
  ),
  {
    ...route(
      "/api/telegram/webhook",
      "Orchestrator",
      "Telegram delivers messages to the CareerOS Assistant bot (catalog commands and questions)",
      TelegramUpdateSchema
    ),
    secretHeader: "X-Telegram-Bot-Api-Secret-Token",
  },
  route(
    "/api/tts",
    "Advocate",
    "Gemini text-to-speech for one sentence (audio/wav)",
    TtsRequestSchema
  ),
];

const ERROR_REF = { $ref: "#/components/schemas/ErrorResponse" };

function errorResponse(description: string) {
  return { description, content: { "application/json": { schema: ERROR_REF } } };
}

/** The failures every POST route can return, all through withApi in lib/api.ts. */
const POST_ERRORS = {
  "400": errorResponse("Invalid JSON, or the body failed validation"),
  "413": errorResponse("Body larger than the route allows"),
  "429": errorResponse("Rate limited; see the Retry-After header"),
  "500": errorResponse("Unexpected error; details are logged, never returned"),
  "503": errorResponse("The AI service is temporarily unavailable"),
};

function requestSchema(schema: ZodType) {
  return z.toJSONSchema(schema, { io: "input", unrepresentable: "any" });
}

/** The secret header a route requires, and the 401 it returns without it. */
function secretHeaderParts(header: string | undefined) {
  if (!header) return { parameters: undefined, unauthorized: {} };
  return {
    parameters: [{ name: header, in: "header", required: true, schema: { type: "string" } }],
    unauthorized: { "401": errorResponse("Missing or wrong secret header") },
  };
}

function postOperation(r: PostRoute) {
  const secret = secretHeaderParts(r.secretHeader);
  return {
    post: {
      summary: r.summary,
      tags: [r.agent],
      ...(secret.parameters ? { parameters: secret.parameters } : {}),
      requestBody: {
        required: true,
        content: { "application/json": { schema: requestSchema(r.schema) } },
      },
      responses: {
        "200": { description: "Success: a JSON body with ok: true" },
        ...secret.unauthorized,
        ...POST_ERRORS,
      },
    },
  };
}

function getOperation(summary: string, description: string) {
  return { get: { summary, tags: ["Platform"], responses: { "200": { description } } } };
}

/** The OpenAPI 3.1 document for every CareerOS API route. */
export function buildOpenApiDocument() {
  const paths: Record<string, unknown> = {
    "/api/health": getOperation("Liveness check", "{ ok: true, status: healthy, time }"),
    "/api/firebase-config": getOperation(
      "Public Firebase web config",
      "{ enabled: false }, or { enabled: true, config } when accounts are switched on"
    ),
  };
  for (const r of POST_ROUTES) paths[r.path] = postOperation(r);
  return {
    openapi: "3.1.0",
    info: {
      title: "CareerOS API",
      version: "1.0.0",
      description:
        "Stateless JSON API behind CareerOS. Every POST route is rate limited, size capped and validated with zod, and every error has the same shape.",
    },
    servers: [
      {
        url: "https://careeros-merit-314990470691.asia-southeast1.run.app",
        description: "Cloud Run",
      },
      { url: "https://careeros-merit.vercel.app", description: "Vercel mirror" },
    ],
    paths,
    components: {
      schemas: {
        ErrorResponse: {
          type: "object",
          required: ["ok", "error"],
          properties: { ok: { const: false }, error: { type: "string" } },
        },
      },
    },
  };
}
