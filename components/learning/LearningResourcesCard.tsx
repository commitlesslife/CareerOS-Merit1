"use client";

import { ExternalLink, GraduationCap } from "lucide-react";
import { Badge, Card, CardContent, CardHeader, CardTitle } from "@/components/ui";
import { LEARNING_CATALOG } from "@/lib/features/learning/catalog";
import { recommendLearning, type LearningKind } from "@/lib/features/learning/recommend";
import { useProfile } from "@/lib/store";
import { isSafeHttpsUrl } from "@/lib/url";

const KIND_LABELS: Record<LearningKind, string> = {
  course: "Course",
  certification: "Certification",
  practice: "Practice",
};

/** Courses, certifications and practice sites picked for the student's stage, gaps and interests. */
export function LearningResourcesCard() {
  const { profile } = useProfile();
  const picks = recommendLearning(profile, LEARNING_CATALOG);

  return (
    <Card className="h-fit">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <GraduationCap className="h-5 w-5 text-brand-400" aria-hidden="true" />
          Courses & certifications
        </CardTitle>
      </CardHeader>
      <CardContent>
        {picks.length === 0 ? (
          <p className="text-sm text-ink-300">
            Add your interests in My Profile and CareerOS will suggest courses that fit them.
          </p>
        ) : (
          <ul className="space-y-4">
            {picks.map(({ item, kinds, reasons }) => (
              <li key={item.id} className="border-b border-ink-800 pb-4 last:border-0 last:pb-0">
                <div className="flex flex-wrap gap-1.5">
                  {kinds.map((k) => (
                    <Badge key={k} variant="outline">
                      {KIND_LABELS[k]}
                    </Badge>
                  ))}
                </div>
                <p className="mt-2 text-sm font-semibold text-ink-100">{item.title}</p>
                <p className="mt-1 text-xs text-ink-300">{reasons.join(" · ")}</p>
                {isSafeHttpsUrl(item.link) ? (
                  <a
                    href={item.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-brand-300 hover:text-brand-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400"
                  >
                    Open official site
                    <ExternalLink className="h-3 w-3" aria-hidden="true" />
                    <span className="sr-only">(opens in a new tab)</span>
                  </a>
                ) : null}
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
