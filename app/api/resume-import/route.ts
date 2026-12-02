import { withApi } from "@/lib/api";
import { ResumeImportRequestSchema } from "@/lib/features/resume-import/schemas";
import { importResume } from "@/lib/features/resume-import/service";

/** POST /api/resume-import — read a pasted or uploaded resume into onboarding answers. */
export const POST = withApi(ResumeImportRequestSchema, (body) => importResume(body), {
  maxBodyBytes: 3 * 1024 * 1024,
});
