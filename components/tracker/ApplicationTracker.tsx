"use client";

import { Briefcase } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  EmptyState,
} from "@/components/ui";
import { AddApplicationForm } from "./AddApplicationForm";
import { ApplicationRow } from "./ApplicationRow";
import { DeadlineReminderButton } from "./DeadlineReminderButton";
import type { ApplicationsState } from "./useApplications";

function ApplicationList({ tracker }: { tracker: ApplicationsState }) {
  if (tracker.applications.length === 0) {
    return (
      <EmptyState
        icon={Briefcase}
        title="Nothing tracked yet"
        description="Track an opportunity from the Scout's list, or add one below."
      />
    );
  }
  return (
    <ul className="space-y-3">
      {tracker.applications.map((app) => (
        <ApplicationRow
          key={app.id}
          app={app}
          today={tracker.today}
          onStatusChange={tracker.setStatus}
          onRemove={tracker.remove}
        />
      ))}
    </ul>
  );
}

/** Application tracker: every internship, job, hackathon and scholarship in one pipeline. */
export function ApplicationTracker({ tracker }: { tracker: ApplicationsState }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Applications</CardTitle>
        <CardDescription>
          Where every application stands and how many days are left. You move each one forward.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-5">
        <DeadlineReminderButton
          applications={tracker.applications}
          today={tracker.today}
          chatId={tracker.chatId}
        />
        <ApplicationList tracker={tracker} />
        <details className="rounded-xl border border-ink-800 p-4">
          <summary className="cursor-pointer text-sm font-medium text-ink-200">
            Add an application
          </summary>
          <div className="mt-4">
            <AddApplicationForm onAdd={tracker.add} />
          </div>
        </details>
      </CardContent>
    </Card>
  );
}
