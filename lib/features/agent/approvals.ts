import { z } from "zod";
import { applyReroute } from "@/lib/features/roadmap/milestones";
import { MilestoneSchema } from "@/lib/schemas";
import type { PendingApproval, StudentProfile } from "@/lib/types";

const ReroutePayloadSchema = z.object({ milestones: z.array(MilestoneSchema).min(1).max(50) });
const OpportunityPayloadSchema = z.object({ opportunityId: z.string().min(1).max(500) });

export type ApprovalDecision = "approved" | "rejected";

type ProfileChanges = Pick<StudentProfile, "pendingApprovals"> &
  Partial<Pick<StudentProfile, "roadmap" | "opportunities">>;

/**
 * Applies the student's decision on an agent proposal. Payloads are
 * re-validated here, so a malformed proposal can never corrupt the profile;
 * rejected proposals change nothing except their status.
 */
export function resolveApproval(
  profile: StudentProfile,
  approvalId: string,
  decision: ApprovalDecision
): ProfileChanges | null {
  const approval = profile.pendingApprovals.find((a) => a.id === approvalId);
  if (!approval || approval.status !== "pending") return null;

  const pendingApprovals: PendingApproval[] = profile.pendingApprovals.map((a) =>
    a.id === approvalId ? { ...a, status: decision } : a
  );
  if (decision === "rejected") return { pendingApprovals };

  if (approval.actionType === "reroute_roadmap") {
    const payload = ReroutePayloadSchema.safeParse(approval.payload);
    if (!payload.success) return { pendingApprovals };
    return {
      pendingApprovals,
      roadmap: { milestones: applyReroute(profile.roadmap.milestones, payload.data.milestones) },
    };
  }

  if (approval.actionType === "apply_opportunity") {
    const payload = OpportunityPayloadSchema.safeParse(approval.payload);
    if (!payload.success) return { pendingApprovals };
    return {
      pendingApprovals,
      opportunities: profile.opportunities.map((o) =>
        o.id === payload.data.opportunityId ? { ...o, status: "approved" as const } : o
      ),
    };
  }

  return { pendingApprovals };
}
