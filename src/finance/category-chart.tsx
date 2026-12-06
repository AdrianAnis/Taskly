"use client";

import { useState, type JSX } from "react";
import { formatRupiah } from "@/finance/schema";
import type { CategoryBreakdownItem } from "@/finance/summary";

type CategoryChartProps = {
  items: readonly CategoryBreakdownItem[];
  totalExpense: number;
};

const RADIUS = 74;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

type DonutSegment = {
  item: CategoryBreakdownItem;
  dashLength: number;
  offset: number;
};

function buildDonutSegments(items: readonly CategoryBreakdownItem[], totalExpense: number): DonutSegment[] {
  const segments: DonutSegment[] = [];
  let accumulatedOffset = 0;
  for (const item of items) {
    const fraction = item.amount / totalExpense;
    const dashLength = Math.max(fraction * CIRCUMFERENCE - 2, 2);
    segments.push({ item, dashLength, offset: accumulatedOffset });
    accumulatedOffset += fraction * CIRCUMFERENCE;
  }
  return segments;
}

export function CategoryChart({ items, totalExpense }: CategoryChartProps): JSX.Element {
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const highlighted = items.find((item) => item.category === activeCategory) ?? null;

  if (items.length === 0 || totalExpense === 0) {
    return (
      <section className="flex flex-col justify-between rounded-2xl border border-line bg-surface p-4 shadow-card sm:p-5">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-ink">Pengeluaran per Kategori</h2>
        </div>
        <div className="flex flex-1 flex-col items-center justify-center gap-2 py-12 text-center">
          <div className="size-24 rounded-full border-[14px] border-surface-muted" />
          <p className="mt-2 text-sm text-ink-subtle">Belum ada pengeluaran di bulan ini.</p>
        </div>
      </section>
    );
  }

  const segments = buildDonutSegments(items, totalExpense);

  return (
    <section className="flex flex-col gap-5 rounded-2xl border border-line bg-surface p-4 shadow-card sm:p-5">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-sm font-semibold text-ink">Pengeluaran per Kategori</h2>
        <span className="text-xs text-ink-subtle">{items.length} kategori</span>
      </div>

      <div className="flex flex-col items-center gap-6 sm:flex-row sm:items-center">
        <div className="relative flex size-48 shrink-0 items-center justify-center">
          <svg viewBox="0 0 180 180" className="size-full -rotate-90" role="img" aria-label="Grafik pengeluaran per kategori">
            <circle cx="90" cy="90" r={RADIUS} fill="none" stroke="var(--surface-muted)" strokeWidth="20" />
            {segments.map(({ item, dashLength, offset }) => {
              const isDimmed = activeCategory !== null && activeCategory !== item.category;
              return (
                <circle
                  key={item.category}
                  cx="90"
                  cy="90"
                  r={RADIUS}
                  fill="none"
                  stroke={item.color}
                  strokeWidth={activeCategory === item.category ? "24" : "20"}
                  strokeDasharray={`${dashLength} ${CIRCUMFERENCE - dashLength}`}
                  strokeDashoffset={-offset}
                  className="cursor-pointer transition-all duration-200"
                  style={{ opacity: isDimmed ? 0.3 : 1 }}
                  onMouseEnter={() => setActiveCategory(item.category)}
                  onMouseLeave={() => setActiveCategory(null)}
                  onClick={() =>
                    setActiveCategory((current) => (current === item.category ? null : item.category))
                  }
                />
              );
            })}
          </svg>
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-5 text-center">
            <span className="max-w-full truncate text-[11px] font-medium text-ink-muted">
              {highlighted === null ? "Total Keluar" : highlighted.label}
            </span>
            <span className="mt-0.5 text-sm font-semibold tabular-nums text-ink">
              {formatRupiah(highlighted === null ? totalExpense : highlighted.amount)}
            </span>
            {highlighted === null ? null : (
              <span className="text-[11px] font-medium tabular-nums text-ink-subtle">
                {highlighted.percentage}%
              </span>
            )}
          </div>
        </div>

        <ul className="flex w-full min-w-0 flex-1 flex-col gap-3">
          {items.map((item) => {
            const isHighlighted = activeCategory === item.category;
            return (
              <li
                key={item.category}
                onMouseEnter={() => setActiveCategory(item.category)}
                onMouseLeave={() => setActiveCategory(null)}
                className={`flex flex-col gap-1.5 rounded-xl px-2.5 py-1.5 transition-colors ${
                  isHighlighted ? "bg-surface-muted/80" : "hover:bg-surface-muted/40"
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="flex min-w-0 items-center gap-2">
                    <span
                      aria-hidden="true"
                      className="size-2.5 shrink-0 rounded-full"
                      style={{ backgroundColor: item.color }}
                    />
                    <span className="truncate font-medium text-ink">{item.label}</span>
                    <span className="shrink-0 text-ink-subtle">({item.count})</span>
                  </span>
                  <span className="flex shrink-0 items-center gap-2 tabular-nums">
                    <span className="font-medium text-ink">{formatRupiah(item.amount)}</span>
                    <span className="w-10 text-right text-ink-subtle">{item.percentage}%</span>
                  </span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-surface-muted">
                  <div
                    className="h-full rounded-full transition-[width] duration-300"
                    style={{ width: `${Math.max(item.percentage, 2)}%`, backgroundColor: item.color }}
                  />
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
