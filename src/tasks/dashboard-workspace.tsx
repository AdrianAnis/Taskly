"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState, type JSX } from "react";
import { PlusIcon, SearchIcon, XIcon } from "@/components/icons";
import { Logo } from "@/components/logo";
import { ProfileModal } from "@/components/profile-modal";
import { PwaInstallPrompt } from "@/components/pwa-install-prompt";
import { ClearCompletedButton } from "@/tasks/clear-completed-button";
import {
  DashboardSidebar,
  type DateFilter,
  type SidebarCounts,
  type UserProfile,
} from "@/tasks/dashboard-sidebar";
import { DEFAULT_KIND, taskKindSchema, type TaskKind, type Urgency } from "@/tasks/schema";
import { TaskList } from "@/tasks/task-list";
import { TaskModal } from "@/tasks/task-modal";
import { NO_DEADLINE_KEY, type TaskView } from "@/tasks/task-view";
import { URGENCY_LABELS } from "@/tasks/urgency-style";

type DashboardWorkspaceProps = {
  initialKind: TaskKind;
  todayLabel: string;
  activeTasks: readonly TaskView[];
  completedTasks: readonly TaskView[];
  user: UserProfile;
};

type TaskDateGroup = {
  key: string;
  heading: string;
  isOverdue: boolean;
  tasks: TaskView[];
};

function isTypingTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  return tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || target.isContentEditable;
}

function groupTaskViews(tasks: readonly TaskView[]): TaskDateGroup[] {
  const map = new Map<string, TaskDateGroup>();
  for (const task of tasks) {
    let group = map.get(task.groupKey);
    if (group === undefined) {
      group = { key: task.groupKey, heading: task.groupHeading, isOverdue: task.isOverdue, tasks: [] };
      map.set(task.groupKey, group);
    }
    group.tasks.push(task);
  }
  return [...map.values()].sort((first, second) => {
    if (first.key === NO_DEADLINE_KEY) return 1;
    if (second.key === NO_DEADLINE_KEY) return -1;
    return first.key.localeCompare(second.key);
  });
}

function matchesSearch(task: TaskView, normalizedQuery: string): boolean {
  if (normalizedQuery.length === 0) return true;
  if (task.title.toLowerCase().includes(normalizedQuery)) return true;
  if (`#${task.shortId}`.includes(normalizedQuery)) return true;
  return task.subtasks.some((subtask) => subtask.title.toLowerCase().includes(normalizedQuery));
}

function getWorkspaceHeading(kind: TaskKind, dateFilter: DateFilter): string {
  if (dateFilter === "today") return "Hari Ini";
  if (dateFilter === "upcoming") return "Mendatang";
  return kind === "aktivitas" ? "Aktivitas Aktif" : "Tugas Aktif";
}

