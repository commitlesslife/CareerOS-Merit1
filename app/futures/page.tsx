"use client";

import { AppShell } from "@/components/AppShell";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { FuturesPickerCard } from "@/components/futures/FuturesPickerCard";
import { FuturesSideBySide } from "@/components/futures/FuturesSideBySide";
import { ParentBriefPanel } from "@/components/futures/ParentBriefPanel";
import { useParallelFutures } from "@/components/futures/useParallelFutures";

export default function FuturesPage() {
  const { profile, ...futures } = useParallelFutures();
  const projected = profile.futures;
  const chosenFuture = projected.find((f) => f.title === profile.chosenPath);

  return (
    <AppShell
      title="Parallel Futures"
      description="Branch your life: compare 2–3 career paths side by side from today to age 26."
    >
      <ErrorBoundary title="Parallel Futures hit a problem">
        <div className="space-y-8">
          <FuturesPickerCard
            suggestions={futures.suggestions}
            selected={futures.selected}
            loading={futures.loading}
            error={futures.error}
            onSelectedChange={futures.setSelected}
            onCompare={() => void futures.compare()}
          />
          {projected.length > 0 ? (
            <>
              <FuturesSideBySide
                futures={projected}
                insight={profile.futuresInsight}
                chosenPath={profile.chosenPath}
                onChoose={futures.choose}
              />
              <ParentBriefPanel
                key={profile.id}
                studentName={profile.name}
                defaultLanguage={profile.language}
                futures={projected}
                defaultFutureId={chosenFuture?.id ?? projected[0].id}
                onGenerated={futures.logParentBrief}
              />
            </>
          ) : null}
        </div>
      </ErrorBoundary>
    </AppShell>
  );
}
