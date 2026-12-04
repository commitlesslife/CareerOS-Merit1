import "server-only";
import {
  ThinkingLevel,
  type Content,
  type FunctionCall,
  type FunctionDeclaration,
  type GenerateContentResponse,
  type Part,
} from "@google/genai";
import { runWithModelFallback } from "@/lib/ai-helpers";
import {
  buildSystemInstruction,
  CALL_TIMEOUT_MS,
  getGeminiClient,
  getModelChain,
  modelHealth,
  preferModel,
} from "./client";

export interface FunctionCallHandler {
  declaration: FunctionDeclaration;
  execute: (
    args: Record<string, unknown>
  ) => Promise<Record<string, unknown>> | Record<string, unknown>;
}

export interface FunctionCallingLoopOptions {
  prompt: string;
  systemInstruction?: string;
  tools: FunctionCallHandler[];
  maxSteps?: number;
  model?: string;
}

/** Everything one model turn needs; `contents` grows as the conversation proceeds. */
interface TurnContext {
  models: string[];
  systemInstruction: string;
  declarations: FunctionDeclaration[];
  contents: Content[];
}

/** Indexes handlers by declared name; handlers without a name cannot be called, so they are dropped. */
function indexTools(tools: FunctionCallHandler[]): {
  toolMap: Map<string, FunctionCallHandler>;
  declarations: FunctionDeclaration[];
} {
  const named = tools.filter((t) => t.declaration.name);
  return {
    toolMap: new Map(named.map((t) => [t.declaration.name ?? "", t])),
    declarations: named.map((t) => t.declaration),
  };
}

/** Asks the model for its next turn (text or tool calls), with model failover. */
function requestTurn(turn: TurnContext): Promise<GenerateContentResponse> {
  const { contents, systemInstruction, declarations } = turn;
  return runWithModelFallback({
    health: modelHealth,
    models: turn.models,
    // A client per attempt, so a retry after a quota error moves on to the next key.
    call: (model) =>
      getGeminiClient().models.generateContent({
        model,
        contents,
        config: {
          abortSignal: AbortSignal.timeout(CALL_TIMEOUT_MS),
          systemInstruction,
          // Low thinking keeps multi-step tool loops responsive enough for live use.
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          tools: declarations.length > 0 ? [{ functionDeclarations: declarations }] : undefined,
        },
      }),
  });
}

/** Runs one tool; unknown tools and thrown errors become error payloads the model can read and recover from. */
async function executeTool(
  handler: FunctionCallHandler | undefined,
  name: string,
  args: FunctionCall["args"]
): Promise<Record<string, unknown>> {
  if (!handler) return { error: `Unknown tool: ${name}` };
  try {
    return await handler.execute((args ?? {}) as Record<string, unknown>);
  } catch (err) {
    return { error: err instanceof Error ? err.message : String(err) };
  }
}

/** Executes the requested calls in order (tools may depend on earlier writes) and wraps the results as response parts. */
async function answerCalls(
  calls: FunctionCall[],
  toolMap: Map<string, FunctionCallHandler>
): Promise<Part[]> {
  const parts: Part[] = [];
  for (const call of calls) {
    const name = call.name ?? "";
    const response = await executeTool(toolMap.get(name), name, call.args);
    parts.push({ functionResponse: { name, response } });
  }
  return parts;
}

export async function runFunctionCallingLoop(
  opts: FunctionCallingLoopOptions
): Promise<{ text: string; stepsUsed: number }> {
  const { toolMap, declarations } = indexTools(opts.tools);
  const turn: TurnContext = {
    models: preferModel(getModelChain(), opts.model),
    systemInstruction: buildSystemInstruction(opts.systemInstruction),
    declarations,
    contents: [{ role: "user", parts: [{ text: opts.prompt }] }],
  };
  const maxSteps = opts.maxSteps ?? 5;
  let stepsUsed = 0;

  for (let step = 0; step < maxSteps; step++) {
    stepsUsed = step + 1;
    const response = await requestTurn(turn);
    const candidateContent = response.candidates?.[0]?.content;
    if (candidateContent) turn.contents.push(candidateContent);

    const calls = response.functionCalls;
    if (!calls || calls.length === 0) return { text: response.text ?? "", stepsUsed };
    turn.contents.push({ role: "user", parts: await answerCalls(calls, toolMap) });
  }

  return { text: "", stepsUsed };
}
