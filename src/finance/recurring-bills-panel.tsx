"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition, type FormEvent, type JSX } from "react";
import { Button } from "@/components/button";
import { CheckIcon, PencilIcon, PlusIcon, RepeatIcon, TrashIcon } from "@/components/icons";
import { TextField } from "@/components/input";
import { Select } from "@/components/select";
import {
  createRecurringBill,
  deleteRecurringBill,
  payRecurringBill,
  unpayRecurringBill,
  updateRecurringBill,
} from "@/finance/actions";
import { AmountInput } from "@/finance/amount-input";
import {
  EXPENSE_CATEGORIES,
  FINANCE_TITLE_MAX_LENGTH,
  formatRupiah,
  getCategoryMeta,
  type RecurringBill,
} from "@/finance/schema";

type RecurringBillsPanelProps = {
  bills: readonly RecurringBill[];
  paidBillIds: ReadonlySet<string>;
  monthKey: string;
};

export function RecurringBillsPanel({ bills, paidBillIds, monthKey }: RecurringBillsPanelProps): JSX.Element {
  const router = useRouter();
  const [isAdding, setIsAdding] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const totalMonthly = bills.reduce((sum, bill) => sum + bill.amount, 0);
  const paidCount = bills.filter((bill) => paidBillIds.has(bill.id)).length;

  function handleAdd(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);
    startTransition(async () => {
      const result = await createRecurringBill(formData);
      if (!result.ok) {
        setError(result.error);
        return;
      }
      setError(null);
      form.reset();
      setIsAdding(false);
      router.refresh();
    });
  }

  return (
    <section className="flex flex-col gap-4 rounded-2xl border border-line bg-surface p-4 shadow-card sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-col gap-0.5">
          <div className="flex items-center gap-2">
            <RepeatIcon className="size-4 text-ink-muted" />
            <h2 className="text-sm font-semibold text-ink">Pengeluaran Rutin Bulanan</h2>
          </div>
          <p className="text-xs text-ink-subtle tabular-nums">
            Total {formatRupiah(totalMonthly)} · {paidCount}/{bills.length} lunas bulan ini
          </p>
        </div>
        <Button variant="secondary" onClick={() => setIsAdding((current) => !current)} className="min-h-9 px-3 text-xs">
          <PlusIcon className="size-3.5" />
          {isAdding ? "Tutup" : "Tambah Rutin"}
        </Button>
      </div>

      {isAdding ? (
        <form onSubmit={handleAdd} className="animate-enter flex flex-col gap-3 rounded-xl border border-line bg-surface-muted/50 p-3.5" noValidate>
          <TextField
            id="bill-title"
            name="title"
            label="Nama tagihan / langganan"
            placeholder="Mis. WiFi Biznet, Subscription Claude"
            maxLength={FINANCE_TITLE_MAX_LENGTH}
            required
            disabled={isPending}
          />
          <div className="grid gap-3 sm:grid-cols-3">
            <AmountInput id="bill-amount" name="amount" label="Nominal (Rp)" placeholder="350.000" disabled={isPending} />
            <div className="flex flex-col gap-1.5">
              <label htmlFor="bill-category" className="text-xs font-medium tracking-wide text-ink-subtle">
                Kategori
              </label>
              <Select
                id="bill-category"
                name="category"
                defaultValue="langganan"
                disabled={isPending}
                className="h-11"
              >
                {EXPENSE_CATEGORIES.map((category) => (
                  <option key={category.key} value={category.key}>
                    {category.label}
                  </option>
                ))}
              </Select>
            </div>
            <TextField
              id="bill-due-day"
              name="due_day"
              type="number"
              min={1}
              max={31}
              defaultValue="1"
              label="Jatuh tempo (tgl)"
              required
              disabled={isPending}
            />
          </div>
          {error === null ? null : (
            <p role="alert" className="text-xs text-danger">
              {error}
            </p>
          )}
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setIsAdding(false)} disabled={isPending} className="min-h-9 px-3 text-xs">
              Batal
            </Button>
            <Button type="submit" isLoading={isPending} className="min-h-9 px-4 text-xs">
              Simpan
            </Button>
          </div>
        </form>
      ) : null}

      {bills.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-1.5 py-8 text-center text-sm text-ink-subtle">
          <p>Belum ada pengeluaran rutin.</p>
          <p className="text-xs">Tambahkan tagihan bulanan seperti WiFi, kos, atau langganan.</p>
        </div>
      ) : (
        <ul className="flex flex-col divide-y divide-line">
          {bills.map((bill) => (
            <BillRow key={bill.id} bill={bill} isPaid={paidBillIds.has(bill.id)} monthKey={monthKey} />
          ))}
        </ul>
      )}
    </section>
  );
}

type BillRowProps = {
  bill: RecurringBill;
  isPaid: boolean;
  monthKey: string;
};

