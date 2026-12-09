import { getCategoryMeta, type FinanceTransaction } from "./schema";

function escapeCsvCell(raw: string): string {
  const safe = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
  if (/[",\r\n]/.test(safe)) {
    return `"${safe.replace(/"/g, '""')}"`;
  }
  return safe;
}

export function buildTransactionsCsv(transactions: readonly FinanceTransaction[]): string {
  const header = ["Tanggal", "Tipe", "Kategori", "Keterangan", "Nominal"];
  const rows = transactions.map((tx) => {
    const typeLabel = tx.type === "income" ? "Pemasukan" : "Pengeluaran";
    const categoryLabel = getCategoryMeta(tx.category).label;
    return [
      escapeCsvCell(tx.occurred_on),
      escapeCsvCell(typeLabel),
      escapeCsvCell(categoryLabel),
      escapeCsvCell(tx.title),
      String(tx.amount),
    ].join(",");
  });
  return `\uFEFF${[header.join(","), ...rows].join("\r\n")}`;
}

export function downloadTransactionsCsv(transactions: readonly FinanceTransaction[], monthKey: string): void {
  const csv = buildTransactionsCsv(transactions);
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `taskly-keuangan-${monthKey}.csv`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
