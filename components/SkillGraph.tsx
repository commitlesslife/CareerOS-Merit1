import { ShieldCheck } from "lucide-react";
import type { SkillNode } from "@/lib/types";

/** Skill levels as bars, with verified skills clearly marked. */
export function SkillGraph({ skills }: { skills: SkillNode[] }) {
  if (skills.length === 0) {
    return <p className="text-sm text-ink-400">No skills recorded yet.</p>;
  }
  const sorted = [...skills].sort(
    (a, b) => Number(b.verified) - Number(a.verified) || b.level - a.level
  );
  return (
    <ul className="space-y-3" aria-label="Skill graph">
      {sorted.map((skill) => (
        <li key={skill.name}>
          <div className="mb-1 flex items-center justify-between gap-2 text-sm">
            <span className="flex items-center gap-1.5 text-ink-100">
              {skill.name}
              {skill.verified ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2 py-0.5 text-xs text-emerald-300">
                  <ShieldCheck className="h-3 w-3" aria-hidden="true" />
                  Verified
                </span>
              ) : (
                <span className="rounded-full bg-ink-800 px-2 py-0.5 text-xs text-ink-300">
                  Self-reported
                </span>
              )}
            </span>
            <span className="font-mono text-xs text-ink-300">{skill.level}/100</span>
          </div>
          <div
            role="progressbar"
            aria-label={`${skill.name} level${skill.verified ? ", verified" : ""}`}
            aria-valuenow={skill.level}
            aria-valuemin={0}
            aria-valuemax={100}
            className="h-2 overflow-hidden rounded-full bg-ink-800"
          >
            <div
              className={`h-full rounded-full ${skill.verified ? "bg-emerald-400" : "bg-ink-500"}`}
              style={{ width: `${skill.level}%` }}
            />
          </div>
          {skill.evidence ? (
            <p className="mt-1 line-clamp-2 text-xs text-ink-400">{skill.evidence}</p>
          ) : null}
        </li>
      ))}
    </ul>
  );
}
