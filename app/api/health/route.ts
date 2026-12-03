import { connection, NextResponse } from "next/server";

/** GET /api/health — liveness for uptime checks and Cloud Run; reveals no configuration. */
export async function GET() {
  await connection();
  return NextResponse.json(
    { ok: true, status: "healthy", time: new Date().toISOString() },
    { headers: { "Cache-Control": "no-store" } }
  );
}
