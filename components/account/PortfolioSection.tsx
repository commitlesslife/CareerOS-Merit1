"use client";

import Link from "next/link";
import { Globe, LoaderCircle, Lock } from "lucide-react";
import { CopyField } from "@/components/resume/CopyField";
import { Alert, Button } from "@/components/ui";
import type { AccountState } from "./AccountProvider";

/** Publish the public portfolio and share its link, or take it down again. */
export function PortfolioSection({ portfolio }: { portfolio: AccountState["portfolio"] }) {
  const icon = portfolio.busy ? (
    <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" />
  ) : (
    <Globe className="h-4 w-4" aria-hidden="true" />
  );

  return (
    <section aria-labelledby="portfolio-heading" className="space-y-3">
      <h2 id="portfolio-heading" className="text-base font-semibold text-ink-100">
        Public portfolio
      </h2>
      <p className="text-sm text-ink-300">
        A one-page link for recruiters and mentors: your headline, verified skills and projects.
        Nothing private (age, goals, chats) is ever included.
      </p>
      <div className="flex flex-wrap gap-2">
        <Button onClick={portfolio.publish} disabled={portfolio.busy}>
          {icon}
          {portfolio.published ? "Update my portfolio" : "Publish my portfolio"}
        </Button>
        {portfolio.published ? (
          <Button variant="outline" onClick={portfolio.unpublish} disabled={portfolio.busy}>
            <Lock className="h-4 w-4" aria-hidden="true" />
            Make private
          </Button>
        ) : null}
      </div>
      {portfolio.published ? (
        <>
          <CopyField label="Portfolio link" text={portfolio.link} />
          <Link href={portfolio.link} className="text-sm font-medium text-brand-300 underline">
            View my portfolio
          </Link>
        </>
      ) : null}
      {portfolio.error ? <Alert>{portfolio.error}</Alert> : null}
    </section>
  );
}
