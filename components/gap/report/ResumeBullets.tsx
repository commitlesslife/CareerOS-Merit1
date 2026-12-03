"use client";

import { Check, Copy } from "lucide-react";
import {
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  useCopyToClipboard,
} from "@/components/ui";

/** Bullets as plain text, one "• " line each, ready to paste into a resume. */
export function bulletsToText(bullets: string[]): string {
  return bullets.map((b) => `• ${b}`).join("\n");
}

/** Resume bullets with a copy-all button. */
export function ResumeBullets({ bullets }: { bullets: string[] }) {
  const { copied, copy } = useCopyToClipboard();
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between gap-2">
          <CardTitle>Resume bullets</CardTitle>
          <Button variant="outline" size="sm" onClick={() => copy(bulletsToText(bullets))}>
            {copied ? (
              <Check className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            {copied ? "Copied" : "Copy"}
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <ul className="list-disc space-y-1.5 pl-5 text-sm text-ink-200">
          {bullets.map((b) => (
            <li key={b}>{b}</li>
          ))}
        </ul>
        <span role="status" className="sr-only">
          {copied ? "Resume bullets copied to clipboard" : ""}
        </span>
      </CardContent>
    </Card>
  );
}
