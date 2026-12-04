import { NextResponse } from "next/server";
import { withApi } from "@/lib/api";
import { handleAssistantUpdate } from "@/lib/features/assistant/bot";
import { TelegramUpdateSchema, type TelegramUpdate } from "@/lib/features/assistant/schemas";
import { assistantWebhookRateLimiter } from "@/lib/rateLimit";
import { isTrustedWebhook, TELEGRAM_SECRET_HEADER } from "@/lib/telegram";

const WEBHOOK_MAX_BODY_BYTES = 64 * 1024;

const handleUpdate = withApi(
  TelegramUpdateSchema,
  async (update: TelegramUpdate) => {
    await handleAssistantUpdate(update);
    return { ok: true as const };
  },
  { rateLimiter: assistantWebhookRateLimiter, maxBodyBytes: WEBHOOK_MAX_BODY_BYTES }
);

/**
 * POST /api/telegram/webhook: messages to the CareerOS Assistant bot, delivered by Telegram.
 * Calls without the secret set in setWebhook are refused before the body is read.
 */
export async function POST(req: Request): Promise<Response> {
  if (!isTrustedWebhook(req.headers.get(TELEGRAM_SECRET_HEADER))) {
    return NextResponse.json({ ok: false, error: "Unauthorized." }, { status: 401 });
  }
  return handleUpdate(req);
}
