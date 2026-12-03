import Link from "next/link";
import { BASE_CAMP, CHAPTERS } from "@/lib/journey";
import { CHAPTER_ICONS } from "./chapterIcons";

const TABS = [BASE_CAMP, ...CHAPTERS];

/** Bottom tab bar with Base Camp and every chapter, shown below the lg breakpoint. */
export function MobileNav({ pathname }: { pathname: string }) {
  return (
    <nav
      aria-label="Mobile navigation"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-ink-800 bg-paper/95 backdrop-blur-md lg:hidden"
    >
      <div className="flex gap-0.5 overflow-x-auto px-1 py-1.5">
        {TABS.map((item) => {
          const active = pathname === item.href;
          const Icon = CHAPTER_ICONS[item.href];
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={`flex min-w-[4.25rem] flex-1 flex-col items-center justify-center rounded-xl py-1.5 text-[10px] font-medium transition-colors ${
                active ? "bg-brand-900 text-brand-300" : "text-ink-400 hover:text-ink-100"
              }`}
            >
              <Icon className="mb-0.5 h-4 w-4" aria-hidden="true" />
              {/* The accessible name starts with the visible text (WCAG 2.5.3), then the full name. */}
              <span className="max-w-full truncate px-0.5">{item.shortLabel}</span>
              {item.shortLabel === item.label ? null : (
                <span className="sr-only"> ({item.label})</span>
              )}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
