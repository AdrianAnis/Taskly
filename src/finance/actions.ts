"use server";

import { revalidatePath } from "next/cache";
import { z, type ZodError } from "zod";
import { getSession } from "@/auth/session";
import {
  financeIdSchema,
  monthKeySchema,
  recurringBillInputSchema,
  transactionInputSchema,
} from "@/finance/schema";
import { fail, succeed, type ActionResult } from "@/lib/action-result";
import { now, toJakartaDateKey } from "@/lib/time";

const SESSION_EXPIRED = "Sesi berakhir. Silakan masuk lagi.";
const SAVE_FAILED = "Data keuangan gagal disimpan. Coba lagi sebentar.";
const NOT_FOUND = "Data tidak ditemukan. Muat ulang halaman.";

function readField(formData: FormData, name: string): string | undefined {
  const value = formData.get(name);
  return typeof value === "string" ? value : undefined;
}

function firstIssueMessage(error: ZodError): string {
  return error.issues[0]?.message ?? "Data tidak valid.";
}

function resolveBillDate(monthKey: string, dueDay: number): string {
  const todayKey = toJakartaDateKey(now());
  if (todayKey.startsWith(monthKey)) return todayKey;
  const [yearStr, monthStr] = monthKey.split("-");
  const year = Number(yearStr);
  const month = Number(monthStr);
  const maxDay = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const clampedDay = String(Math.min(dueDay, maxDay)).padStart(2, "0");
  return `${monthKey}-${clampedDay}`;
}

export async function createTransaction(formData: FormData): Promise<ActionResult<null>> {
  const input = transactionInputSchema.safeParse({
    type: readField(formData, "type"),
    title: readField(formData, "title"),
    amount: readField(formData, "amount"),
    category: readField(formData, "category"),
    occurred_on: readField(formData, "occurred_on"),
  });
  if (!input.success) return fail(firstIssueMessage(input.error));
  const session = await getSession();
  if (session === null) return fail(SESSION_EXPIRED);
  const { error } = await session.supabase
    .from("finance_transactions")
    .insert({ ...input.data, user_id: session.user.id });
  if (error) return fail(SAVE_FAILED);
  revalidatePath("/finance");
  return succeed(null);
}

export async function updateTransaction(id: string, formData: FormData): Promise<ActionResult<null>> {
  const parsedId = financeIdSchema.safeParse(id);
  if (!parsedId.success) return fail(firstIssueMessage(parsedId.error));
  const input = transactionInputSchema.safeParse({
    type: readField(formData, "type"),
    title: readField(formData, "title"),
    amount: readField(formData, "amount"),
    category: readField(formData, "category"),
    occurred_on: readField(formData, "occurred_on"),
  });
  if (!input.success) return fail(firstIssueMessage(input.error));
  const session = await getSession();
  if (session === null) return fail(SESSION_EXPIRED);
  const { data, error } = await session.supabase
    .from("finance_transactions")
    .update(input.data)
    .eq("id", parsedId.data)
    .select("id");
  if (error) return fail(SAVE_FAILED);
  if (data.length === 0) return fail(NOT_FOUND);
  revalidatePath("/finance");
  return succeed(null);
}

export async function deleteTransaction(id: string): Promise<ActionResult<null>> {
  const parsedId = financeIdSchema.safeParse(id);
  if (!parsedId.success) return fail(firstIssueMessage(parsedId.error));
  const session = await getSession();
  if (session === null) return fail(SESSION_EXPIRED);
  const { data, error } = await session.supabase
    .from("finance_transactions")
    .delete()
    .eq("id", parsedId.data)
    .select("id");
  if (error) return fail("Transaksi gagal dihapus. Coba lagi sebentar.");
  if (data.length === 0) return fail(NOT_FOUND);
  revalidatePath("/finance");
  return succeed(null);
}

export async function deleteTransactions(ids: string[]): Promise<ActionResult<null>> {
  const parsedIds = z.array(financeIdSchema).min(1, { error: "Pilih minimal satu transaksi." }).safeParse(ids);
  if (!parsedIds.success) return fail(firstIssueMessage(parsedIds.error));
  const session = await getSession();
  if (session === null) return fail(SESSION_EXPIRED);
  const { error } = await session.supabase
    .from("finance_transactions")
    .delete()
    .in("id", parsedIds.data);
  if (error) return fail("Transaksi gagal dihapus. Coba lagi sebentar.");
  revalidatePath("/finance");
  return succeed(null);
}

