import type { z } from "zod";

/** Result of checking model-supplied tool args: the typed data, or the error payload to hand back. */
export type ParsedArgs<T> = { ok: true; data: T } | { ok: false; failure: Record<string, unknown> };

/**
 * Validates the arguments a model passed to a tool. Models do send malformed
 * args, so failures become a readable `{ ok: false, error }` result instead of a throw.
 */
export function parseToolArgs<S extends z.ZodType>(
  schema: S,
  args: Record<string, unknown>,
  toolName: string
): ParsedArgs<z.output<S>> {
  const parsed = schema.safeParse(args);
  if (parsed.success) return { ok: true, data: parsed.data };
  return {
    ok: false,
    failure: { ok: false, error: parsed.error.issues[0]?.message ?? `Invalid ${toolName} args` },
  };
}
