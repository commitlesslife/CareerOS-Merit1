import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { BrandLogo } from "@/components/BrandLogo";
import { PortfolioView } from "@/components/portfolio/PortfolioView";

export const metadata: Metadata = {
  title: "Student portfolio — CareerOS",
  description: "Verified skills and projects, proven with CareerOS.",
};

/** Public portfolio page, opened from a shared `/portfolio?u=<id>` link. */
export default function PortfolioPage() {
  return (
    <div className="bg-topo paper-grain flex min-h-screen flex-col text-ink-100">
      <header className="border-b border-ink-800">
        <div className="mx-auto flex max-w-3xl items-center px-4 py-4 sm:px-8">
          <Link href="/" aria-label="CareerOS home" className="rounded-xl">
            <BrandLogo />
          </Link>
        </div>
      </header>
      <main
        id="main-content"
        tabIndex={-1}
        className="mx-auto w-full max-w-3xl flex-1 px-4 py-10 sm:px-8"
      >
        {/* The id comes from the URL, so this part renders in the browser. */}
        <Suspense fallback={<p className="text-sm text-ink-400">Loading portfolio…</p>}>
          <PortfolioView />
        </Suspense>
      </main>
    </div>
  );
}