function BillRow({ bill, isPaid, monthKey }: BillRowProps): JSX.Element {
  const router = useRouter();
  const [mode, setMode] = useState<"view" | "edit" | "confirm-delete">("view");
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const meta = getCategoryMeta(bill.category);

  function togglePay(): void {
    startTransition(async () => {
      const result = isPaid ? await unpayRecurringBill(bill.id, monthKey) : await payRecurringBill(bill.id, monthKey);
      setError(result.ok ? null : result.error);
      if (result.ok) router.refresh();
    });
  }

  function handleUpdate(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    startTransition(async () => {
      const result = await updateRecurringBill(bill.id, formData);
      if (!result.ok) {
        setError(result.error);
        return;
      }
      setError(null);
      setMode("view");
      router.refresh();
    });
  }

  function handleDelete(): void {
    startTransition(async () => {
      const result = await deleteRecurringBill(bill.id);
      setError(result.ok ? null : result.error);
      if (result.ok) router.refresh();
    });
  }

  if (mode === "edit") {
    return (
      <li className="py-3 first:pt-1 last:pb-1">
        <form
          onSubmit={handleUpdate}
          className="animate-enter flex flex-col gap-3 rounded-xl border border-line bg-surface-muted/50 p-3.5"
          noValidate
        >
          <TextField
            id={`edit-bill-title-${bill.id}`}
            name="title"
            label="Nama tagihan / langganan"
            defaultValue={bill.title}
            maxLength={FINANCE_TITLE_MAX_LENGTH}
            required
            disabled={isPending}
          />
          <div className="grid gap-3 sm:grid-cols-3">
            <AmountInput
              id={`edit-bill-amount-${bill.id}`}
              name="amount"
              label="Nominal (Rp)"
              defaultValue={bill.amount}
              disabled={isPending}
            />
            <div className="flex flex-col gap-1.5">
              <label htmlFor={`edit-bill-category-${bill.id}`} className="text-xs font-medium tracking-wide text-ink-subtle">
                Kategori
              </label>
              <Select
                id={`edit-bill-category-${bill.id}`}
                name="category"
                defaultValue={bill.category}
                disabled={isPending}
                className="h-11"
              >
                {EXPENSE_CATEGORIES.map((category) => (
                  <option key={category.key} value={category.key}>
                    {category.label}
                  </option>
                ))}
              </Select>
            </div>
            <TextField
              id={`edit-bill-due-day-${bill.id}`}
              name="due_day"
              type="number"
              min={1}
              max={31}
              defaultValue={String(bill.due_day)}
              label="Jatuh tempo (tgl)"
              required
              disabled={isPending}
            />
          </div>
          {error === null ? null : (
            <p role="alert" className="text-xs text-danger">
              {error}
            </p>
          )}
          <div className="flex justify-end gap-2">
            <Button
              variant="ghost"
              onClick={() => {
                setError(null);
                setMode("view");
              }}
              disabled={isPending}
              className="min-h-9 px-3 text-xs"
            >
              Batal
            </Button>
            <Button type="submit" isLoading={isPending} className="min-h-9 px-4 text-xs">
              Simpan
            </Button>
          </div>
        </form>
      </li>
    );
  }

  return (
    <li className={`flex flex-wrap items-center justify-between gap-2 py-3 first:pt-1 last:pb-1 ${isPending ? "opacity-60" : ""}`}>
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <div className="flex items-center gap-2">
          <span aria-hidden="true" className="size-2 shrink-0 rounded-full" style={{ backgroundColor: meta.color }} />
          <p className={`truncate text-sm font-medium ${isPaid ? "text-ink-subtle line-through" : "text-ink"}`}>
            {bill.title}
          </p>
        </div>
        <p className="pl-4 text-xs text-ink-subtle">
          {meta.label} · Setiap tgl {bill.due_day}
        </p>
        {error === null ? null : (
          <p role="alert" className="pl-4 text-xs text-danger">
            {error}
          </p>
        )}
      </div>

      <div className="flex shrink-0 items-center gap-1.5">
        <span className="mr-0.5 text-sm font-semibold tabular-nums text-ink">{formatRupiah(bill.amount)}</span>
        {mode === "confirm-delete" ? (
          <div className="flex items-center gap-1">
            <Button variant="ghost" onClick={() => setMode("view")} disabled={isPending} className="min-h-8 px-2 text-xs">
              Batal
            </Button>
            <Button variant="danger" onClick={handleDelete} isLoading={isPending} className="min-h-8 px-2.5 text-xs">
              Hapus
            </Button>
          </div>
        ) : (
          <>
            <button
              type="button"
              onClick={togglePay}
              disabled={isPending}
              className={`inline-flex min-h-8 items-center gap-1 rounded-lg px-2.5 text-xs font-medium transition-colors outline-none focus-visible:ring-[3px] focus-visible:ring-ring disabled:opacity-50 ${
                isPaid
                  ? "bg-success/15 text-success hover:bg-success/25"
                  : "border border-line bg-surface-muted text-ink hover:border-line-strong"
              }`}
            >
              {isPaid ? <CheckIcon className="size-3.5" /> : null}
              {isPaid ? "Lunas" : "Bayar"}
            </button>
            <Button
              variant="ghost"
              size="icon"
              aria-label={`Ubah rutin: ${bill.title}`}
              onClick={() => setMode("edit")}
              disabled={isPending}
              className="min-h-8 min-w-8"
            >
              <PencilIcon className="size-3.5" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              aria-label={`Hapus rutin: ${bill.title}`}
              onClick={() => setMode("confirm-delete")}
              disabled={isPending}
              className="min-h-8 min-w-8 hover:text-danger"
            >
              <TrashIcon className="size-3.5" />
            </Button>
          </>
        )}
      </div>
    </li>
  );
}
