"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState, useTransition, type JSX } from "react";
import { AppShell } from "@/components/app-shell";
import { Button } from "@/components/button";
import {
  CheckIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  DownloadIcon,
  PencilIcon,
  PlusIcon,
  SearchIcon,
  TrashIcon,
  XIcon,
} from "@/components/icons";
import { Select } from "@/components/select";
import { deleteTransaction, deleteTransactions } from "@/finance/actions";
import { CategoryChart } from "@/finance/category-chart";
import { downloadTransactionsCsv } from "@/finance/export-csv";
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
type BulkDeleteMode = "idle" | "menu" | "select" | "confirm";
type PendingBulkDelete = { label: string; ids: string[] };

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
  const router = useRouter();
  const [monthKey, setMonthKey] = useState(initialMonthKey);
  const [typeFilter, setTypeFilter] = useState<TypeFilter>("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState<FinanceTransaction | null>(null);
  const [deleteMode, setDeleteMode] = useState<BulkDeleteMode>("idle");
  const [selectedIds, setSelectedIds] = useState<ReadonlySet<string>>(() => new Set());
  const [pendingBulk, setPendingBulk] = useState<PendingBulkDelete | null>(null);
  const [bulkError, setBulkError] = useState<string | null>(null);
  const [isBulkPending, startBulkTransition] = useTransition();

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent): void {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      if (isTypingTarget(event.target)) return;
      if (event.key === "n" || event.key === "N") {
        event.preventDefault();
        setEditingTransaction(null);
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

  const availableCategories = useMemo(() => {
    const keys = new Set<string>();
    for (const tx of monthlyTransactions) {
      if (typeFilter !== "all" && tx.type !== typeFilter) continue;
      keys.add(tx.category);
    }
    return [...keys]
      .map((key) => ({ key, label: getCategoryMeta(key).label }))
      .sort((first, second) => first.label.localeCompare(second.label));
  }, [monthlyTransactions, typeFilter]);

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const visibleTransactions = useMemo(() => {
    return monthlyTransactions.filter((tx) => {
      if (typeFilter !== "all" && tx.type !== typeFilter) return false;
      if (categoryFilter !== "all" && tx.category !== categoryFilter) return false;
      if (normalizedQuery.length > 0) {
        const titleMatch = tx.title.toLowerCase().includes(normalizedQuery);
        const categoryMatch = getCategoryMeta(tx.category).label.toLowerCase().includes(normalizedQuery);
        if (!titleMatch && !categoryMatch) return false;
      }
      return true;
    });
  }, [monthlyTransactions, typeFilter, categoryFilter, normalizedQuery]);

  const expenseIds = useMemo(
    () => monthlyTransactions.filter((tx) => tx.type === "expense").map((tx) => tx.id),
    [monthlyTransactions],
  );
  const incomeIds = useMemo(
    () => monthlyTransactions.filter((tx) => tx.type === "income").map((tx) => tx.id),
    [monthlyTransactions],
  );
  const allMonthIds = useMemo(() => monthlyTransactions.map((tx) => tx.id), [monthlyTransactions]);

  function resetBulkDelete(): void {
    setDeleteMode("idle");
    setSelectedIds(new Set());
    setPendingBulk(null);
    setBulkError(null);
  }

  function toggleSelectId(id: string): void {
    setSelectedIds((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function toggleSelectAllVisible(): void {
    const visibleIds = visibleTransactions.map((tx) => tx.id);
    const isAllSelected = visibleIds.length > 0 && visibleIds.every((id) => selectedIds.has(id));
    setSelectedIds(isAllSelected ? new Set() : new Set(visibleIds));
  }

  function requestBulkConfirm(label: string, ids: string[]): void {
    if (ids.length === 0) return;
    setBulkError(null);
    setPendingBulk({ label, ids });
    setDeleteMode("confirm");
  }

  function executeBulkDelete(): void {
    if (pendingBulk === null) return;
    startBulkTransition(async () => {
      const result = await deleteTransactions(pendingBulk.ids);
      if (!result.ok) {
        setBulkError(result.error);
        return;
      }
      resetBulkDelete();
      router.refresh();
    });
  }

  return (
    <>
      <AppShell
        activeRoute="finance"
        user={user}
        sidebarAction={(isCollapsed) => (
          <button
            type="button"
            onClick={() => {
              setEditingTransaction(null);
              setIsModalOpen(true);
            }}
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
              <Button
                onClick={() => {
                  setEditingTransaction(null);
                  setIsModalOpen(true);
                }}
                className="shrink-0 whitespace-nowrap px-3 sm:px-4 lg:hidden"
              >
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
              <div className="flex items-center justify-between gap-2 sm:justify-start">
                <div className="flex items-center gap-2">
                  <h2 className="text-sm font-semibold text-ink">Riwayat Transaksi</h2>
                  <span className="rounded-full bg-surface-muted px-2 py-0.5 text-xs tabular-nums text-ink-subtle">
                    {visibleTransactions.length}
                  </span>
                </div>
                {monthlyTransactions.length > 0 ? (
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      disabled={visibleTransactions.length === 0}
                      onClick={() => downloadTransactionsCsv(visibleTransactions, monthKey)}
                      className="inline-flex min-h-8 items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium text-ink-muted transition-colors hover:bg-surface-muted hover:text-ink disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <DownloadIcon className="size-3.5" />
                      CSV
                    </button>
                    <button
                      type="button"
                      onClick={() => (deleteMode === "idle" ? setDeleteMode("menu") : resetBulkDelete())}
                      className={`inline-flex min-h-8 items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium transition-colors ${
                        deleteMode === "idle"
                          ? "text-ink-muted hover:bg-surface-muted hover:text-danger"
                          : "bg-danger-soft text-danger"
                      }`}
                    >
                      <TrashIcon className="size-3.5" />
                      {deleteMode === "idle" ? "Hapus" : "Tutup"}
                    </button>
                  </div>
                ) : null}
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
                    onClick={() => {
                      setTypeFilter(tab.key);
                      setCategoryFilter("all");
                    }}
                    className={`min-h-8 rounded-lg px-2 text-xs font-medium transition-colors sm:px-3 ${
                      typeFilter === tab.key ? "bg-surface text-ink shadow-card" : "text-ink-muted hover:text-ink"
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            {monthlyTransactions.length > 0 ? (
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                <div className="relative flex min-w-0 flex-1 items-center">
                  <SearchIcon className="pointer-events-none absolute left-3 size-4 text-ink-subtle" />
                  <label htmlFor="finance-search" className="sr-only">
                    Cari transaksi
                  </label>
                  <input
                    id="finance-search"
                    type="search"
                    value={searchQuery}
                    onChange={(event) => setSearchQuery(event.target.value)}
                    placeholder="Cari transaksi..."
                    className="h-10 w-full rounded-xl border border-line bg-surface-muted pl-9 pr-9 text-xs text-ink placeholder:text-ink-subtle outline-none transition-colors focus:border-line-strong focus:ring-[3px] focus:ring-ring"
                  />
                  {searchQuery.length > 0 ? (
                    <button
                      type="button"
                      onClick={() => setSearchQuery("")}
                      aria-label="Hapus pencarian"
                      className="absolute right-2 flex size-6 items-center justify-center rounded-md text-ink-subtle hover:bg-surface hover:text-ink"
                    >
                      <XIcon className="size-3.5" />
                    </button>
                  ) : null}
                </div>
                <div className="flex items-center gap-2">
                  <label htmlFor="finance-category-filter" className="sr-only">
                    Filter kategori
                  </label>
                  <Select
                    id="finance-category-filter"
                    value={categoryFilter}
                    onChange={(event) => setCategoryFilter(event.target.value)}
                    wrapperClassName="w-full sm:w-52"
                    className="h-10 text-xs font-medium"
                  >
                    <option value="all">Semua Kategori</option>
                    {availableCategories.map((category) => (
                      <option key={category.key} value={category.key}>
                        {category.label}
                      </option>
                    ))}
                  </Select>
                </div>
              </div>
            ) : null}

            {deleteMode === "menu" ? (
              <div className="animate-enter flex flex-wrap items-center gap-2 rounded-xl border border-line bg-surface-muted/50 p-3">
                <span className="w-full text-xs font-medium text-ink-muted sm:w-auto">Pilih yang mau dihapus:</span>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedIds(new Set());
                    setDeleteMode("select");
                  }}
                  className="min-h-8 rounded-lg border border-line bg-surface px-3 text-xs font-medium text-ink transition-colors hover:border-line-strong"
                >
                  Pilih manual
                </button>
                {expenseIds.length > 0 ? (
                  <button
                    type="button"
                    onClick={() => requestBulkConfirm(`semua pengeluaran (${expenseIds.length})`, expenseIds)}
                    className="min-h-8 rounded-lg border border-line bg-surface px-3 text-xs font-medium text-ink transition-colors hover:border-danger/50 hover:text-danger"
                  >
                    Pengeluaran ({expenseIds.length})
                  </button>
                ) : null}
                {incomeIds.length > 0 ? (
                  <button
                    type="button"
                    onClick={() => requestBulkConfirm(`semua pemasukan (${incomeIds.length})`, incomeIds)}
                    className="min-h-8 rounded-lg border border-line bg-surface px-3 text-xs font-medium text-ink transition-colors hover:border-danger/50 hover:text-danger"
                  >
                    Pemasukan ({incomeIds.length})
                  </button>
                ) : null}
                <button
                  type="button"
                  onClick={() => requestBulkConfirm(`semua transaksi bulan ini (${allMonthIds.length})`, allMonthIds)}
                  className="min-h-8 rounded-lg bg-danger-soft px-3 text-xs font-medium text-danger transition-colors hover:bg-danger hover:text-on-accent"
                >
                  Semua bulan ini ({allMonthIds.length})
                </button>
              </div>
            ) : null}

            {deleteMode === "select" ? (
              <div className="animate-enter flex flex-wrap items-center justify-between gap-2 rounded-xl border border-line bg-surface-muted/50 p-3">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={toggleSelectAllVisible}
                    className="min-h-8 rounded-lg border border-line bg-surface px-3 text-xs font-medium text-ink transition-colors hover:border-line-strong"
                  >
                    {visibleTransactions.length > 0 && visibleTransactions.every((tx) => selectedIds.has(tx.id))
                      ? "Batal pilih semua"
                      : "Pilih semua"}
                  </button>
                  <span className="text-xs text-ink-muted tabular-nums">{selectedIds.size} dipilih</span>
                </div>
                <div className="flex items-center gap-2">
                  <Button variant="ghost" onClick={resetBulkDelete} className="min-h-8 px-3 text-xs">
                    Batal
                  </Button>
                  <Button
                    variant="danger"
                    disabled={selectedIds.size === 0}
                    onClick={() => requestBulkConfirm(`${selectedIds.size} transaksi terpilih`, [...selectedIds])}
                    className="min-h-8 px-3 text-xs"
                  >
                    Hapus terpilih ({selectedIds.size})
                  </Button>
                </div>
              </div>
            ) : null}

            {deleteMode === "confirm" && pendingBulk !== null ? (
              <div
                role="group"
                aria-label="Konfirmasi hapus transaksi"
                className="animate-enter flex flex-col gap-2 rounded-xl border border-danger/30 bg-danger-soft/40 p-3 sm:flex-row sm:items-center sm:justify-between"
              >
                <p className="text-xs font-medium text-ink">
                  Yakin hapus {pendingBulk.label}? Tindakan ini tidak bisa dibatalkan.
                </p>
                <div className="flex shrink-0 items-center gap-2">
                  <Button variant="ghost" onClick={resetBulkDelete} disabled={isBulkPending} className="min-h-8 px-3 text-xs">
                    Batal
                  </Button>
                  <Button variant="danger" onClick={executeBulkDelete} isLoading={isBulkPending} className="min-h-8 px-3 text-xs">
                    Ya, Hapus
                  </Button>
                </div>
                {bulkError === null ? null : (
                  <p role="alert" className="w-full text-xs text-danger">
                    {bulkError}
                  </p>
                )}
              </div>
            ) : null}

            {visibleTransactions.length === 0 ? (
              <p className="py-10 text-center text-sm text-ink-subtle">
                {monthlyTransactions.length > 0
                  ? "Tidak ada transaksi yang cocok dengan filter."
                  : `Belum ada transaksi di ${formatMonthLabel(monthKey)}.`}
              </p>
            ) : (
              <ul className="flex flex-col divide-y divide-line">
                {visibleTransactions.map((tx) => (
                  <TransactionRow
                    key={tx.id}
                    transaction={tx}
                    isSelecting={deleteMode === "select"}
                    isSelected={selectedIds.has(tx.id)}
                    onToggleSelect={() => toggleSelectId(tx.id)}
                    onEdit={() => {
                      setEditingTransaction(tx);
                      setIsModalOpen(true);
                    }}
                  />
                ))}
              </ul>
            )}
          </section>
      </AppShell>

      <TransactionModal
        isOpen={isModalOpen}
        defaultDate={todayDateKey}
        transaction={editingTransaction}
        onClose={() => {
          setIsModalOpen(false);
          setEditingTransaction(null);
        }}
      />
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

type TransactionRowProps = {
  transaction: FinanceTransaction;
  isSelecting: boolean;
  isSelected: boolean;
  onToggleSelect: () => void;
  onEdit: () => void;
};

function TransactionRow({
  transaction,
  isSelecting,
  isSelected,
  onToggleSelect,
  onEdit,
}: TransactionRowProps): JSX.Element {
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
    <li
      onClick={isSelecting ? onToggleSelect : undefined}
      className={`flex flex-wrap items-center justify-between gap-3 py-3 first:pt-1 last:pb-1 ${
        isSelecting ? "cursor-pointer rounded-xl px-2 transition-colors hover:bg-surface-muted/50" : ""
      } ${isPending ? "opacity-60" : ""}`}
    >
      <div className="flex min-w-0 flex-1 items-center gap-3">
        {isSelecting ? (
          <button
            type="button"
            role="checkbox"
            aria-checked={isSelected}
            aria-label={`Pilih ${transaction.title}`}
            onClick={(event) => {
              event.stopPropagation();
              onToggleSelect();
            }}
            className={`flex size-5 shrink-0 items-center justify-center rounded-md border transition-colors ${
              isSelected ? "border-accent bg-accent text-on-accent" : "border-line-strong bg-surface"
            }`}
          >
            {isSelected ? <CheckIcon className="size-3.5" strokeWidth={2.5} /> : null}
          </button>
        ) : (
          <span aria-hidden="true" className="size-2.5 shrink-0 rounded-full" style={{ backgroundColor: meta.color }} />
        )}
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
        {isSelecting ? null : isConfirming ? (
          <div className="flex items-center gap-1">
            <Button variant="ghost" onClick={() => setIsConfirming(false)} disabled={isPending} className="min-h-8 px-2 text-xs">
              Batal
            </Button>
            <Button variant="danger" onClick={handleDelete} isLoading={isPending} className="min-h-8 px-2.5 text-xs">
              Hapus
            </Button>
          </div>
        ) : (
          <div className="flex items-center">
            <Button
              variant="ghost"
              size="icon"
              aria-label={`Ubah transaksi: ${transaction.title}`}
              onClick={onEdit}
              disabled={isPending}
              className="min-h-8 min-w-8"
            >
              <PencilIcon className="size-3.5" />
            </Button>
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
          </div>
        )}
      </div>
    </li>
  );
}
