const SECRET_ENV_KEYS = [
  "GEMINI_API_KEY",
  "TELEGRAM_BOT_TOKEN",
  "TELEGRAM_ASSISTANT_BOT_TOKEN",
  "TELEGRAM_WEBHOOK_SECRET",
  "GITHUB_TOKEN",
] as const;

export function sanitizeForLog(input: unknown): string {
  let text: string;
  if (input instanceof Error) {
    text = `${input.name}: ${input.message}`;
  } else if (typeof input === "string") {
    text = input;
  } else {
    try {
      text = JSON.stringify(input);
    } catch {
      text = String(input);
    }
  }

  for (const key of SECRET_ENV_KEYS) {
    // A value may list several secrets, comma-separated (e.g. more than one Gemini key).
    for (const val of (process.env[key] ?? "").split(",")) {
      if (val.trim().length >= 6) text = text.split(val.trim()).join(`[REDACTED:${key}]`);
    }
  }

  text = text.replace(/AIza[0-9A-Za-z_-]{20,}/g, "[REDACTED:GOOGLE_KEY]");
  text = text.replace(/\d{6,}:[A-Za-z0-9_-]{30,}/g, "[REDACTED:TELEGRAM_TOKEN]");

  return text;
}

export function logError(label: string, err: unknown): void {
  console.error(`[${label}]`, sanitizeForLog(err));
}
