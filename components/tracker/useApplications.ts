"use client";

import { makeEvent } from "@/lib/client/activity";
import { sortApplications, withStatus } from "@/lib/features/tracker/pipeline";
import type { Application, ApplicationStatus } from "@/lib/features/tracker/records";
import { todayIso } from "@/lib/features/roadmap/milestones";
import { useProfile } from "@/lib/store";

const MAX_APPLICATIONS = 50;

/** The student's tracked applications plus actions to add, move and remove them. */
export function useApplications() {
  const { profile, hydrated, updateProfile } = useProfile();
  const save = (applications: Application[]) => updateProfile({ applications });

  const add = (app: Application) => {
    if (profile.applications.some((a) => a.id === app.id)) return;
    updateProfile({
      applications: [app, ...profile.applications].slice(0, MAX_APPLICATIONS),
      activityLog: [
        makeEvent("Scout", "Started tracking an application", app.title),
        ...profile.activityLog,
      ],
    });
  };

  return {
    applications: sortApplications(profile.applications),
    /** Only known after hydration, so countdowns never differ between server and browser. */
    today: hydrated ? todayIso() : null,
    chatId: profile.telegramChatId,
    trackedIds: new Set(profile.applications.map((a) => a.id)),
    add,
    setStatus: (id: string, status: ApplicationStatus) =>
      save(withStatus(profile.applications, id, status, new Date().toISOString())),
    remove: (id: string) => save(profile.applications.filter((a) => a.id !== id)),
  };
}

export type ApplicationsState = ReturnType<typeof useApplications>;
