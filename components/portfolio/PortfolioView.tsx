"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Alert } from "@/components/ui";
import { fetchPortfolio } from "@/lib/firebase/cloud";
import type { Portfolio } from "@/lib/firebase/portfolio";
import { loadFirebase } from "@/lib/firebase/services";
import { PortfolioCard } from "./PortfolioCard";

type Lookup =
  | { state: "loading" }
  | { state: "missing" }
  | { state: "unavailable" }
  | { state: "found"; portfolio: Portfolio };

/** Firebase uids are short alphanumeric ids; anything else is not worth a lookup. */
const OWNER_ID = /^[A-Za-z0-9_-]{6,128}$/;

async function lookUp(owner: string | null): Promise<Lookup> {
  if (!owner || !OWNER_ID.test(owner)) return { state: "missing" };
  const services = await loadFirebase();
  if (!services) return { state: "unavailable" };
  const portfolio = await fetchPortfolio(services, owner);
  return portfolio ? { state: "found", portfolio } : { state: "missing" };
}

/** Loads the portfolio named in `?u=` and renders it. */
export function PortfolioView() {
  const owner = useSearchParams().get("u");
  const [lookup, setLookup] = useState<Lookup>({ state: "loading" });

  useEffect(() => {
    let cancelled = false;
    void lookUp(owner)
      .catch((): Lookup => ({ state: "missing" }))
      .then((result) => {
        if (!cancelled) setLookup(result);
      });
    return () => {
      cancelled = true;
    };
  }, [owner]);

  switch (lookup.state) {
    case "found":
      return <PortfolioCard portfolio={lookup.portfolio} />;
    case "loading":
      return <p className="text-sm text-ink-400">Loading portfolio…</p>;
    case "unavailable":
      return <Alert variant="info">Portfolios aren&apos;t switched on for this deployment.</Alert>;
    default:
      return (
        <Alert variant="info">
          This portfolio doesn&apos;t exist or its owner made it private.
        </Alert>
      );
  }
}
