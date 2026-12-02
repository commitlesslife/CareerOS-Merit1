import { describe, expect, it, vi } from "vitest";
import {
  AIUnavailableError,
  classifyAIError,
  ModelHealth,
  runWithModelFallback,
  safeParseJson,
  stripJsonFences,
} from "@/lib/ai-helpers";

describe("ai-helpers", () => {
  it("stripJsonFences removes markdown code fences", () => {
    expect(stripJsonFences('```json\n{"a":1}\n```')).toBe('{"a":1}');
    expect(stripJsonFences('```\n{"a":1}\n```')).toBe('{"a":1}');
    expect(stripJsonFences('{"a":1}')).toBe('{"a":1}');
  });

  it("safeParseJson throws on malformed JSON", () => {
    expect(safeParseJson('```json\n{"ok":true}\n```')).toEqual({ ok: true });
    expect(() => safeParseJson("{not valid")).toThrow();
  });

  it("classifyAIError categorizes 429/503, 404, and fatal errors", () => {
    expect(classifyAIError({ status: 429, message: "RESOURCE_EXHAUSTED" })).toBe("retryable");
    expect(classifyAIError(new Error("503 UNAVAILABLE"))).toBe("retryable");
    expect(classifyAIError({ status: 404, message: "NOT_FOUND" })).toBe("skip-model");
    expect(classifyAIError(new Error("Invalid API key"))).toBe("fatal");
  });

  it("runWithModelFallback retries once on 429 then succeeds", async () => {
    const sleep = vi.fn().mockResolvedValue(undefined);
    let attempts = 0;
    const res = await runWithModelFallback({
      models: ["m1", "m2"],
      sleep,
      call: async (model) => {
        attempts += 1;
        if (attempts === 1) throw { status: 429, message: "RESOURCE_EXHAUSTED" };
        return `ok-${model}`;
      },
    });
    expect(res).toBe("ok-m1");
    expect(sleep).toHaveBeenCalledTimes(1);
    expect(attempts).toBe(2);
  });

  it("runWithModelFallback skips immediately to next model on 404", async () => {
    const sleep = vi.fn().mockResolvedValue(undefined);
    const calledModels: string[] = [];
    const res = await runWithModelFallback({
      models: ["m1", "m2"],
      sleep,
      call: async (model) => {
        calledModels.push(model);
        if (model === "m1") throw { status: 404, message: "NOT_FOUND" };
        return "ok-m2";
      },
    });
    expect(res).toBe("ok-m2");
    expect(calledModels).toEqual(["m1", "m2"]);
    expect(sleep).not.toHaveBeenCalled();
  });

  it("runWithModelFallback throws AIUnavailableError when all models fail", async () => {
    const sleep = vi.fn().mockResolvedValue(undefined);
    await expect(
      runWithModelFallback({
        models: ["m1", "m2"],
        sleep,
        call: async () => {
          throw { status: 503, message: "UNAVAILABLE" };
        },
      })
    ).rejects.toBeInstanceOf(AIUnavailableError);
  });
});

describe("ModelHealth circuit breaker", () => {
  it("moves cooling models to the end and restores them after the cooldown", () => {
    let now = 0;
    const health = new ModelHealth(60_000, () => now);
    health.markUnhealthy("m1");
    expect(health.order(["m1", "m2", "m3"])).toEqual(["m2", "m3", "m1"]);
    now = 60_001;
    expect(health.isCoolingDown("m1")).toBe(false);
    expect(health.order(["m1", "m2"])).toEqual(["m1", "m2"]);
  });

  it("fails over immediately on 503 without sleeping when another model remains", async () => {
    const health = new ModelHealth(60_000, () => 0);
    const sleep = vi.fn().mockResolvedValue(undefined);
    const calledModels: string[] = [];
    const res = await runWithModelFallback({
      models: ["m1", "m2"],
      sleep,
      health,
      call: async (model) => {
        calledModels.push(model);
        if (model === "m1") throw { status: 503, message: "UNAVAILABLE" };
        return "ok-m2";
      },
    });
    expect(res).toBe("ok-m2");
    expect(calledModels).toEqual(["m1", "m2"]);
    expect(sleep).not.toHaveBeenCalled();
    expect(health.isCoolingDown("m1")).toBe(true);
  });

  it("skips a cooling model on the next request", async () => {
    const health = new ModelHealth(60_000, () => 0);
    health.markUnhealthy("m1");
    const calledModels: string[] = [];
    await runWithModelFallback({
      models: ["m1", "m2"],
      health,
      call: async (model) => {
        calledModels.push(model);
        return model;
      },
    });
    expect(calledModels).toEqual(["m2"]);
  });

  it("still retries the last remaining model once after a delay", async () => {
    const health = new ModelHealth(60_000, () => 0);
    const sleep = vi.fn().mockResolvedValue(undefined);
    let attempts = 0;
    const res = await runWithModelFallback({
      models: ["only"],
      sleep,
      health,
      call: async () => {
        attempts += 1;
        if (attempts === 1) throw { status: 429, message: "RESOURCE_EXHAUSTED" };
        return "ok";
      },
    });
    expect(res).toBe("ok");
    expect(sleep).toHaveBeenCalledTimes(1);
    expect(health.isCoolingDown("only")).toBe(false);
  });
});

describe("runWithModelFallback edge cases", () => {
  it("classifies timeouts as retryable and missing-model messages as skip-model", () => {
    expect(classifyAIError(new Error("Request timed out"))).toBe("retryable");
    expect(classifyAIError("model gemini-x was not found")).toBe("skip-model");
    expect(classifyAIError({ status: "503" })).toBe("retryable");
  });

  it("stops the chain on a fatal error without trying other models", async () => {
    const calledModels: string[] = [];
    const fatal = new Error("Invalid API key");
    await expect(
      runWithModelFallback({
        models: ["m1", "m2"],
        call: async (model) => {
          calledModels.push(model);
          throw fatal;
        },
      })
    ).rejects.toBe(fatal);
    expect(calledModels).toEqual(["m1"]);
  });

  it("rethrows a fatal error raised by the delayed retry", async () => {
    const sleep = vi.fn().mockResolvedValue(undefined);
    const fatal = new Error("Invalid API key");
    let attempts = 0;
    await expect(
      runWithModelFallback({
        models: ["m1", "m2"],
        sleep,
        call: async () => {
          attempts += 1;
          if (attempts === 1) throw { status: 429 };
          throw fatal;
        },
      })
    ).rejects.toBe(fatal);
    expect(attempts).toBe(2);
  });

  it("does not wait on a last model that is already cooling down", async () => {
    const health = new ModelHealth(60_000, () => 0);
    health.markUnhealthy("only");
    const sleep = vi.fn().mockResolvedValue(undefined);
    await expect(
      runWithModelFallback({
        models: ["only"],
        sleep,
        health,
        call: async () => {
          throw new Error("503 UNAVAILABLE");
        },
      })
    ).rejects.toThrow("503 UNAVAILABLE");
    expect(sleep).not.toHaveBeenCalled();
  });
});