export function DashboardWorkspace({
  initialKind,
  todayLabel,
  activeTasks,
  completedTasks,
  user,
}: DashboardWorkspaceProps): JSX.Element {
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [activeKind, setActiveKind] = useState<TaskKind>(initialKind);
  const [dateFilter, setDateFilter] = useState<DateFilter>("all");
  const [urgencyFilter, setUrgencyFilter] = useState<Urgency | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent): void {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      if (isTypingTarget(event.target)) return;
      if (event.key === "n" || event.key === "N") {
        event.preventDefault();
        setIsAddModalOpen(true);
      } else if (event.key === "/") {
        event.preventDefault();
        searchInputRef.current?.focus();
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const counts = useMemo<SidebarCounts>(() => {
    const scopeForUrgency = activeTasks.filter((task) => {
      if (dateFilter === "today") return task.isToday || task.isOverdue;
      if (dateFilter === "upcoming") return task.isUpcoming;
      return task.kind === activeKind;
    });
    return {
      tugas: activeTasks.filter((task) => task.kind === "tugas").length,
      aktivitas: activeTasks.filter((task) => task.kind === "aktivitas").length,
      today: activeTasks.filter((task) => task.isToday || task.isOverdue).length,
      upcoming: activeTasks.filter((task) => task.isUpcoming).length,
      urgency: {
        banget: scopeForUrgency.filter((task) => task.urgency === "banget").length,
        sedang: scopeForUrgency.filter((task) => task.urgency === "sedang").length,
        ringan: scopeForUrgency.filter((task) => task.urgency === "ringan").length,
      },
    };
  }, [activeTasks, activeKind, dateFilter]);

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const visibleActiveTasks = useMemo(() => {
    return activeTasks.filter((task) => {
      if (dateFilter === "today") {
        if (!task.isToday && !task.isOverdue) return false;
      } else if (dateFilter === "upcoming") {
        if (!task.isUpcoming) return false;
      } else if (task.kind !== activeKind) {
        return false;
      }
      if (urgencyFilter !== null && task.urgency !== urgencyFilter) return false;
      return matchesSearch(task, normalizedQuery);
    });
  }, [activeTasks, activeKind, dateFilter, urgencyFilter, normalizedQuery]);

  const visibleCompletedTasks = useMemo(() => {
    return completedTasks.filter((task) => {
      if (task.kind !== activeKind) return false;
      if (urgencyFilter !== null && task.urgency !== urgencyFilter) return false;
      return matchesSearch(task, normalizedQuery);
    });
  }, [completedTasks, activeKind, urgencyFilter, normalizedQuery]);

  const activeGroups = useMemo(() => groupTaskViews(visibleActiveTasks), [visibleActiveTasks]);
  const heading = getWorkspaceHeading(activeKind, dateFilter);
  const noun = activeKind === "aktivitas" ? "aktivitas" : "tugas";

  function selectKind(kind: TaskKind): void {
    setActiveKind(kind);
    setDateFilter("all");
  }

  return (
    <div className="flex min-h-dvh w-full flex-col lg:flex-row">
      <DashboardSidebar
        isCollapsed={isSidebarCollapsed}
        onToggleCollapse={() => setIsSidebarCollapsed((current) => !current)}
        activeKind={activeKind}
        dateFilter={dateFilter}
        urgencyFilter={urgencyFilter}
        counts={counts}
        user={user}
        onSelectKind={selectKind}
        onSelectDateFilter={setDateFilter}
        onToggleUrgency={(urgency) => setUrgencyFilter((current) => (current === urgency ? null : urgency))}
        onOpenAddModal={() => setIsAddModalOpen(true)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <MobileHeader
          activeKind={activeKind}
          dateFilter={dateFilter}
          counts={counts}
          user={user}
          onSelectKind={selectKind}
          onSelectDateFilter={setDateFilter}
          onOpenAddModal={() => setIsAddModalOpen(true)}
        />

        <main className="flex w-full flex-1 flex-col gap-6 px-4 pb-[calc(2.5rem+env(safe-area-inset-bottom))] pt-5 sm:px-6 lg:px-10 lg:pt-8">
          <PwaInstallPrompt />

          <header className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="flex flex-col gap-1">
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-[26px]">{heading}</h1>
                <span className="rounded-full bg-surface-muted px-2.5 py-0.5 text-xs font-medium tabular-nums text-ink-muted">
                  {visibleActiveTasks.length}
                </span>
                {urgencyFilter === null ? null : (
                  <button
                    type="button"
                    onClick={() => setUrgencyFilter(null)}
                    className="inline-flex items-center gap-1 rounded-full border border-line bg-surface-muted px-2.5 py-0.5 text-xs font-medium text-ink transition-colors hover:border-line-strong"
                  >
                    Urgensi: {URGENCY_LABELS[urgencyFilter]}
                    <XIcon className="size-3" />
                  </button>
                )}
              </div>
              <p className="text-sm text-ink-muted">{todayLabel}</p>
            </div>

            <div className="relative flex w-full items-center sm:w-64 lg:w-72">
              <SearchIcon className="pointer-events-none absolute left-3.5 size-4 text-ink-subtle" />
              <label htmlFor="workspace-search" className="sr-only">
                Cari tugas
              </label>
              <input
                ref={searchInputRef}
                id="workspace-search"
                type="search"
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                placeholder="Cari tugas..."
                className="h-11 w-full rounded-xl border border-line bg-surface pl-10 pr-10 text-sm text-ink placeholder:text-ink-subtle outline-none transition-colors focus:border-line-strong focus:ring-[3px] focus:ring-ring"
              />
              {searchQuery.length > 0 ? (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  aria-label="Hapus pencarian"
                  className="absolute right-2 flex size-7 items-center justify-center rounded-md text-ink-subtle hover:bg-surface-muted hover:text-ink"
                >
                  <XIcon className="size-3.5" />
                </button>
              ) : (
                <kbd className="pointer-events-none absolute right-3 hidden rounded-md border border-line bg-surface-muted px-1.5 py-0.5 text-[11px] font-medium text-ink-subtle sm:inline">
                  /
                </kbd>
              )}
            </div>
          </header>

          <section className="flex flex-col gap-6">
            {activeGroups.length === 0 ? (
              <TaskList
                tasks={[]}
                emptyMessage={
                  normalizedQuery.length > 0
                    ? `Tidak ada hasil untuk "${searchQuery}".`
                    : `Tidak ada ${noun} lagi.`
                }
              />
            ) : (
              activeGroups.map((group) => (
                <div key={group.key} className="flex flex-col gap-2.5">
                  <h2 className={`flex items-center gap-2 px-1 text-sm font-semibold ${group.isOverdue ? "text-danger" : "text-ink"}`}>
                    <span>{group.heading}</span>
                    <span className="rounded-full bg-surface-muted px-2 py-0.5 text-xs font-medium tabular-nums text-ink-subtle">
                      {group.tasks.length}
                    </span>
                    {group.isOverdue ? (
                      <span className="text-xs font-medium text-danger/80">Terlewat</span>
                    ) : null}
                  </h2>
                  <TaskList tasks={group.tasks} emptyMessage="" />
                </div>
              ))
            )}
          </section>

          {dateFilter === "all" && visibleCompletedTasks.length > 0 ? (
            <section className="flex flex-col gap-3 pt-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="flex items-center gap-2 px-1 text-sm font-medium text-ink-muted">
                  Selesai
                  <span className="rounded-full bg-surface-muted px-2 py-0.5 text-xs tabular-nums text-ink-subtle">
                    {visibleCompletedTasks.length}
                  </span>
                </h2>
                <ClearCompletedButton kind={activeKind} count={visibleCompletedTasks.length} noun={noun} />
              </div>
              <TaskList tasks={visibleCompletedTasks} emptyMessage="" />
            </section>
          ) : null}
        </main>
      </div>

      <TaskModal isOpen={isAddModalOpen} kind={activeKind} onClose={() => setIsAddModalOpen(false)} />
    </div>
  );
}

type MobileHeaderProps = {
  activeKind: TaskKind;
  dateFilter: DateFilter;
  counts: SidebarCounts;
  user: UserProfile;
  onSelectKind: (kind: TaskKind) => void;
  onSelectDateFilter: (filter: DateFilter) => void;
  onOpenAddModal: () => void;
};

function MobileHeader({
  activeKind,
  dateFilter,
  counts,
  user,
  onSelectKind,
  onSelectDateFilter,
  onOpenAddModal,
}: MobileHeaderProps): JSX.Element {
  return (
    <header className="sticky top-0 z-20 flex flex-col gap-3 border-b border-line bg-canvas/85 px-4 pb-3 pt-[calc(0.75rem+env(safe-area-inset-top))] backdrop-blur-xl sm:px-6 lg:hidden">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <Logo className="size-8" />
          <span className="text-[15px] font-semibold tracking-tight text-ink">Taskly</span>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenAddModal}
            className="inline-flex min-h-9 items-center gap-1.5 rounded-xl bg-accent px-3 text-xs font-medium text-on-accent transition-opacity hover:bg-accent-hover"
          >
            <PlusIcon className="size-3.5" />
            Tambah
          </button>
          <ProfileModal email={user.email} phone={user.phone} name={user.name} />
        </div>
      </div>

      <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
        {taskKindSchema.options.map((kind) => {
          const isSelected = activeKind === kind && dateFilter === "all";
          const label = kind === DEFAULT_KIND ? "Tugas" : "Aktivitas";
          const count = kind === DEFAULT_KIND ? counts.tugas : counts.aktivitas;
          return (
            <button
              key={kind}
              type="button"
              onClick={() => onSelectKind(kind)}
              className={`flex min-h-9 shrink-0 items-center gap-1.5 rounded-lg px-3 text-xs font-medium transition-colors ${
                isSelected ? "bg-surface-muted text-ink" : "text-ink-muted hover:text-ink"
              }`}
            >
              {label}
              <span className="text-[11px] tabular-nums text-ink-subtle">{count}</span>
            </button>
          );
        })}
        <button
          type="button"
          onClick={() => onSelectDateFilter(dateFilter === "today" ? "all" : "today")}
          className={`flex min-h-9 shrink-0 items-center gap-1.5 rounded-lg px-3 text-xs font-medium transition-colors ${
            dateFilter === "today" ? "bg-surface-muted text-ink" : "text-ink-muted hover:text-ink"
          }`}
        >
          Hari Ini
          {counts.today > 0 ? <span className="text-[11px] tabular-nums text-ink-subtle">{counts.today}</span> : null}
        </button>
        <button
          type="button"
          onClick={() => onSelectDateFilter(dateFilter === "upcoming" ? "all" : "upcoming")}
          className={`flex min-h-9 shrink-0 items-center gap-1.5 rounded-lg px-3 text-xs font-medium transition-colors ${
            dateFilter === "upcoming" ? "bg-surface-muted text-ink" : "text-ink-muted hover:text-ink"
          }`}
        >
          Mendatang
          {counts.upcoming > 0 ? (
            <span className="text-[11px] tabular-nums text-ink-subtle">{counts.upcoming}</span>
          ) : null}
        </button>
        <Link
          href="/finance"
          className="flex min-h-9 shrink-0 items-center gap-1.5 rounded-lg px-3 text-xs font-medium text-ink-muted transition-colors hover:text-ink"
        >
          Keuangan
        </Link>
      </div>
    </header>
  );
}
