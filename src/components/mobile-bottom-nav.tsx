"use client";

import Link from "next/link";
import type { JSX } from "react";
import {
  CalendarIcon,
  CheckSquareIcon,
  ClockIcon,
  LayoutGridIcon,
  WalletIcon,
} from "@/components/icons";
import type { AppRouteKey } from "@/components/app-shell";
import type { TaskKind } from "@/tasks/schema";

type MobileBottomNavProps = {
  activeRoute: AppRouteKey;
  onSelectKind?: (kind: TaskKind) => void;
};

const TAB_ITEMS: readonly { key: AppRouteKey; href: string; label: string }[] = [
  { key: "overview", href: "/overview", label: "Overview" },
  { key: "tugas", href: "/", label: "Tugas" },
  { key: "aktivitas", href: "/?tab=aktivitas", label: "Aktivitas" },
  { key: "calendar", href: "/calendar", label: "Kalender" },
  { key: "finance", href: "/finance", label: "Keuangan" },
];

function renderTabIcon(key: AppRouteKey, isActive: boolean): JSX.Element {
  const strokeWidth = isActive ? 2.2 : 1.7;
  switch (key) {
    case "overview":
      return <LayoutGridIcon className="size-5" strokeWidth={strokeWidth} />;
    case "tugas":
      return <CheckSquareIcon className="size-5" strokeWidth={strokeWidth} />;
    case "aktivitas":
      return <ClockIcon className="size-5" strokeWidth={strokeWidth} />;
    case "calendar":
      return <CalendarIcon className="size-5" strokeWidth={strokeWidth} />;
    case "finance":
      return <WalletIcon className="size-5" strokeWidth={strokeWidth} />;
  }
}

export function MobileBottomNav({ activeRoute, onSelectKind }: MobileBottomNavProps): JSX.Element {
  return (
    <nav
      aria-label="Navigasi bawah"
      className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-surface/95 pb-[max(0.25rem,calc(env(safe-area-inset-bottom)-0.65rem))] backdrop-blur-xl lg:hidden"
    >
      <div className="mx-auto grid max-w-lg grid-cols-5">
        {TAB_ITEMS.map((item) => {
          const isActive = item.key === activeRoute;
          const baseClasses = `relative flex min-h-14 flex-col items-center justify-center gap-1 px-1 text-[10px] font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring ${
            isActive ? "text-ink" : "text-ink-subtle hover:text-ink-muted"
          }`;
          const content = (
            <>
              {isActive ? (
                <span aria-hidden="true" className="absolute top-0 h-0.5 w-8 rounded-full bg-accent" />
              ) : null}
              {renderTabIcon(item.key, isActive)}
              <span className="truncate">{item.label}</span>
            </>
          );

          if (onSelectKind !== undefined && (item.key === "tugas" || item.key === "aktivitas")) {
            return (
              <button
                key={item.key}
                type="button"
                aria-current={isActive ? "page" : undefined}
                onClick={() => onSelectKind(item.key === "aktivitas" ? "aktivitas" : "tugas")}
                className={baseClasses}
              >
                {content}
              </button>
            );
          }

          return (
            <Link
              key={item.key}
              href={item.href}
              aria-current={isActive ? "page" : undefined}
              className={baseClasses}
            >
              {content}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
