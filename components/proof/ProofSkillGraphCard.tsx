import { SkillGraph } from "@/components/SkillGraph";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui";
import type { SkillNode } from "@/lib/types";

export interface ProofSkillGraphCardProps {
  skills: SkillNode[];
}

/** Sidebar card showing the student's skill graph and how many skills are verified. */
export function ProofSkillGraphCard({ skills }: ProofSkillGraphCardProps) {
  const verifiedCount = skills.filter((s) => s.verified).length;
  return (
    <Card className="h-fit">
      <CardHeader>
        <CardTitle>Your skill graph</CardTitle>
        <CardDescription>
          {verifiedCount} of {skills.length} skills verified
        </CardDescription>
      </CardHeader>
      <CardContent>
        <SkillGraph skills={skills} />
      </CardContent>
    </Card>
  );
}
