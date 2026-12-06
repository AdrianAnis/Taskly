"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition, type JSX } from "react";
import { AppShell } from "@/components/app-shell";
import { Badge } from "@/components/badge";
import { CheckIcon, ClockIcon, RepeatIcon } from "@/components/icons";
import { payRecurringBill } from "@/finance/actions";
import { formatRupiah, getCategoryMeta, type RecurringBill } from "@/finance/schema";
import type { CategoryBreakdownItem, MonthlySummary } from "@/finance/summary";
import type { UserProfile } from "@/tasks/dashboard-sidebar";
import { DEADLINE_PREFIX, DEADLINE_TONE_CLASSES } from "@/tasks/deadline-style";
import type { TaskView } from "@/tasks/task-view";
import { URGENCY_BADGE_CLASSES, URGENCY_DOT_CLASSES, URGENCY_LABELS } from "@/tasks/urgency-style";

type OverviewWorkspaceProps = {
  todayLabel: string;
  monthKey: string;
  monthLabel: string;
  user: UserProfile;
  priorityTasks: readonly TaskView[];
  stats: {
    dueTodayCount: number;
    overdueCount: number;
    activeTugasCount: number;
    activeAktivitasCount: number;
    activeSubtaskCount: number;
  };
  financeSummary: MonthlySummary;
  topCategories: readonly CategoryBreakdownItem[];
  unpaidBills: readonly RecurringBill[];
  totalBillsCount: number;
  paidBillsCount: number;
};

