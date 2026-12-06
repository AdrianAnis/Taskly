import { requireSession } from "@/auth/session";
import type { FinanceTransaction, RecurringBill } from "@/finance/schema";

const TRANSACTION_COLUMNS = "id, user_id, type, title, amount, category, occurred_on, recurring_bill_id, created_at";
const BILL_COLUMNS = "id, user_id, title, amount, category, due_day, is_active, created_at";

export async function listTransactions(): Promise<FinanceTransaction[]> {
  const { supabase } = await requireSession();
  const { data, error } = await supabase
    .from("finance_transactions")
    .select(TRANSACTION_COLUMNS)
    .order("occurred_on", { ascending: false })
    .order("created_at", { ascending: false });
  if (error) throw new Error("Gagal memuat riwayat transaksi.");
  return data;
}

export async function listRecurringBills(): Promise<RecurringBill[]> {
  const { supabase } = await requireSession();
  const { data, error } = await supabase
    .from("recurring_bills")
    .select(BILL_COLUMNS)
    .eq("is_active", true)
    .order("due_day", { ascending: true })
    .order("created_at", { ascending: true });
  if (error) throw new Error("Gagal memuat pengeluaran rutin.");
  return data;
}
