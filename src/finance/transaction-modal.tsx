"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition, type FormEvent, type JSX } from "react";
import { createPortal } from "react-dom";
import { Button } from "@/components/button";
import { XIcon } from "@/components/icons";
import { TextField } from "@/components/input";
import { Select } from "@/components/select";
import { createTransaction, updateTransaction } from "@/finance/actions";
import { AmountInput } from "@/finance/amount-input";
import {
  EXPENSE_CATEGORIES,
  FINANCE_TITLE_MAX_LENGTH,
  INCOME_CATEGORIES,
  type FinanceTransaction,
  type FinanceType,
} from "@/finance/schema";

type TransactionModalProps = {
  isOpen: boolean;
  defaultDate: string;
  transaction?: FinanceTransaction | null;
  onClose: () => void;
};

export function TransactionModal({
  isOpen,
  defaultDate,
  transaction = null,
  onClose,
}: TransactionModalProps): JSX.Element | null {
  useEffect(() => {
    if (!isOpen) return;
    function handleKeyDown(event: KeyboardEvent): void {
      if (event.key === "Escape") onClose();
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="tx-modal-heading"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm"
    >
      <TransactionModalBody
        key={transaction?.id ?? "new"}
        defaultDate={defaultDate}
        transaction={transaction}
        onClose={onClose}
      />
    </div>,
    document.body,
  );
}

type TransactionModalBodyProps = {
  defaultDate: string;
  transaction: FinanceTransaction | null;
  onClose: () => void;
};

function TransactionModalBody({ defaultDate, transaction, onClose }: TransactionModalBodyProps): JSX.Element {
  const router = useRouter();
  const isEditing = transaction !== null;
  const [type, setType] = useState<FinanceType>(transaction?.type ?? "expense");
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const categories = type === "expense" ? EXPENSE_CATEGORIES : INCOME_CATEGORIES;
  const defaultCategory =
    transaction !== null && categories.some((item) => item.key === transaction.category)
      ? transaction.category
      : categories[0].key;

  function handleSubmit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);
    formData.set("type", type);
    startTransition(async () => {
      const result = isEditing
        ? await updateTransaction(transaction.id, formData)
        : await createTransaction(formData);
      if (!result.ok) {
        setError(result.error);
        return;
      }
      setError(null);
      form.reset();
      router.refresh();
      onClose();
    });
  }

  return (
    <div className="animate-enter w-full max-w-md rounded-2xl border border-line bg-surface p-5 shadow-2xl sm:p-6">
      <div className="mb-4 flex items-center justify-between">
        <h2 id="tx-modal-heading" className="text-base font-semibold tracking-tight text-ink">
          {isEditing ? "Ubah Transaksi" : "Catat Transaksi"}
        </h2>
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup"
          className="flex size-9 items-center justify-center rounded-lg text-ink-muted transition-colors hover:bg-surface-muted hover:text-ink outline-none focus-visible:ring-[3px] focus-visible:ring-ring"
        >
          <XIcon className="size-4" />
        </button>
      </div>

      <div className="mb-4 grid grid-cols-2 gap-1 rounded-xl border border-line bg-surface-muted p-1">
        <button
          type="button"
          onClick={() => setType("expense")}
          className={`min-h-10 rounded-lg text-xs font-medium transition-colors ${
            type === "expense" ? "bg-surface text-danger shadow-card" : "text-ink-muted hover:text-ink"
          }`}
        >
          Pengeluaran
        </button>
        <button
          type="button"
          onClick={() => setType("income")}
          className={`min-h-10 rounded-lg text-xs font-medium transition-colors ${
            type === "income" ? "bg-surface text-success shadow-card" : "text-ink-muted hover:text-ink"
          }`}
        >
          Pemasukan
        </button>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
        <TextField
          id="tx-title"
          name="title"
          label="Keterangan"
          placeholder={type === "expense" ? "Mis. Makan siang, Beli kopi" : "Mis. Gaji, Proyek freelance"}
          defaultValue={transaction?.title}
          maxLength={FINANCE_TITLE_MAX_LENGTH}
          required
          disabled={isPending}
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <AmountInput
            id="tx-amount"
            name="amount"
            label="Nominal (Rp)"
            placeholder="50.000"
            defaultValue={transaction?.amount}
            disabled={isPending}
          />
          <TextField
            id="tx-date"
            name="occurred_on"
            type="date"
            defaultValue={transaction?.occurred_on ?? defaultDate}
            label="Tanggal"
            required
            disabled={isPending}
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="tx-category" className="text-xs font-medium tracking-wide text-ink-subtle">
            Kategori
          </label>
          <Select
            key={type}
            id="tx-category"
            name="category"
            defaultValue={defaultCategory}
            disabled={isPending}
            className="h-11"
          >
            {categories.map((category) => (
              <option key={category.key} value={category.key}>
                {category.label}
              </option>
            ))}
          </Select>
        </div>
        {error === null ? null : (
          <p role="alert" className="text-xs text-danger">
            {error}
          </p>
        )}
        <div className="flex justify-end gap-2 pt-1">
          <Button variant="ghost" onClick={onClose} disabled={isPending}>
            Batal
          </Button>
          <Button type="submit" isLoading={isPending}>
            Simpan
          </Button>
        </div>
      </form>
    </div>
  );
}