export function OverviewWorkspace({
  todayLabel,
  monthKey,
  monthLabel,
  user,
  priorityTasks,
  stats,
  financeSummary,
  topCategories,
  unpaidBills,
  totalBillsCount,
  paidBillsCount,
}: OverviewWorkspaceProps): JSX.Element {
  const unpaidTotal = unpaidBills.reduce((sum, bill) => sum + bill.amount, 0);

  return (
    <AppShell activeRoute="overview" user={user}>
      <header className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex flex-col gap-0.5 sm:gap-1">
          <h1 className="text-xl font-semibold tracking-tight text-ink sm:text-[26px]">
            Halo, {user.name}
          </h1>
          <p className="text-xs text-ink-muted sm:text-sm">{todayLabel} · Ringkasan tugas & keuanganmu</p>
        </div>
        <div className="hidden items-center gap-2 sm:flex">
          <Link
            href="/calendar"
            className="inline-flex min-h-9 items-center rounded-xl border border-line bg-surface px-3.5 text-xs font-medium text-ink transition-colors hover:border-line-strong hover:bg-surface-muted"
          >
            Buka Kalender
          </Link>
          <Link
            href="/finance"
            className="inline-flex min-h-9 items-center rounded-xl bg-accent px-3.5 text-xs font-medium text-on-accent transition-colors hover:bg-accent-hover"
          >
            Buka Keuangan
          </Link>
        </div>
      </header>

      <section className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <MetricCard
          label="Deadline Hari Ini"
          value={String(stats.dueTodayCount)}
          tone={stats.overdueCount > 0 ? "text-danger" : "text-ink"}
          sublabel={
            stats.overdueCount > 0
              ? `${stats.overdueCount} item sudah terlewat`
              : "Tidak ada yang terlewat"
          }
          href="/"
        />
        <MetricCard
          label="Total Item Aktif"
          value={String(stats.activeTugasCount + stats.activeAktivitasCount)}
          tone="text-ink"
          sublabel={`${stats.activeTugasCount} tugas · ${stats.activeAktivitasCount} aktivitas · ${stats.activeSubtaskCount} sub tugas`}
          href="/"
        />
        <MetricCard
          label={`Saldo ${monthLabel}`}
          value={formatRupiah(financeSummary.balance)}
          tone={financeSummary.balance < 0 ? "text-danger" : "text-success"}
          sublabel={`Masuk ${formatRupiah(financeSummary.totalIncome)} · Keluar ${formatRupiah(financeSummary.totalExpense)}`}
          href="/finance"
        />
        <MetricCard
          label="Tagihan Rutin Bulan Ini"
          value={`${paidBillsCount}/${totalBillsCount}`}
          tone={unpaidBills.length === 0 ? "text-success" : "text-warning"}
          sublabel={
            unpaidBills.length === 0
              ? "Semua tagihan rutin lunas"
              : `Sisa belum dibayar: ${formatRupiah(unpaidTotal)}`
          }
          href="/finance"
        />
      </section>

      <div className="grid gap-4 sm:gap-6 xl:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
        <section className="flex flex-col gap-4 rounded-2xl border border-line bg-surface p-4 shadow-card sm:p-5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-semibold text-ink">Fokus & Deadline Terdekat</h2>
            <Link href="/" className="text-xs font-medium text-ink-muted transition-colors hover:text-ink">
              Lihat semua →
            </Link>
          </div>

          {priorityTasks.length === 0 ? (
            <p className="py-10 text-center text-sm text-ink-subtle">
              Semua tugas & aktivitas beres. Keren!
            </p>
          ) : (
            <ul className="flex flex-col divide-y divide-line">
              {priorityTasks.map((task) => {
                const prefix = DEADLINE_PREFIX[task.deadlineStatus];
                const doneSubtasks = task.subtasks.filter((sub) => sub.isDone).length;
                return (
                  <li key={task.id} className="flex flex-col gap-2 py-3 first:pt-1 last:pb-1 sm:flex-row sm:items-center sm:justify-between">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="rounded-md bg-surface-muted px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-wide text-ink-subtle">
                          {task.kind === "aktivitas" ? "Aktivitas" : "Tugas"}
                        </span>
                        <p className="truncate text-sm font-medium text-ink">{task.title}</p>
                      </div>
                      {task.subtasks.length > 0 ? (
                        <p className="mt-1 text-xs text-ink-subtle">
                          Sub tugas {doneSubtasks}/{task.subtasks.length}
                        </p>
                      ) : null}
                    </div>

                    <div className="flex shrink-0 flex-wrap items-center gap-2">
                      <Badge className={URGENCY_BADGE_CLASSES[task.urgency]}>
                        <span aria-hidden="true" className={`size-1.5 rounded-full ${URGENCY_DOT_CLASSES[task.urgency]}`} />
                        {URGENCY_LABELS[task.urgency]}
                      </Badge>
                      {task.deadlineLabel === null ? null : (
                        <Badge className={DEADLINE_TONE_CLASSES[task.deadlineStatus]}>
                          <ClockIcon className="size-3.5" />
                          {prefix === null ? null : <span className="font-semibold">{prefix}</span>}
                          <time>{task.deadlineLabel}</time>
                        </Badge>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <div className="flex flex-col gap-4 sm:gap-6">
          <section className="flex flex-col gap-4 rounded-2xl border border-line bg-surface p-4 shadow-card sm:p-5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <RepeatIcon className="size-4 text-ink-muted" />
                <h2 className="text-sm font-semibold text-ink">Tagihan Rutin Belum Lunas</h2>
              </div>
              <Link href="/finance" className="text-xs font-medium text-ink-muted transition-colors hover:text-ink">
                Kelola →
              </Link>
            </div>

            {unpaidBills.length === 0 ? (
              <div className="flex items-center gap-2.5 rounded-xl bg-success/10 px-3.5 py-3 text-xs font-medium text-success">
                <CheckIcon className="size-4 shrink-0" />
                <span>Semua tagihan rutin bulan {monthLabel} sudah lunas!</span>
              </div>
            ) : (
              <ul className="flex flex-col divide-y divide-line">
                {unpaidBills.map((bill) => (
                  <QuickPayBillRow key={bill.id} bill={bill} monthKey={monthKey} />
                ))}
              </ul>
            )}
          </section>

          <section className="flex flex-col gap-4 rounded-2xl border border-line bg-surface p-4 shadow-card sm:p-5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-semibold text-ink">Pengeluaran Terbesar ({monthLabel})</h2>
              <Link href="/finance" className="text-xs font-medium text-ink-muted transition-colors hover:text-ink">
                Detail grafik →
              </Link>
            </div>

            {topCategories.length === 0 ? (
              <p className="py-6 text-center text-xs text-ink-subtle">
                Belum ada pengeluaran tercatat di {monthLabel}.
              </p>
            ) : (
              <ul className="flex flex-col gap-3">
                {topCategories.map((item) => (
                  <li key={item.category} className="flex flex-col gap-1.5">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="flex min-w-0 items-center gap-2">
                        <span aria-hidden="true" className="size-2 shrink-0 rounded-full" style={{ backgroundColor: item.color }} />
                        <span className="truncate font-medium text-ink">{item.label}</span>
                      </span>
                      <span className="shrink-0 tabular-nums text-ink-muted">
                        {formatRupiah(item.amount)} ({item.percentage}%)
                      </span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-surface-muted">
                      <div
                        className="h-full rounded-full"
                        style={{ width: `${Math.max(item.percentage, 3)}%`, backgroundColor: item.color }}
                      />
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>
    </AppShell>
  );
}

type MetricCardProps = {
  label: string;
  value: string;
  tone: string;
  sublabel: string;
  href: string;
};

function MetricCard({ label, value, tone, sublabel, href }: MetricCardProps): JSX.Element {
  return (
    <Link
      href={href}
      className="flex flex-col gap-1 rounded-2xl border border-line bg-surface p-3.5 shadow-card transition-colors hover:border-line-strong sm:gap-1.5 sm:p-5"
    >
      <span className="truncate text-xs font-medium text-ink-muted">{label}</span>
      <span className={`truncate text-lg font-semibold tracking-tight tabular-nums sm:text-2xl ${tone}`}>{value}</span>
      <span className="line-clamp-2 text-[11px] text-ink-subtle sm:text-xs">{sublabel}</span>
    </Link>
  );
}

function QuickPayBillRow({ bill, monthKey }: { bill: RecurringBill; monthKey: string }): JSX.Element {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const meta = getCategoryMeta(bill.category);

  function handlePay(): void {
    startTransition(async () => {
      const result = await payRecurringBill(bill.id, monthKey);
      setError(result.ok ? null : result.error);
      if (result.ok) router.refresh();
    });
  }

  return (
    <li className={`flex items-center justify-between gap-2 py-2.5 first:pt-0 last:pb-0 ${isPending ? "opacity-60" : ""}`}>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium text-ink">{bill.title}</p>
        <p className="text-xs text-ink-subtle">
          {meta.label} · Tgl {bill.due_day}
        </p>
        {error === null ? null : (
          <p role="alert" className="text-xs text-danger">
            {error}
          </p>
        )}
      </div>
      <div className="flex shrink-0 items-center gap-2">
        <span className="text-xs font-semibold tabular-nums text-ink">{formatRupiah(bill.amount)}</span>
        <button
          type="button"
          onClick={handlePay}
          disabled={isPending}
          className="inline-flex min-h-8 items-center rounded-lg border border-line bg-surface-muted px-2.5 text-xs font-medium text-ink transition-colors hover:border-line-strong disabled:opacity-50"
        >
          {isPending ? "..." : "Bayar"}
        </button>
      </div>
    </li>
  );
}
