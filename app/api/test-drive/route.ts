import { withApi } from "@/lib/api";
import { TestDriveRequestSchema } from "@/lib/features/test-drive/schemas";
import { runTestDriveStep } from "@/lib/features/test-drive/service";

/** POST /api/test-drive — start, continue or evaluate a Career Test Drive. */
export const POST = withApi(TestDriveRequestSchema, (body) => runTestDriveStep(body));
