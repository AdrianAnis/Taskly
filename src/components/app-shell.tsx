"use client";

import Link from "next/link";
import type { JSX, ReactNode } from "react";
import {
  CalendarIcon,
  CheckSquareIcon,
  ChevronsLeftIcon,
  ClockIcon,
  LayoutGridIcon,
  WalletIcon,
} from "@/components/icons";
import { Logo } from "@/components/logo";
import { MobileBottomNav } from "@/components/mobile-bottom-nav";
import { ProfileModal } from "@/components/profile-modal";
import { useSidebarCollapsed } from "@/components/use-sidebar-collapsed";
import type { UserProfile } from "@/tasks/dashboard-sidebar";

export type AppRouteKey = "overview" | "tugas" | "aktivitas" | "calendar" | "finance";

type AppShellProps = {
  activeRoute: AppRouteKey;
  user: UserProfile;
  sidebarAction?: (isCollapsed: boolean) => ReactNode;
  mobileAction?: ReactNode;
  children: ReactNode;
};

const NAV_ITEMS: readonly { key: AppRouteKey; href: string; label: string }[] = [
  { key: "overview", href: "/overview", label: "Overview" },
  { key: "tugas", href: "/", label: "Tugas" },
  { key: "aktivitas", href: "/?tab=aktivitas", label: "Aktivitas" },
  { key: "calendar", href: "/calendar", label: "Kalender" },
  { key: "finance", href: "/finance", label: "Keuangan" },
];

function renderNavIcon(key: AppRouteKey): JSX.Element {
  switch (key) {
    case "overview":
      return <LayoutGridIcon className="size-4 shrink-0" />;
    case "tugas":
      return <CheckSquareIcon className="size-4 shrink-0" />;
    case "aktivitas":
      return <ClockIcon className="size-4 shrink-0" />;
    case "calendar":
      return <CalendarIcon className="size-4 shrink-0" />;
    case "finance":
      return <WalletIcon className="size-4 shrink-0" />;
  }
}

export function AppShell({
  activeRoute,
  user,
  sidebarAction,
  mobileAction,
  children,
}: AppShellProps): JSX.Element {
  const { isCollapsed, toggle } = useSidebarCollapsed();

  return (
    <div className="flex min-h-dvh w-full flex-col lg:flex-row">
      <aside
        aria-label="Navigasi utama"
        className={`sticky top-0 hidden h-dvh shrink-0 flex-col border-r border-line bg-surface/70 transition-[width] duration-200 lg:flex ${
          isCollapsed ? "w-[72px] px-2.5 py-4" : "w-64 px-3.5 py-4"
        }`}
      >
        <div className={`mb-4 flex items-center ${isCollapsed ? "justify-center gap-1" : "justify-between px-1"}`}>
          <Link href="/overview" className="flex items-center gap-2.5">
            <Logo className="size-7 shrink-0" />
            {isCollapsed ? null : <span className="text-[15px] font-semibold tracking-tight text-ink">Taskly</span>}
          </Link>
          <button
            type="button"
            onClick={toggle}
            aria-label={isCollapsed ? "Perluas sidebar" : "Ciutkan sidebar"}
            className="flex size-8 items-center justify-center rounded-lg text-ink-subtle transition-colors hover:bg-surface-muted hover:text-ink outline-none focus-visible:ring-[3px] focus-visible:ring-ring"
          >
            <ChevronsLeftIcon className={`size-4 transition-transform duration-200 ${isCollapsed ? "rotate-180" : ""}`} />
          </button>
        </div>

        {sidebarAction === undefined ? null : <div className="mb-5">{sidebarAction(isCollapsed)}</div>}

        <nav className="flex flex-1 flex-col gap-1">
          {NAV_ITEMS.map((item) => {
            const isActive = item.key === activeRoute;
            return (
              <Link
                key={item.key}
                href={item.href}
                aria-current={isActive ? "page" : undefined}
                title={isCollapsed ? item.label : undefined}
                className={`relative flex min-h-10 items-center gap-2.5 rounded-xl text-sm font-medium transition-colors outline-none focus-visible:ring-[3px] focus-visible:ring-ring ${
                  isCollapsed ? "justify-center px-0" : "px-3"
                } ${isActive ? "bg-surface-muted text-ink" : "text-ink-muted hover:bg-surface-muted/60 hover:text-ink"}`}
              >
                {isActive ? <span aria-hidden="true" className="absolute left-0 top-2 bottom-2 w-0.5 rounded-full bg-accent" /> : null}
                {renderNavIcon(item.key)}
                {isCollapsed ? null : <span>{item.label}</span>}
              </Link>
            );
          })}
        </nav>

        <div className="mt-4 border-t border-line pt-3">
          <ProfileModal
            email={user.email}
            phone={user.phone}
            name={user.name}
            variant={isCollapsed ? "sidebar-collapsed" : "sidebar"}
          />
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 border-b border-line bg-canvas/85 px-4 pb-3 pt-[calc(0.75rem+env(safe-area-inset-top))] backdrop-blur-xl sm:px-6 lg:hidden">
          <div className="flex items-center justify-between">
            <Link href="/overview" className="flex items-center gap-2.5">
              <Logo className="size-8" />
              <span className="text-[15px] font-semibold tracking-tight text-ink">Taskly</span>
            </Link>
            <div className="flex items-center gap-2">
              {mobileAction}
              <ProfileModal email={user.email} phone={user.phone} name={user.name} />
            </div>
          </div>
        </header>

        <main className="flex w-full flex-1 flex-col gap-4 px-4 pb-[calc(5.25rem+env(safe-area-inset-bottom))] pt-4 sm:gap-6 sm:px-6 sm:pt-5 lg:px-10 lg:pb-10 lg:pt-8">
          {children}
        </main>
      </div>

      <MobileBottomNav activeRoute={activeRoute} />
    </div>
  );
}
