"use client";

import { Users } from "lucide-react";
import { Alert, Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui";
import {
  ConcernInput,
  FutureSelect,
  GenerateBriefButton,
  LanguageToggle,
} from "./brief/BriefControls";
import { ParentBriefArticle } from "./brief/ParentBriefArticle";
import { useParentBrief, type ParentBriefPanelProps } from "./brief/useParentBrief";

export type { ParentBriefPanelProps };

/** Card heading that explains why Parent Mode exists. */
function ParentModeHeader() {
  return (
    <CardHeader>
      <div className="flex items-center gap-2 text-brand-300">
        <Users className="h-5 w-5" aria-hidden="true" />
        <CardTitle>Parent Mode</CardTitle>
      </div>
      <CardDescription>
        In many Indian families, parents make the final call. Generate an honest one-page brief they
        can read — or listen to — in their own language.
      </CardDescription>
    </CardHeader>
  );
}

/** Parent Mode: generates a printable, read-aloud brief for parents in en/hi/te. */
export function ParentBriefPanel(props: ParentBriefPanelProps) {
  const brief = useParentBrief(props);
  const { future, api } = brief;
  if (!future) return null;

  return (
    <Card>
      <ParentModeHeader />
      <CardContent className="space-y-5 print:hidden">
        <div className="grid gap-4 md:grid-cols-2">
          <FutureSelect futures={props.futures} value={future.id} onChange={brief.setFutureId} />
          <LanguageToggle value={brief.language} onChange={brief.setLanguage} />
        </div>
        <ConcernInput value={brief.concern} onChange={brief.setConcern} />
        <GenerateBriefButton loading={api.loading} onClick={brief.generate} />
        {api.error ? <Alert>{api.error}</Alert> : null}
      </CardContent>

      {api.data?.brief ? (
        <CardContent>
          <ParentBriefArticle brief={api.data.brief} language={brief.language} />
        </CardContent>
      ) : null}
    </Card>
  );
}