export async function createRecurringBill(formData: FormData): Promise<ActionResult<null>> {
  const input = recurringBillInputSchema.safeParse({
    title: readField(formData, "title"),
    amount: readField(formData, "amount"),
    category: readField(formData, "category"),
    due_day: readField(formData, "due_day"),
  });
  if (!input.success) return fail(firstIssueMessage(input.error));
  const session = await getSession();
  if (session === null) return fail(SESSION_EXPIRED);
  const { error } = await session.supabase
    .from("recurring_bills")
    .insert({ ...input.data, user_id: session.user.id });
  if (error) return fail(SAVE_FAILED);
  revalidatePath("/finance");
  return succeed(null);
}

export async function updateRecurringBill(id: string, formData: FormData): Promise<ActionResult<null>> {
  const parsedId = financeIdSchema.safeParse(id);
  if (!parsedId.success) return fail(firstIssueMessage(parsedId.error));
  const input = recurringBillInputSchema.safeParse({
    title: readField(formData, "title"),
    amount: readField(formData, "amount"),
    category: readField(formData, "category"),
    due_day: readField(formData, "due_day"),
  });
  if (!input.success) return fail(firstIssueMessage(input.error));
  const session = await getSession();
  if (session === null) return fail(SESSION_EXPIRED);
  const { data, error } = await session.supabase
    .from("recurring_bills")
    .update(input.data)
    .eq("id", parsedId.data)
    .select("id");
  if (error) return fail(SAVE_FAILED);
  if (data.length === 0) return fail(NOT_FOUND);
  revalidatePath("/finance");
  return succeed(null);
}

export async function deleteRecurringBill(id: string): Promise<ActionResult<null>> {
  const parsedId = financeIdSchema.safeParse(id);
  if (!parsedId.success) return fail(firstIssueMessage(parsedId.error));
  const session = await getSession();
  if (session === null) return fail(SESSION_EXPIRED);
  const { data, error } = await session.supabase
    .from("recurring_bills")
    .delete()
    .eq("id", parsedId.data)
    .select("id");
  if (error) return fail("Pengeluaran rutin gagal dihapus.");
  if (data.length === 0) return fail(NOT_FOUND);
  revalidatePath("/finance");
  return succeed(null);
}

export async function payRecurringBill(billId: string, monthKey: string): Promise<ActionResult<null>> {
  const parsedBillId = financeIdSchema.safeParse(billId);
  const parsedMonth = monthKeySchema.safeParse(monthKey);
  if (!parsedBillId.success || !parsedMonth.success) return fail("Data pembayaran tidak valid.");
  const session = await getSession();
  if (session === null) return fail(SESSION_EXPIRED);

  const { data: bill, error: billError } = await session.supabase
    .from("recurring_bills")
    .select("id, title, amount, category, due_day")
    .eq("id", parsedBillId.data)
    .single();
  if (billError || bill === null) return fail(NOT_FOUND);

  const monthStart = `${parsedMonth.data}-01`;
  const [yearStr, monthStr] = parsedMonth.data.split("-");
  const lastDay = String(new Date(Date.UTC(Number(yearStr), Number(monthStr), 0)).getUTCDate()).padStart(2, "0");
  const monthEnd = `${parsedMonth.data}-${lastDay}`;

  const { data: existing } = await session.supabase
    .from("finance_transactions")
    .select("id")
    .eq("recurring_bill_id", bill.id)
    .gte("occurred_on", monthStart)
    .lte("occurred_on", monthEnd)
    .limit(1);
  if (existing !== null && existing.length > 0) {
    revalidatePath("/finance");
    return succeed(null);
  }

  const { error } = await session.supabase.from("finance_transactions").insert({
    user_id: session.user.id,
    type: "expense",
    title: bill.title,
    amount: bill.amount,
    category: bill.category,
    occurred_on: resolveBillDate(parsedMonth.data, bill.due_day),
    recurring_bill_id: bill.id,
  });
  if (error) return fail(SAVE_FAILED);
  revalidatePath("/finance");
  return succeed(null);
}

export async function unpayRecurringBill(billId: string, monthKey: string): Promise<ActionResult<null>> {
  const parsedBillId = financeIdSchema.safeParse(billId);
  const parsedMonth = monthKeySchema.safeParse(monthKey);
  if (!parsedBillId.success || !parsedMonth.success) return fail("Data pembatalan tidak valid.");
  const session = await getSession();
  if (session === null) return fail(SESSION_EXPIRED);

  const [yearStr, monthStr] = parsedMonth.data.split("-");
  const lastDay = String(new Date(Date.UTC(Number(yearStr), Number(monthStr), 0)).getUTCDate()).padStart(2, "0");

  const { error } = await session.supabase
    .from("finance_transactions")
    .delete()
    .eq("recurring_bill_id", parsedBillId.data)
    .gte("occurred_on", `${parsedMonth.data}-01`)
    .lte("occurred_on", `${parsedMonth.data}-${lastDay}`);
  if (error) return fail("Gagal membatalkan status lunas.");
  revalidatePath("/finance");
  return succeed(null);
}
