import { connection, NextResponse } from "next/server";
import { readFirebaseConfig } from "@/lib/firebase/config";

/** GET /api/firebase-config — the public Firebase web config, or `{ enabled: false }`. */
export async function GET() {
  // Read at request time so deployments can enable sign-in without rebuilding.
  await connection();
  return NextResponse.json(readFirebaseConfig(process.env), {
    headers: { "Cache-Control": "public, max-age=300" },
  });
}
