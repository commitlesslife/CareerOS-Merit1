"use client";

import {
  Building2,
  Calculator,
  ChartLine,
  Code,
  FlaskConical,
  Leaf,
  LayoutTemplate,
  Palette,
  Rocket,
  Scale,
  ShieldCheck,
  Stethoscope,
  type LucideIcon,
} from "lucide-react";
import { Badge } from "@/components/ui";
import type {
  RoleRecommendation,
  TestDriveIcon,
  TestDriveRole,
} from "@/lib/features/test-drive/roles";

const ROLE_ICONS: Record<TestDriveIcon, LucideIcon> = {
  stethoscope: Stethoscope,
  palette: Palette,
  code: Code,
  layout: LayoutTemplate,
  chart: ChartLine,
  calculator: Calculator,
  scale: Scale,
  building: Building2,
  flask: FlaskConical,
  rocket: Rocket,
  shield: ShieldCheck,
  leaf: Leaf,
};

export interface RoleGridProps {
  roles: readonly TestDriveRole[];
  recommendations: RoleRecommendation[];
  completedRoleIds: Set<string>;
  disabled: boolean;
  onStart: (roleId: string) => void;
}

/** Grid of careers the student can test drive, highlighting recommended ones. */
export function RoleGrid({
  roles,
  recommendations,
  completedRoleIds,
  disabled,
  onStart,
}: RoleGridProps) {
  const recommended = new Map(recommendations.map((r) => [r.role.id, r]));
  const ordered = [...roles].sort(
    (a, b) => Number(recommended.has(b.id)) - Number(recommended.has(a.id))
  );

  return (
    <ul
      className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3"
      aria-label="Careers you can test drive"
    >
      {ordered.map((role) => {
        const Icon = ROLE_ICONS[role.icon];
        const rec = recommended.get(role.id);
        const done = completedRoleIds.has(role.id);
        return (
          <li key={role.id}>
            <button
              type="button"
              disabled={disabled}
              onClick={() => onStart(role.id)}
              aria-describedby={`role-${role.id}-desc`}
              className={`group flex h-full w-full flex-col rounded-2xl border p-5 text-left transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400 disabled:opacity-50 cursor-pointer ${
                rec
                  ? "border-brand-500/40 bg-brand-500/[0.06] hover:border-brand-400/70"
                  : "border-ink-800 bg-surface/80 hover:border-ink-600"
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-brand-500/25 bg-brand-500/10 text-brand-300">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <div className="flex flex-wrap justify-end gap-1.5">
                  {rec ? <Badge variant="teal">Recommended</Badge> : null}
                  {role.emerging ? <Badge variant="outline">Emerging</Badge> : null}
                  {done ? <Badge variant="emerald">Completed</Badge> : null}
                </div>
              </div>
              <h3 className="mt-4 text-base font-semibold text-ink-100">{role.title}</h3>
              <p className="text-xs font-medium uppercase tracking-wide text-ink-400">
                {role.field}
              </p>
              <p id={`role-${role.id}-desc`} className="mt-2 text-sm leading-relaxed text-ink-300">
                {role.tagline}
              </p>
              {rec && rec.matched.length > 0 ? (
                <p className="mt-3 text-xs text-brand-200">
                  Matches your interest in {rec.matched.slice(0, 3).join(", ")}
                </p>
              ) : null}
              <span className="mt-auto pt-4 text-sm font-medium text-brand-300 group-hover:text-brand-200">
                Start 3-minute test drive →
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}
