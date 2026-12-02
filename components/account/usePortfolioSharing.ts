"use client";

import { useEffect, useState } from "react";
import { fetchPortfolio, publishPortfolio, unpublishPortfolio } from "@/lib/firebase/cloud";
import { portfolioUrl, toPortfolio } from "@/lib/firebase/portfolio";
import { loadFirebase } from "@/lib/firebase/services";
import { useProfile } from "@/lib/store";
import type { AccountUser } from "./useAuthSession";

/** Publish, refresh or withdraw the student's public portfolio link. */
export function usePortfolioSharing(user: AccountUser | null) {
  const { profile } = useProfile();
  const [published, setPublished] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    void loadFirebase()
      .then((s) => (s ? fetchPortfolio(s, user.uid) : null))
      .then((found) => {
        if (!cancelled) setPublished(Boolean(found));
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [user]);

  const run = async (action: "publish" | "unpublish") => {
    const services = user ? await loadFirebase() : null;
    if (!user || !services) return;
    setBusy(true);
    setError(null);
    try {
      if (action === "publish") {
        await publishPortfolio(services, toPortfolio(profile, user.uid, new Date().toISOString()));
      } else {
        await unpublishPortfolio(services, user.uid);
      }
      setPublished(action === "publish");
    } catch {
      setError("Couldn't update your portfolio. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  return {
    published: user ? published : false,
    link:
      user && typeof window !== "undefined" ? portfolioUrl(window.location.origin, user.uid) : "",
    busy,
    error,
    publish: () => run("publish"),
    unpublish: () => run("unpublish"),
  };
}
