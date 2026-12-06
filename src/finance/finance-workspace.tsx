"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState, useTransition, type JSX } from "react";
import { Button } from "@/components/button";
import {
  CheckSquareIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  ChevronsLeftIcon,
  ClockIcon,
  PlusIcon,
  TrashIcon,
  WalletIcon,
} from "@/components/icons";
import { Logo } from "@/components/logo";
import { ProfileModal } from "@/components/profile-modal";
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
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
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
    <div className="flex min-h-dvh w-full flex-col lg:flex-row">
      <FinanceSidebar
        isCollapsed={isSidebarCollapsed}
        onToggleCollapse={() => setIsSidebarCollapsed((current) => !current)}
        user={user}
        onOpenModal={() => setIsModalOpen(true)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <FinanceMobileHeader user={user} onOpenModal={() => setIsModalOpen(true)} />

        <main className="flex w-full flex-1 flex-col gap-6 px-4 pb-[calc(2.5rem+env(safe-area-inset-bottom))] pt-5 sm:px-6 lg:px-10 lg:pt-8">
          <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-col gap-1">
              <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-[26px]">Keuangan</h1>
              <p className="text-sm text-ink-muted">Ringkasan pemasukan, pengeluaran, dan tagihan rutin bulanan</p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <div className="flex items-center gap-1 rounded-xl border border-line bg-surface p-1">
                <button
                  type="button"
                  onClick={() => setMonthKey((current) => shiftMonthKey(current, -1))}
                  aria-label="Bulan sebelumnya"
                  className="flex size-9 items-center justify-center rounded-lg text-ink-muted transition-colors hover:bg-surface-muted hover:text-ink"
                >
                  <ChevronLeftIcon className="size-4" />
                </button>
                <span className="min-w-36 px-2 text-center text-sm font-medium text-ink">
                  {formatMonthLabel(monthKey)}
                </span>
                <button
                  type="button"
                  onClick={() => setMonthKey((current) => shiftMonthKey(current, 1))}
                  aria-label="Bulan berikutnya"
                  className="flex size-9 items-center justify-center rounded-lg text-ink-muted transition-colors hover:bg-surface-muted hover:text-ink"
                >
                  <ChevronRightIcon className="size-4" />
                </button>
              </div>
              <Button onClick={() => setIsModalOpen(true)} className="hidden sm:inline-flex">
                <PlusIcon className="size-4" />
                Catat Transaksi
              </Button>
            </div>
          </header>

          <section className="grid gap-4 sm:grid-cols-3">
            <SummaryCard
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
              label="Total Pemasukan"
              value={formatRupiah(summary.totalIncome)}
              tone="text-success"
              sublabel={`${monthlyTransactions.filter((tx) => tx.type === "income").length} transaksi masuk`}
            />
            <SummaryCard
              label="Total Pengeluaran"
              value={formatRupiah(summary.totalExpense)}
              tone="text-danger"
              sublabel={`${monthlyTransactions.filter((tx) => tx.type === "expense").length} transaksi keluar`}
            />
          </section>

          <div className="grid gap-6 xl:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
            <CategoryChart items={breakdown} totalExpense={summary.totalExpense} />
            <RecurringBillsPanel bills={bills} paidBillIds={paidBillIds} monthKey={monthKey} />
          </div>

          <section className="flex flex-col gap-3 rounded-2xl border border-line bg-surface p-5 shadow-card">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <h2 className="text-sm font-semibold text-ink">Riwayat Transaksi</h2>
                <span className="rounded-full bg-surface-muted px-2 py-0.5 text-xs tabular-nums text-ink-subtle">
                  {visibleTransactions.length}
                </span>
              </div>
              <div className="flex items-center gap-1 rounded-xl border border-line bg-surface-muted p-1">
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
                    className={`min-h-8 rounded-lg px-3 text-xs font-medium transition-colors ${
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
        </main>
      </div>

      <TransactionModal isOpen={isModalOpen} defaultDate={todayDateKey} onClose={() => setIsModalOpen(false)} />
    </div>
  );
}

type SummaryCardProps = {
  label: string;
  value: string;
  tone: string;
  sublabel: string;
};

function SummaryCard({ label, value, tone, sublabel }: SummaryCardProps): JSX.Element {
  return (
    <div className="flex flex-col gap-1.5 rounded-2xl border border-line bg-surface p-5 shadow-card">
      <span className="text-xs font-medium text-ink-muted">{label}</span>
      <span className={`text-2xl font-semibold tracking-tight tabular-nums ${tone}`}>{value}</span>
      <span className="text-xs text-ink-subtle">{sublabel}</span>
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

type FinanceSidebarProps = {
  isCollapsed: boolean;
  onToggleCollapse: () => void;
  user: UserProfile;
  onOpenModal: () => void;
};

function FinanceSidebar({ isCollapsed, onToggleCollapse, user, onOpenModal }: FinanceSidebarProps): JSX.Element {
  return (
    <aside
      aria-label="Navigasi utama"
      className={`sticky top-0 hidden h-dvh shrink-0 flex-col border-r border-line bg-surface/70 transition-[width] duration-200 lg:flex ${
        isCollapsed ? "w-[72px] px-2.5 py-4" : "w-64 px-3.5 py-4"
      }`}
    >
      <div className={`mb-4 flex items-center ${isCollapsed ? "justify-center gap-1" : "justify-between px-1"}`}>
        <Link href="/" className="flex items-center gap-2.5">
          <Logo className="size-7 shrink-0" />
          {isCollapsed ? null : <span className="text-[15px] font-semibold tracking-tight text-ink">Taskly</span>}
        </Link>
        <button
          type="button"
          onClick={onToggleCollapse}
          aria-label={isCollapsed ? "Perluas sidebar" : "Ciutkan sidebar"}
          className="flex size-8 items-center justify-center rounded-lg text-ink-subtle transition-colors hover:bg-surface-muted hover:text-ink"
        >
          <ChevronsLeftIcon className={`size-4 transition-transform duration-200 ${isCollapsed ? "rotate-180" : ""}`} />
        </button>
      </div>

      <button
        type="button"
        onClick={onOpenModal}
        title={isCollapsed ? "Catat Transaksi (N)" : undefined}
        className={`mb-5 flex min-h-11 items-center rounded-xl bg-accent text-sm font-medium text-on-accent transition-all hover:bg-accent-hover active:scale-[0.98] ${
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

      <nav className="flex flex-1 flex-col gap-1">
        <Link
          href="/"
          title={isCollapsed ? "Tugas" : undefined}
          className={`flex min-h-10 items-center gap-2.5 rounded-xl text-sm font-medium text-ink-muted transition-colors hover:bg-surface-muted/60 hover:text-ink ${
            isCollapsed ? "justify-center px-0" : "px-3"
          }`}
        >
          <CheckSquareIcon className="size-4 shrink-0" />
          {isCollapsed ? null : <span>Tugas</span>}
        </Link>
        <Link
          href="/?tab=aktivitas"
          title={isCollapsed ? "Aktivitas" : undefined}
          className={`flex min-h-10 items-center gap-2.5 rounded-xl text-sm font-medium text-ink-muted transition-colors hover:bg-surface-muted/60 hover:text-ink ${
            isCollapsed ? "justify-center px-0" : "px-3"
          }`}
        >
          <ClockIcon className="size-4 shrink-0" />
          {isCollapsed ? null : <span>Aktivitas</span>}
        </Link>
        <Link
          href="/finance"
          aria-current="page"
          title={isCollapsed ? "Keuangan" : undefined}
          className={`relative flex min-h-10 items-center gap-2.5 rounded-xl bg-surface-muted text-sm font-medium text-ink ${
            isCollapsed ? "justify-center px-0" : "px-3"
          }`}
        >
          <span aria-hidden="true" className="absolute left-0 top-2 bottom-2 w-0.5 rounded-full bg-accent" />
          <WalletIcon className="size-4 shrink-0" />
          {isCollapsed ? null : <span>Keuangan</span>}
        </Link>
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

function FinanceMobileHeader({ user, onOpenModal }: { user: UserProfile; onOpenModal: () => void }): JSX.Element {
  return (
    <header className="sticky top-0 z-20 flex flex-col gap-3 border-b border-line bg-canvas/85 px-4 pb-3 pt-[calc(0.75rem+env(safe-area-inset-top))] backdrop-blur-xl sm:px-6 lg:hidden">
      <div className="flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2.5">
          <Logo className="size-8" />
          <span className="text-[15px] font-semibold tracking-tight text-ink">Taskly</span>
        </Link>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenModal}
            className="inline-flex min-h-9 items-center gap-1.5 rounded-xl bg-accent px-3 text-xs font-medium text-on-accent"
          >
            <PlusIcon className="size-3.5" />
            Catat
          </button>
          <ProfileModal email={user.email} phone={user.phone} name={user.name} />
        </div>
      </div>

      <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
        <Link href="/" className="flex min-h-9 shrink-0 items-center rounded-lg px-3 text-xs font-medium text-ink-muted hover:text-ink">
          Tugas
        </Link>
        <Link href="/?tab=aktivitas" className="flex min-h-9 shrink-0 items-center rounded-lg px-3 text-xs font-medium text-ink-muted hover:text-ink">
          Aktivitas
        </Link>
        <Link href="/finance" aria-current="page" className="flex min-h-9 shrink-0 items-center rounded-lg bg-surface-muted px-3 text-xs font-medium text-ink">
          Keuangan
        </Link>
      </div>
    </header>
  );
}
