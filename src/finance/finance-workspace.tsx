"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState, useTransition, type JSX } from "react";
import { AppShell } from "@/components/app-shell";
import { Button } from "@/components/button";
import { ChevronLeftIcon, ChevronRightIcon, PlusIcon, TrashIcon } from "@/components/icons";
import { deleteTransaction } from "@/finance/actions";
import { CategoryChart } from "@/finance/category-chart";
import { RecurringBillsPanel } from "@/finance/recurring-bills-panel";
import {
  formatRupiah,
  getCategoryMeta,
  type FinanceTransaction,
  type FinanceType,
  type RecurringBill,
} from "@/finance/schema";
import {
  computeCategoryBreakdown,
  computeMonthlySummary,
  filterTransactionsByMonth,
  formatMonthLabel,
  formatOccurredDate,
  shiftMonthKey,
} from "@/finance/summary";
import { TransactionModal } from "@/finance/transaction-modal";
import type { UserProfile } from "@/tasks/dashboard-sidebar";

type FinanceWorkspaceProps = {
  initialMonthKey: string;
  todayDateKey: string;
  transactions: readonly FinanceTransaction[];
  bills: readonly RecurringBill[];
  user: UserProfile;
};

type TypeFilter = "all" | FinanceType;

function isTypingTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  return tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || target.isContentEditable;
}

