import type { JSX } from "react";
import Link from "next/link";
import { now } from "@/lib/time";
import { groupSubtasksByTask } from "@/subtasks/group-by-task";
import { listSubtasks } from "@/subtasks/queries";
import { createTask } from "@/tasks/actions";
import { listTasks } from "@/tasks/queries";
import { groupTasksByDate } from "@/tasks/group";
import { DEFAULT_KIND, taskKindSchema, type TaskKind } from "@/tasks/schema";
import { sortTasks } from "@/tasks/sort";
import { ClearCompletedButton } from "@/tasks/clear-completed-button";
import { TaskForm } from "@/tasks/task-form";
import { PwaInstallPrompt } from "@/components/pwa-install-prompt";
import { TaskList } from "@/tasks/task-list";
import { toTaskView } from "@/tasks/task-view";

export const instant = false;

type DashboardPageProps = {
  searchParams: Promise<{ tab?: string }>;
};

const KIND_COPY: Record<
  TaskKind,
  { tabLabel: string; addHeading: string; titleLabel: string; placeholder: string; activeHeading: string; emptyActive: string; emptyDone: string }
> = {
  tugas: {
    tabLabel: "Tugas",
    addHeading: "Tambah Tugas",
    titleLabel: "Nama tugas",
    placeholder: "Tambah tugas, mis. Laprak basdat",
    activeHeading: "Tugas Aktif",
    emptyActive: "Tidak ada tugas aktif. Keren!",
    emptyDone: "Belum ada tugas selesai.",
  },
  aktivitas: {
    tabLabel: "Aktivitas",
    addHeading: "Tambah Aktivitas",
    titleLabel: "Nama aktivitas",
    placeholder: "Tambah aktivitas, mis. Senin bersihkan kamar",
    activeHeading: "Aktivitas Aktif",
    emptyActive: "Tidak ada aktivitas aktif.",
    emptyDone: "Belum ada aktivitas selesai.",
  },
};

function SectionHeading({ title, count }: { title: string; count: number }): JSX.Element {
  return (
    <h2 className="flex items-center gap-2 px-1 text-sm font-medium text-ink-muted">
      {title}
      <span className="rounded-full bg-surface-muted px-2 py-0.5 text-xs tabular-nums text-ink-subtle">{count}</span>
    </h2>
  );
}

function KindTabs({ activeKind }: { activeKind: TaskKind }): JSX.Element {
  return (
    <nav aria-label="Jenis daftar" className="grid grid-cols-2 gap-1 rounded-xl border border-line bg-surface-muted p-1">
      {taskKindSchema.options.map((kind) => (
        <Link
          key={kind}
          href={kind === DEFAULT_KIND ? "/" : `/?tab=${kind}`}
          aria-current={kind === activeKind ? "page" : undefined}
          className={`flex min-h-11 items-center justify-center rounded-lg text-sm font-medium outline-none transition-colors focus-visible:ring-[3px] focus-visible:ring-ring ${
            kind === activeKind ? "bg-surface text-ink shadow-card" : "text-ink-muted hover:text-ink"
          }`}
        >
          {KIND_COPY[kind].tabLabel}
        </Link>
      ))}
    </nav>
  );
}

export default async function DashboardPage({ searchParams }: DashboardPageProps): Promise<JSX.Element> {
  const { tab } = await searchParams;
  const parsedKind = taskKindSchema.safeParse(tab);
  const kind = parsedKind.success ? parsedKind.data : DEFAULT_KIND;
  const copy = KIND_COPY[kind];

  const [todoList, doneList, subtaskList] = await Promise.all([listTasks("todo", kind), listTasks("done", kind), listSubtasks()]);
  const currentTime = now();
  const subtasksByTask = groupSubtasksByTask(subtaskList);

  const activeGroups = groupTasksByDate(todoList, currentTime, subtasksByTask);
  const completedTasks = sortTasks(doneList).map((task) => toTaskView(task, currentTime, subtasksByTask.get(task.id)));

  return (
    <div className="flex flex-col gap-6 lg:grid lg:grid-cols-[360px_minmax(0,1fr)] lg:items-start lg:gap-10">
      <div className="flex flex-col gap-6 lg:sticky lg:top-24">
      <PwaInstallPrompt />
      <KindTabs activeKind={kind} />
      <section>
        <h2 className="sr-only">{copy.addHeading}</h2>
        <div className="rounded-2xl border border-line bg-surface p-4 shadow-card sm:p-5">
          <TaskForm
            key={kind}
            idPrefix="add"
            submitLabel="Tambah"
            titleLabel={copy.titleLabel}
            titlePlaceholder={copy.placeholder}
            hiddenFields={{ kind }}
            onSubmit={createTask}
          />
        </div>
      </section>
      </div>

      <div className="flex min-w-0 flex-col gap-8 sm:gap-10">
      <section className="flex flex-col gap-6">
        <SectionHeading title={copy.activeHeading} count={todoList.length} />
        {activeGroups.length === 0 ? (
          <TaskList tasks={[]} emptyMessage={copy.emptyActive} />
        ) : (
          activeGroups.map((group) => (
            <div key={group.key} className="flex flex-col gap-2.5">
              <h3 className={`px-1 text-sm font-semibold ${group.isOverdue ? "text-danger" : "text-ink"}`}>
                {group.heading}
                {group.isOverdue ? <span className="ml-2 text-xs font-medium text-danger/80">Terlewat</span> : null}
              </h3>
              <TaskList tasks={group.tasks} emptyMessage="" />
            </div>
          ))
        )}
      </section>

      {completedTasks.length > 0 ? (
        <section className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <SectionHeading title="Selesai" count={completedTasks.length} />
            <ClearCompletedButton kind={kind} count={completedTasks.length} noun={copy.tabLabel.toLowerCase()} />
          </div>
          <TaskList tasks={completedTasks} emptyMessage={copy.emptyDone} />
        </section>
      ) : null}
      </div>
    </div>
  );
}