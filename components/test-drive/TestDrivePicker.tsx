import { LoaderCircle } from "lucide-react";
import { RoleGrid } from "@/components/test-drive/RoleGrid";
import { Alert, Badge } from "@/components/ui";
import {
  getTestDriveRole,
  TEST_DRIVE_ROLES,
  type RoleRecommendation,
} from "@/lib/features/test-drive/roles";
import { TEST_DRIVE_ROUNDS } from "@/lib/features/test-drive/schemas";
import type { TestDriveResult } from "@/lib/types";

export interface TestDrivePickerProps {
  results: TestDriveResult[];
  recommendations: RoleRecommendation[];
  completedRoleIds: Set<string>;
  pendingRoleId: string | null;
  loading: boolean;
  error: string | null;
  onStart: (roleId: string) => void;
}

function CompletedDrives({ results }: { results: TestDriveResult[] }) {
  if (results.length === 0) return null;
  return (
    <div className="flex flex-wrap gap-2 pt-1" aria-label="Your completed test drives">
      {results.map((r) => (
        <Badge key={r.id} variant="emerald">
          {r.role}: {r.instinctScore}/100
        </Badge>
      ))}
    </div>
  );
}

/** Role picker for the Career Test Drive, with past scores and a "building scenario" status. */
export function TestDrivePicker({
  results,
  recommendations,
  completedRoleIds,
  pendingRoleId,
  loading,
  error,
  onStart,
}: TestDrivePickerProps) {
  return (
    <div className="space-y-6">
      <section aria-labelledby="td-intro" className="space-y-2">
        <h2 id="td-intro" className="text-xl font-semibold text-ink-100">
          Pick a career to step into
        </h2>
        <p className="max-w-2xl text-sm leading-relaxed text-ink-300">
          Each drive is {TEST_DRIVE_ROUNDS} real decisions from a day on the job. There are no right
          answers — the Explorer agent watches <em>how</em> you think: curiosity, reasoning,
          empathy, composure and creativity.
        </p>
        <CompletedDrives results={results} />
      </section>
      {pendingRoleId ? (
        <p role="status" className="flex items-center gap-2 text-sm text-brand-200">
          <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" />
          Building your {getTestDriveRole(pendingRoleId)?.title} scenario…
        </p>
      ) : null}
      {error ? <Alert>{error}</Alert> : null}
      <RoleGrid
        roles={TEST_DRIVE_ROLES}
        recommendations={recommendations}
        completedRoleIds={completedRoleIds}
        disabled={loading}
        onStart={onStart}
      />
    </div>
  );
}
