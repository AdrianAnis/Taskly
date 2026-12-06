import { describe, expect, test } from "vitest";
import type { FinanceTransaction } from "./schema";
import {
  computeCategoryBreakdown,
  computeMonthlySummary,
  filterTransactionsByMonth,
  formatMonthLabel,
  shiftMonthKey,
} from "./summary";

function makeTransaction(overrides: Partial<FinanceTransaction>): FinanceTransaction {
  return {
    id: "tx-1",
    user_id: "user-1",
    type: "expense",
    title: "Test",
    amount: 50000,
    category: "makanan",
    occurred_on: "2026-12-06",
    recurring_bill_id: null,
    created_at: "2026-12-06T00:00:00.000Z",
    ...overrides,
  };
}

describe("finance summary", () => {
  test("memfilter transaksi per bulan dan menghitung saldo", () => {
    const items = [
      makeTransaction({ id: "1", type: "income", amount: 5000000, category: "gaji", occurred_on: "2026-12-01" }),
      makeTransaction({ id: "2", type: "expense", amount: 350000, category: "tagihan", occurred_on: "2026-12-05" }),
      makeTransaction({ id: "3", type: "expense", amount: 320000, category: "langganan", occurred_on: "2026-12-06" }),
      makeTransaction({ id: "4", type: "expense", amount: 100000, category: "makanan", occurred_on: "2026-11-28" }),
    ];

    const dec = filterTransactionsByMonth(items, "2026-12");
    expect(dec).toHaveLength(3);

    const summary = computeMonthlySummary(dec);
    expect(summary).toEqual({
      totalIncome: 5000000,
      totalExpense: 670000,
      balance: 4330000,
    });
  });

  test("menghitung persentase pengeluaran per kategori terurut dari terbesar", () => {
    const items = [
      makeTransaction({ id: "1", type: "income", amount: 2000000, category: "gaji" }),
      makeTransaction({ id: "2", type: "expense", amount: 300000, category: "langganan" }),
      makeTransaction({ id: "3", type: "expense", amount: 500000, category: "tagihan" }),
      makeTransaction({ id: "4", type: "expense", amount: 200000, category: "langganan" }),
    ];

    const breakdown = computeCategoryBreakdown(items);
    expect(breakdown).toHaveLength(2);
    expect(breakdown[0]?.category).toBe("langganan");
    expect(breakdown[0]?.amount).toBe(500000);
    expect(breakdown[0]?.percentage).toBe(50);
    expect(breakdown[0]?.count).toBe(2);
    expect(breakdown[1]?.category).toBe("tagihan");
    expect(breakdown[1]?.percentage).toBe(50);
  });

  test("menggeser dan memformat bulan melintasi pergantian tahun", () => {
    expect(shiftMonthKey("2026-12", 1)).toBe("2027-01");
    expect(shiftMonthKey("2026-01", -1)).toBe("2025-12");
    expect(formatMonthLabel("2026-12")).toBe("Desember 2026");
  });
});
