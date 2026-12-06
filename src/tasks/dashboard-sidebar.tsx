"use client";

import Link from "next/link";
import type { JSX, ReactNode } from "react";
import { CalendarIcon, CheckSquareIcon, ChevronsLeftIcon, ClockIcon, LayoutGridIcon, PlusIcon, WalletIcon } from "@/components/icons";
import { Logo } from "@/components/logo";
import { ProfileModal } from "@/components/profile-modal";
import { URGENCY_OPTIONS, type TaskKind, type Urgency } from "@/tasks/schema";
import { URGENCY_DOT_CLASSES, URGENCY_LABELS } from "@/tasks/urgency-style";

export type DateFilter = "all" | "today" | "upcoming";

export type SidebarCounts = {
  tugas: number;
  aktivitas: number;
  today: number;
  upcoming: number;
  urgency: Record<Urgency, number>;
};

export type UserProfile = {
  name: string;
  email: string;
  phone: string;
};

type DashboardSidebarProps = {
  isCollapsed: boolean;
  onToggleCollapse: () => void;
  activeKind: TaskKind;
  dateFilter: DateFilter;
  urgencyFilter: Urgency | null;
  counts: SidebarCounts;
  user: UserProfile;
  onSelectKind: (kind: TaskKind) => void;
  onSelectDateFilter: (filter: DateFilter) => void;
  onToggleUrgency: (urgency: Urgency) => void;
  onOpenAddModal: () => void;
};

type NavRowProps = {
  icon: ReactNode;
  label: string;
  count?: number;
  isActive: boolean;
  isCollapsed: boolean;
  onClick: () => void;
};

function NavRow({ icon, label, count, isActive, isCollapsed, onClick }: NavRowProps): JSX.Element {
  return (
    <button
      type="button"
      onClick={onClick}
      title={isCollapsed ? label : undefined}
      aria-current={isActive ? "page" : undefined}
      className={`group relative flex min-h-10 w-full items-center rounded-xl text-sm font-medium transition-colors outline-none focus-visible:ring-[3px] focus-visible:ring-ring ${
        isCollapsed ? "justify-center px-0" : "justify-between px-3"
      } ${isActive ? "bg-surface-muted text-ink" : "text-ink-muted hover:bg-surface-muted/60 hover:text-ink"}`}
    >
      {isActive ? <span aria-hidden="true" className="absolute left-0 top-2 bottom-2 w-0.5 rounded-full bg-accent" /> : null}
      <span className="flex items-center gap-2.5">
        {icon}
        {isCollapsed ? null : <span>{label}</span>}
      </span>
      {isCollapsed || count === undefined ? null : (
        <span className={`rounded-full px-2 py-0.5 text-xs tabular-nums ${isActive ? "bg-line text-ink" : "text-ink-subtle"}`}>
          {count}
        </span>
      )}
    </button>
  );
}

