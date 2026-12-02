"use client";

import { FileText, Printer } from "lucide-react";
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  EmptyState,
} from "@/components/ui";
import type { IdentityKit } from "@/lib/features/identity/records";
import { CopyField } from "./CopyField";
import { IdentityGenerator } from "./IdentityGenerator";
import { ResumeDocument } from "./ResumeDocument";
import { useIdentityKit, type IdentityStudioState } from "./useIdentityKit";

function LinkedInKit({ kit }: { kit: IdentityKit }) {
  return (
    <Card className="print:hidden">
      <CardHeader>
        <CardTitle>LinkedIn and introductions</CardTitle>
        <CardDescription>
          Copy these straight into your profile, or say the pitch out loud.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        <CopyField label="Headline" text={kit.headline} />
        <CopyField label="About" text={kit.about} />
        <CopyField label="30-second pitch" text={kit.elevatorPitch} />
      </CardContent>
    </Card>
  );
}

function KitView({ studio, kit }: { studio: IdentityStudioState; kit: IdentityKit }) {
  return (
    <>
      <div className="flex justify-end print:hidden">
        <Button variant="outline" size="sm" onClick={() => window.print()}>
          <Printer className="h-3.5 w-3.5" aria-hidden="true" />
          Save resume as PDF
        </Button>
      </div>
      <ResumeDocument kit={kit} name={studio.studentName} location={studio.location} />
      <LinkedInKit kit={kit} />
    </>
  );
}

/** Resume Studio: turns verified skills and real work into a resume and LinkedIn copy. */
export function ResumeStudio() {
  const studio = useIdentityKit();
  return (
    <div className="space-y-6">
      <Card className="print:hidden">
        <CardHeader>
          <CardTitle>Your professional identity</CardTitle>
          <CardDescription>
            Written only from what you have actually done. Skills you proved in Proof of Work get a
            check mark; nothing is invented.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <IdentityGenerator studio={studio} />
        </CardContent>
      </Card>
      {studio.kit ? (
        <KitView studio={studio} kit={studio.kit} />
      ) : (
        <EmptyState
          icon={FileText}
          title="No resume yet"
          description="Choose a target role and the Advocate will draft your resume, LinkedIn headline, About section and a 30-second pitch."
          className="print:hidden"
        />
      )}
    </div>
  );
}