export function FinanceWorkspace({
  initialMonthKey,
  todayDateKey,
  transactions,
  bills,
  user,
}: FinanceWorkspaceProps): JSX.Element {
  const [monthKey, setMonthKey] = useState(initialMonthKey);
  const [typeFilter, setTypeFilter] = useState<TypeFilter>("all");
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent): void {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      if (isTypingTarget(event.target)) return;
      if (event.key === "n" || event.key === "N") {
        event.preventDefault();
        setIsModalOpen(true);
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const monthlyTransactions = useMemo(
    () => filterTransactionsByMonth(transactions, monthKey),
    [transactions, monthKey],
  );
  const summary = useMemo(() => computeMonthlySummary(monthlyTransactions), [monthlyTransactions]);
  const breakdown = useMemo(() => computeCategoryBreakdown(monthlyTransactions), [monthlyTransactions]);

  const paidBillIds = useMemo(() => {
    const ids = new Set<string>();
    for (const tx of monthlyTransactions) {
      if (tx.recurring_bill_id !== null) ids.add(tx.recurring_bill_id);
    }
    return ids;
  }, [monthlyTransactions]);

  const unpaidRecurringTotal = useMemo(
    () => bills.filter((bill) => !paidBillIds.has(bill.id)).reduce((sum, bill) => sum + bill.amount, 0),
    [bills, paidBillIds],
  );

  const visibleTransactions = useMemo(() => {
    if (typeFilter === "all") return monthlyTransactions;
    return monthlyTransactions.filter((tx) => tx.type === typeFilter);
  }, [monthlyTransactions, typeFilter]);

  return (
    <>
      <AppShell
        activeRoute="finance"
        user={user}
        sidebarAction={(isCollapsed) => (
          <button
            type="button"
            onClick={() => setIsModalOpen(true)}
            title={isCollapsed ? "Catat Transaksi (N)" : undefined}
            className={`flex min-h-11 w-full items-center rounded-xl bg-accent text-sm font-medium text-on-accent transition-all hover:bg-accent-hover active:scale-[0.98] ${
              isCollapsed ? "justify-center px-0" : "justify-between px-3.5"
            }`}
          >
            <span className="flex items-center gap-2">
              <PlusIcon className="size-4" />
              {isCollapsed ? null : <span>Catat Transaksi</span>}
            </span>
            {isCollapsed ? null : (
              <kbd className="rounded-md bg-on-accent/12 px-1.5 py-0.5 text-[11px] font-semibold text-on-accent/80">N</kbd>
            )}
          </button>
        )}
      >
          <header className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
            <div className="flex flex-col gap-0.5 sm:gap-1">
              <h1 className="text-xl font-semibold tracking-tight text-ink sm:text-[26px]">Keuangan</h1>
              <p className="text-xs text-ink-muted sm:text-sm">Ringkasan pemasukan, pengeluaran, dan tagihan rutin bulanan</p>
            </div>

            <div className="flex w-full shrink-0 items-center gap-2 sm:w-auto sm:gap-2.5">
              <div className="flex min-w-0 flex-1 items-center justify-between gap-1 rounded-xl border border-line bg-surface p-1 sm:flex-initial">
                <button
                  type="button"
                  onClick={() => setMonthKey((current) => shiftMonthKey(current, -1))}
                  aria-label="Bulan sebelumnya"
                  className="flex size-9 shrink-0 items-center justify-center rounded-lg text-ink-muted transition-colors hover:bg-surface-muted hover:text-ink"
                >
                  <ChevronLeftIcon className="size-4" />
                </button>
                <span className="truncate whitespace-nowrap px-1.5 text-center text-sm font-medium text-ink sm:min-w-32 sm:px-2">
                  {formatMonthLabel(monthKey)}
                </span>
                <button
                  type="button"
                  onClick={() => setMonthKey((current) => shiftMonthKey(current, 1))}
                  aria-label="Bulan berikutnya"
                  className="flex size-9 shrink-0 items-center justify-center rounded-lg text-ink-muted transition-colors hover:bg-surface-muted hover:text-ink"
                >
                  <ChevronRightIcon className="size-4" />
                </button>
              </div>
              <Button onClick={() => setIsModalOpen(true)} className="shrink-0 whitespace-nowrap px-3 sm:px-4 lg:hidden">
                <PlusIcon className="size-4" />
                <span className="sm:hidden">Catat</span>
                <span className="hidden sm:inline">Catat Transaksi</span>
              </Button>
            </div>
          </header>

          <section className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4">
            <SummaryCard
              className="col-span-2 sm:col-span-1"
              label="Saldo Bulan Ini"
              value={formatRupiah(summary.balance)}
              tone={summary.balance < 0 ? "text-danger" : "text-ink"}
              sublabel={
                unpaidRecurringTotal > 0
                  ? `Sisa tagihan rutin belum lunas: ${formatRupiah(unpaidRecurringTotal)}`
                  : "Semua tagihan rutin bulan ini lunas"
              }
            />
            <SummaryCard
              label="Pemasukan"
              value={formatRupiah(summary.totalIncome)}
              tone="text-success"
              sublabel={`${monthlyTransactions.filter((tx) => tx.type === "income").length} transaksi masuk`}
            />
            <SummaryCard
              label="Pengeluaran"
              value={formatRupiah(summary.totalExpense)}
              tone="text-danger"
              sublabel={`${monthlyTransactions.filter((tx) => tx.type === "expense").length} transaksi keluar`}
            />
          </section>

          <div className="grid gap-4 sm:gap-6 xl:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
            <CategoryChart items={breakdown} totalExpense={summary.totalExpense} />
            <RecurringBillsPanel bills={bills} paidBillIds={paidBillIds} monthKey={monthKey} />
          </div>

          <section className="flex flex-col gap-3 rounded-2xl border border-line bg-surface p-4 shadow-card sm:p-5">
            <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-2">
                <h2 className="text-sm font-semibold text-ink">Riwayat Transaksi</h2>
                <span className="rounded-full bg-surface-muted px-2 py-0.5 text-xs tabular-nums text-ink-subtle">
                  {visibleTransactions.length}
                </span>
              </div>
              <div className="grid w-full grid-cols-3 gap-1 rounded-xl border border-line bg-surface-muted p-1 sm:flex sm:w-auto sm:items-center">
                {(
                  [
                    { key: "all", label: "Semua" },
                    { key: "expense", label: "Pengeluaran" },
                    { key: "income", label: "Pemasukan" },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setTypeFilter(tab.key)}
                    className={`min-h-8 rounded-lg px-2 text-xs font-medium transition-colors sm:px-3 ${
                      typeFilter === tab.key ? "bg-surface text-ink shadow-card" : "text-ink-muted hover:text-ink"
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            {visibleTransactions.length === 0 ? (
              <p className="py-10 text-center text-sm text-ink-subtle">
                Belum ada transaksi di {formatMonthLabel(monthKey)}.
              </p>
            ) : (
              <ul className="flex flex-col divide-y divide-line">
                {visibleTransactions.map((tx) => (
                  <TransactionRow key={tx.id} transaction={tx} />
                ))}
              </ul>
            )}
          </section>
      </AppShell>

      <TransactionModal isOpen={isModalOpen} defaultDate={todayDateKey} onClose={() => setIsModalOpen(false)} />
    </>
  );
}

type SummaryCardProps = {
  label: string;
  value: string;
  tone: string;
  sublabel: string;
  className?: string;
};

function SummaryCard({ label, value, tone, sublabel, className = "" }: SummaryCardProps): JSX.Element {
  return (
    <div className={`flex flex-col gap-1 rounded-2xl border border-line bg-surface p-3.5 shadow-card sm:gap-1.5 sm:p-5 ${className}`}>
      <span className="text-xs font-medium text-ink-muted">{label}</span>
      <span className={`truncate text-lg font-semibold tracking-tight tabular-nums sm:text-2xl ${tone}`}>{value}</span>
      <span className="text-[11px] text-ink-subtle sm:text-xs">{sublabel}</span>
    </div>
  );
}

function TransactionRow({ transaction }: { transaction: FinanceTransaction }): JSX.Element {
  const router = useRouter();
  const [isConfirming, setIsConfirming] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const meta = getCategoryMeta(transaction.category);
  const isIncome = transaction.type === "income";

  function handleDelete(): void {
    startTransition(async () => {
      const result = await deleteTransaction(transaction.id);
      setError(result.ok ? null : result.error);
      if (result.ok) router.refresh();
    });
  }

  return (
    <li className={`flex flex-wrap items-center justify-between gap-3 py-3 first:pt-1 last:pb-1 ${isPending ? "opacity-60" : ""}`}>
      <div className="flex min-w-0 flex-1 items-center gap-3">
        <span aria-hidden="true" className="size-2.5 shrink-0 rounded-full" style={{ backgroundColor: meta.color }} />
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium text-ink">{transaction.title}</p>
          <p className="text-xs text-ink-subtle">
            {meta.label} · {formatOccurredDate(transaction.occurred_on)}
          </p>
          {error === null ? null : (
            <p role="alert" className="text-xs text-danger">
              {error}
            </p>
          )}
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-2">
        <span className={`text-sm font-semibold tabular-nums ${isIncome ? "text-success" : "text-ink"}`}>
          {isIncome ? "+" : "-"}
          {formatRupiah(transaction.amount)}
        </span>
        {isConfirming ? (
          <div className="flex items-center gap-1">
            <Button variant="ghost" onClick={() => setIsConfirming(false)} disabled={isPending} className="min-h-8 px-2 text-xs">
              Batal
            </Button>
            <Button variant="danger" onClick={handleDelete} isLoading={isPending} className="min-h-8 px-2.5 text-xs">
              Hapus
            </Button>
          </div>
        ) : (
          <Button
            variant="ghost"
            size="icon"
            aria-label={`Hapus transaksi: ${transaction.title}`}
            onClick={() => setIsConfirming(true)}
            disabled={isPending}
            className="min-h-8 min-w-8 hover:text-danger"
          >
            <TrashIcon className="size-3.5" />
          </Button>
        )}
      </div>
    </li>
  );
}
