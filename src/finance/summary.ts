import { getCategoryMeta, type FinanceTransaction } from "./schema";

const FULL_MONTH_NAMES = [
  "Januari", "Februari", "Maret", "April", "Mei", "Juni",
  "Juli", "Agustus", "September", "Oktober", "November", "Desember",
] as const;

export type MonthlySummary = {
  totalIncome: number;
  totalExpense: number;
  balance: number;
};

export type CategoryBreakdownItem = {
  category: string;
  label: string;
  color: string;
  amount: number;
  percentage: number;
  count: number;
};

export function filterTransactionsByMonth(
  transactions: readonly FinanceTransaction[],
  monthKey: string,
): FinanceTransaction[] {
  return transactions.filter((transaction) => transaction.occurred_on.startsWith(monthKey));
}

export function computeMonthlySummary(transactions: readonly FinanceTransaction[]): MonthlySummary {
  let totalIncome = 0;
  let totalExpense = 0;
  for (const transaction of transactions) {
    if (transaction.type === "income") totalIncome += transaction.amount;
    else totalExpense += transaction.amount;
  }
  return {
    totalIncome,
    totalExpense,
    balance: totalIncome - totalExpense,
  };
}

export function computeCategoryBreakdown(transactions: readonly FinanceTransaction[]): CategoryBreakdownItem[] {
  const totals = new Map<string, { amount: number; count: number }>();
  let totalExpense = 0;

  for (const transaction of transactions) {
    if (transaction.type !== "expense") continue;
    totalExpense += transaction.amount;
    const current = totals.get(transaction.category);
    if (current === undefined) totals.set(transaction.category, { amount: transaction.amount, count: 1 });
    else {
      current.amount += transaction.amount;
      current.count += 1;
    }
  }

  if (totalExpense === 0) return [];

  return [...totals.entries()]
    .map(([category, stats]) => {
      const meta = getCategoryMeta(category);
      return {
        category,
        label: meta.label,
        color: meta.color,
        amount: stats.amount,
        percentage: Math.round((stats.amount / totalExpense) * 1000) / 10,
        count: stats.count,
      };
    })
    .sort((first, second) => second.amount - first.amount);
}

export function formatMonthLabel(monthKey: string): string {
  const [yearStr, monthStr] = monthKey.split("-");
  const monthIndex = Number(monthStr) - 1;
  const monthName = FULL_MONTH_NAMES[monthIndex] ?? monthStr;
  return `${monthName} ${yearStr}`;
}

export function shiftMonthKey(monthKey: string, deltaMonths: number): string {
  const [yearStr, monthStr] = monthKey.split("-");
  const shifted = new Date(Date.UTC(Number(yearStr), Number(monthStr) - 1 + deltaMonths, 1));
  const year = shifted.getUTCFullYear();
  const month = String(shifted.getUTCMonth() + 1).padStart(2, "0");
  return `${year}-${month}`;
}

export function formatOccurredDate(dateKey: string): string {
  const [yearStr, monthStr, dayStr] = dateKey.split("-");
  const monthIndex = Number(monthStr) - 1;
  const monthName = FULL_MONTH_NAMES[monthIndex]?.slice(0, 3) ?? monthStr;
  return `${Number(dayStr)} ${monthName} ${yearStr}`;
}