export function DashboardSidebar({
  isCollapsed,
  onToggleCollapse,
  activeKind,
  dateFilter,
  urgencyFilter,
  counts,
  user,
  onSelectKind,
  onSelectDateFilter,
  onToggleUrgency,
  onOpenAddModal,
}: DashboardSidebarProps): JSX.Element {
  const addLabel = activeKind === "aktivitas" ? "Tambah Aktivitas" : "Tambah Tugas";

  return (
    <aside
      aria-label="Navigasi utama"
      className={`sticky top-0 hidden h-dvh shrink-0 flex-col border-r border-line bg-surface/70 transition-[width] duration-200 lg:flex ${
        isCollapsed ? "w-[72px] px-2.5 py-4" : "w-64 px-3.5 py-4"
      }`}
    >
      <div className={`mb-4 flex items-center ${isCollapsed ? "justify-center gap-1" : "justify-between px-1"}`}>
        <div className="flex items-center gap-2.5">
          <Logo className="size-7 shrink-0" />
          {isCollapsed ? null : <span className="text-[15px] font-semibold tracking-tight text-ink">Taskly</span>}
        </div>
        <button
          type="button"
          onClick={onToggleCollapse}
          aria-label={isCollapsed ? "Perluas sidebar" : "Ciutkan sidebar"}
          className="flex size-8 items-center justify-center rounded-lg text-ink-subtle transition-colors hover:bg-surface-muted hover:text-ink outline-none focus-visible:ring-[3px] focus-visible:ring-ring"
        >
          <ChevronsLeftIcon className={`size-4 transition-transform duration-200 ${isCollapsed ? "rotate-180" : ""}`} />
        </button>
      </div>

      <button
        type="button"
        onClick={onOpenAddModal}
        title={isCollapsed ? `${addLabel} (N)` : undefined}
        className={`mb-5 flex min-h-11 items-center rounded-xl bg-accent text-sm font-medium text-on-accent transition-all hover:bg-accent-hover active:scale-[0.98] outline-none focus-visible:ring-[3px] focus-visible:ring-ring ${
          isCollapsed ? "justify-center px-0" : "justify-between px-3.5"
        }`}
      >
        <span className="flex items-center gap-2">
          <PlusIcon className="size-4" />
          {isCollapsed ? null : <span>{addLabel}</span>}
        </span>
        {isCollapsed ? null : (
          <kbd className="rounded-md bg-on-accent/12 px-1.5 py-0.5 text-[11px] font-semibold text-on-accent/80">N</kbd>
        )}
      </button>

      <nav className="flex flex-1 flex-col gap-5 overflow-y-auto">
        <div className="flex flex-col gap-1">
          <Link
            href="/overview"
            title={isCollapsed ? "Overview" : undefined}
            className={`flex min-h-10 w-full items-center gap-2.5 rounded-xl text-sm font-medium text-ink-muted transition-colors hover:bg-surface-muted/60 hover:text-ink outline-none focus-visible:ring-[3px] focus-visible:ring-ring ${
              isCollapsed ? "justify-center px-0" : "px-3"
            }`}
          >
            <LayoutGridIcon className="size-4 shrink-0" />
            {isCollapsed ? null : <span>Overview</span>}
          </Link>
          <NavRow
            icon={<CheckSquareIcon className="size-4 shrink-0" />}
            label="Tugas"
            count={counts.tugas}
            isActive={activeKind === "tugas" && dateFilter === "all"}
            isCollapsed={isCollapsed}
            onClick={() => onSelectKind("tugas")}
          />
          <NavRow
            icon={<ClockIcon className="size-4 shrink-0" />}
            label="Aktivitas"
            count={counts.aktivitas}
            isActive={activeKind === "aktivitas" && dateFilter === "all"}
            isCollapsed={isCollapsed}
            onClick={() => onSelectKind("aktivitas")}
          />
          <Link
            href="/calendar"
            title={isCollapsed ? "Kalender" : undefined}
            className={`flex min-h-10 w-full items-center gap-2.5 rounded-xl text-sm font-medium text-ink-muted transition-colors hover:bg-surface-muted/60 hover:text-ink outline-none focus-visible:ring-[3px] focus-visible:ring-ring ${
              isCollapsed ? "justify-center px-0" : "px-3"
            }`}
          >
            <CalendarIcon className="size-4 shrink-0" />
            {isCollapsed ? null : <span>Kalender</span>}
          </Link>
          <Link
            href="/finance"
            title={isCollapsed ? "Keuangan" : undefined}
            className={`flex min-h-10 w-full items-center gap-2.5 rounded-xl text-sm font-medium text-ink-muted transition-colors hover:bg-surface-muted/60 hover:text-ink outline-none focus-visible:ring-[3px] focus-visible:ring-ring ${
              isCollapsed ? "justify-center px-0" : "px-3"
            }`}
          >
            <WalletIcon className="size-4 shrink-0" />
            {isCollapsed ? null : <span>Keuangan</span>}
          </Link>
        </div>

        <div className="border-t border-line pt-4 flex flex-col gap-1">
          <NavRow
            icon={<CalendarIcon className="size-4 shrink-0" />}
            label="Hari Ini"
            count={counts.today > 0 ? counts.today : undefined}
            isActive={dateFilter === "today"}
            isCollapsed={isCollapsed}
            onClick={() => onSelectDateFilter(dateFilter === "today" ? "all" : "today")}
          />
          <NavRow
            icon={<CalendarIcon className="size-4 shrink-0" />}
            label="Mendatang"
            count={counts.upcoming > 0 ? counts.upcoming : undefined}
            isActive={dateFilter === "upcoming"}
            isCollapsed={isCollapsed}
            onClick={() => onSelectDateFilter(dateFilter === "upcoming" ? "all" : "upcoming")}
          />
        </div>

        <div className="border-t border-line pt-4 flex flex-col gap-1">
          {isCollapsed ? null : (
            <span className="px-3 pb-1 text-xs font-medium text-ink-subtle">Prioritas</span>
          )}
          {URGENCY_OPTIONS.map((urgency) => {
            const isSelected = urgencyFilter === urgency;
            return (
              <button
                key={urgency}
                type="button"
                onClick={() => onToggleUrgency(urgency)}
                title={isCollapsed ? `${URGENCY_LABELS[urgency]} (${counts.urgency[urgency]})` : undefined}
                aria-pressed={isSelected}
                className={`flex min-h-9 w-full items-center rounded-xl text-sm transition-colors outline-none focus-visible:ring-[3px] focus-visible:ring-ring ${
                  isCollapsed ? "justify-center px-0" : "justify-between px-3"
                } ${isSelected ? "bg-surface-muted font-medium text-ink" : "text-ink-muted hover:bg-surface-muted/60 hover:text-ink"}`}
              >
                <span className="flex items-center gap-2.5">
                  <span aria-hidden="true" className={`size-2 rounded-full ${URGENCY_DOT_CLASSES[urgency]}`} />
                  {isCollapsed ? null : <span>{URGENCY_LABELS[urgency]}</span>}
                </span>
                {isCollapsed ? null : (
                  <span className="rounded-full bg-surface-muted/80 px-2 py-0.5 text-xs tabular-nums text-ink-subtle">
                    {counts.urgency[urgency]}
                  </span>
                )}
              </button>
            );
          })}
        </div>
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
  );
}
