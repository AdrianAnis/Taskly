import { z } from "zod";
import { Constants, type Tables } from "../lib/supabase/database.types";

export const FINANCE_TITLE_MAX_LENGTH = 200;
export const DATE_KEY_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
export const MONTH_KEY_PATTERN = /^\d{4}-\d{2}$/;

export const financeTypeSchema = z.enum(Constants.public.Enums.finance_type);
export const financeIdSchema = z.uuid({ error: "Data keuangan tidak dikenali." });
export const monthKeySchema = z.string().regex(MONTH_KEY_PATTERN, { error: "Format bulan tidak valid." });

export type FinanceType = z.infer<typeof financeTypeSchema>;

export const EXPENSE_CATEGORIES = [
  { key: "makanan", label: "Makanan & Minuman", color: "#fbbf24" },
  { key: "harian", label: "Kebutuhan Harian & Kos", color: "#2dd4bf" },
  { key: "langganan", label: "Langganan", color: "#a78bfa" },
  { key: "tagihan", label: "Tagihan & Utilitas", color: "#f87171" },
  { key: "transport", label: "Transportasi", color: "#38bdf8" },
  { key: "belanja", label: "Belanja", color: "#f472b6" },
  { key: "pendidikan", label: "Kuliah & Pendidikan", color: "#818cf8" },
  { key: "hiburan", label: "Hiburan", color: "#fb923c" },
  { key: "kesehatan", label: "Kesehatan", color: "#34d399" },
  { key: "lainnya", label: "Lainnya", color: "#94a3b8" },
] as const;

export const INCOME_CATEGORIES = [
  { key: "gaji", label: "Gaji & Uang Saku", color: "#34d399" },
  { key: "freelance", label: "Freelance & Proyek", color: "#38bdf8" },
  { key: "hadiah", label: "Bonus & Hadiah", color: "#fbbf24" },
  { key: "lainnya", label: "Lainnya", color: "#94a3b8" },
] as const;

const ALL_CATEGORIES = [...EXPENSE_CATEGORIES, ...INCOME_CATEGORIES];

export function getCategoryMeta(categoryKey: string): { label: string; color: string } {
  const found = ALL_CATEGORIES.find((item) => item.key === categoryKey);
  if (found !== undefined) return { label: found.label, color: found.color };
  return { label: categoryKey, color: "#94a3b8" };
}

const amountSchema = z
  .string({ error: "Nominal wajib diisi." })
  .transform((value) => Number(value.replace(/[^\d]/g, "")))
  .refine((value) => Number.isSafeInteger(value) && value > 0, {
    error: "Nominal harus lebih dari 0.",
  });

export const transactionInputSchema = z.object({
  type: financeTypeSchema,
  title: z
    .string({ error: "Keterangan wajib diisi." })
    .trim()
    .min(1, { error: "Keterangan wajib diisi." })
    .max(FINANCE_TITLE_MAX_LENGTH, { error: `Keterangan maksimal ${FINANCE_TITLE_MAX_LENGTH} karakter.` }),
  amount: amountSchema,
  category: z.string().trim().min(1, { error: "Kategori wajib dipilih." }).max(50),
  occurred_on: z.string().regex(DATE_KEY_PATTERN, { error: "Tanggal tidak valid." }),
});

export const recurringBillInputSchema = z.object({
  title: z
    .string({ error: "Nama tagihan wajib diisi." })
    .trim()
    .min(1, { error: "Nama tagihan wajib diisi." })
    .max(FINANCE_TITLE_MAX_LENGTH, { error: `Nama tagihan maksimal ${FINANCE_TITLE_MAX_LENGTH} karakter.` }),
  amount: amountSchema,
  category: z.string().trim().min(1, { error: "Kategori wajib dipilih." }).max(50),
  due_day: z.coerce
    .number({ error: "Tanggal jatuh tempo tidak valid." })
    .int()
    .min(1, { error: "Tanggal harus antara 1 sampai 31." })
    .max(31, { error: "Tanggal harus antara 1 sampai 31." }),
});

export type FinanceTransaction = Tables<"finance_transactions">;
export type RecurringBill = Tables<"recurring_bills">;

export function formatRupiah(amount: number): string {
  const sign = amount < 0 ? "-" : "";
  const formatted = Math.abs(Math.round(amount))
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return `${sign}Rp${formatted}`;
}
