import type { Metadata } from "next";
import { Fraunces, Geist, Geist_Mono } from "next/font/google";
import { AccountProvider } from "@/components/account/AccountProvider";
import { AskCareerOS } from "@/components/ask/AskCareerOS";
import { DemoLinkLoader } from "@/components/DemoLinkLoader";
import { HtmlLangSync } from "@/components/HtmlLangSync";
import { ProfileProvider } from "@/lib/store";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  axes: ["opsz", "SOFT"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

/** Absolute base for link previews: SITE_URL, else Vercel's production domain, else local dev. */
function siteUrl(): string {
  if (process.env.SITE_URL) return process.env.SITE_URL;
  const vercelHost = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  return vercelHost ? `https://${vercelHost}` : "http://localhost:3000";
}

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: "CareerOS@Merit — Your Career GPS",
  description:
    "AI-native Career GPS for Indian students: Career Test Drives, Parallel Futures, Proof-of-Work viva, and autonomous Career Agents.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${fraunces.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-paper font-sans text-ink-100">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-xl focus:bg-brand-500 focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-ink-950 focus:outline-none focus:ring-2 focus:ring-marigold-400"
        >
          Skip to main content
        </a>
        <ProfileProvider>
          <HtmlLangSync />
          <DemoLinkLoader />
          <AccountProvider>{children}</AccountProvider>
          <AskCareerOS />
        </ProfileProvider>
      </body>
    </html>
  );
}
