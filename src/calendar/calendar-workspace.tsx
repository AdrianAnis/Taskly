"use client";

import Link from "next/link";
import { useMemo, useState, type JSX } from "react";
import { buildMonthGrid, clampDueDayToMonth, WEEKDAY_HEADERS } from "@/calendar/calendar-grid";
import { AppShell } from "@/components/app-shell";
import { Badge } from "@/components/badge";
import { ChevronLeftIcon, ChevronRightIcon } from "@/components/icons";
import { formatRupiah, type RecurringBill } from "@/finance/schema";
import { formatMonthLabel, formatOccurredDate, shiftMonthKey } from "@/finance/summary";
import type { UserProfile } from "@/tasks/dashboard-sidebar";
import type { Urgency } from "@/tasks/schema";
import { URGENCY_LABELS } from "@/tasks/urgency-style";

export type CalendarEventKind = "tugas" | "aktivitas" | "subtask" | "bill";

export type CalendarStaticEvent = {
  id: string;
  dateKey: string;
  timeLabel: string | null;
  title: string;
  subtitle: string | null;
  kind: "tugas" | "aktivitas" | "subtask";
  urgency: Urgency;
  isDone: boolean;
};

type CalendarEvent =
  | CalendarStaticEvent
  | {
      id: string;
      dateKey: string;
      timeLabel: null;
      title: string;
      subtitle: string;
      kind: "bill";
      amount: number;
      isDone: boolean;
    };

type CalendarWorkspaceProps = {
  todayDateKey: string;
  initialMonthKey: string;
  events: readonly CalendarStaticEvent[];
  bills: readonly RecurringBill[];
  paidBillMonths: readonly string[];
  user: UserProfile;
};

const KIND_STYLE: Record<CalendarEventKind, { label: string; dot: string; pill: string }> = {
  tugas: {
    label: "Tugas",
    dot: "bg-urgency-banget",
    pill: "bg-urgency-banget-soft text-urgency-banget",
  },
  aktivitas: {
    label: "Aktivitas",
    dot: "bg-urgency-sedang",
    pill: "bg-urgency-sedang-soft text-urgency-sedang",
  },
  subtask: {
    label: "Sub tugas",
    dot: "bg-urgency-ringan",
    pill: "bg-urgency-ringan-soft text-urgency-ringan",
  },
  bill: {
    label: "Tagihan Rutin",
    dot: "bg-success",
    pill: "bg-success/15 text-success",
  },
};

const ALL_KINDS: readonly CalendarEventKind[] = ["tugas", "aktivitas", "subtask", "bill"];

export function CalendarWorkspace({
  todayDateKey,
  initialMonthKey,
  events,
  bills,
  paidBillMonths,
  user,
}: CalendarWorkspaceProps): JSX.Element {
  const [monthKey, setMonthKey] = useState(initialMonthKey);
  const [selectedDateKey, setSelectedDateKey] = useState(todayDateKey);
  const [visibleKinds, setVisibleKinds] = useState<ReadonlySet<CalendarEventKind>>(() => new Set(ALL_KINDS));

  const paidSet = useMemo(() => new Set(paidBillMonths), [paidBillMonths]);
  const cells = useMemo(() => buildMonthGrid(monthKey), [monthKey]);

  const eventsByDate = useMemo(() => {
    const map = new Map<string, CalendarEvent[]>();

    function push(event: CalendarEvent): void {
      if (!visibleKinds.has(event.kind)) return;
      const list = map.get(event.dateKey);
      if (list === undefined) map.set(event.dateKey, [event]);
      else list.push(event);
    }

    for (const event of events) push(event);

    if (visibleKinds.has("bill")) {
      const monthsInGrid = new Set(cells.map((cell) => cell.dateKey.slice(0, 7)));
      for (const gridMonth of monthsInGrid) {
        for (const bill of bills) {
          const dateKey = clampDueDayToMonth(gridMonth, bill.due_day);
          const isPaid = paidSet.has(`${bill.id}:${gridMonth}`);
          push({
            id: `bill-${bill.id}-${gridMonth}`,
            dateKey,
            timeLabel: null,
            title: bill.title,
            subtitle: isPaid ? "Lunas bulan ini" : "Belum dibayar",
            kind: "bill",
            amount: bill.amount,
            isDone: isPaid,
          });
        }
      }
    }

    return map;
  }, [events, bills, cells, visibleKinds, paidSet]);

  const selectedEvents = eventsByDate.get(selectedDateKey) ?? [];

  function toggleKind(kind: CalendarEventKind): void {
    setVisibleKinds((current) => {
      const next = new Set(current);
      if (next.has(kind)) next.delete(kind);
      else next.add(kind);
      return next;
    });
  }

  function jumpToToday(): void {
    setMonthKey(initialMonthKey);
    setSelectedDateKey(todayDateKey);
  }

  return (
    <AppShell activeRoute="calendar" user={user}>
      <header className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
        <div className="flex flex-col gap-0.5 sm:gap-1">
          <h1 className="text-xl font-semibold tracking-tight text-ink sm:text-[26px]">Kalender</h1>
          <p className="text-xs text-ink-muted sm:text-sm">Jadwal deadline tugas, aktivitas, sub tugas, dan tagihan bulanan</p>
        </div>

        <div className="flex w-full shrink-0 items-center gap-2 sm:w-auto">
          <button
            type="button"
            onClick={jumpToToday}
            className="min-h-10 shrink-0 whitespace-nowrap rounded-xl border border-line bg-surface px-3 text-xs font-medium text-ink transition-colors hover:border-line-strong hover:bg-surface-muted sm:px-3.5"
          >
            Hari Ini
          </button>
          <div className="flex min-w-0 flex-1 items-center justify-between gap-1 rounded-xl border border-line bg-surface p-1 sm:flex-initial">
            <button
              type="button"
              onClick={() => setMonthKey((current) => shiftMonthKey(current, -1))}
              aria-label="Bulan sebelumnya"
              className="flex size-9 shrink-0 items-center justify-center rounded-lg text-ink-muted transition-colors hover:bg-surface-muted hover:text-ink"
            >
              <ChevronLeftIcon className="size-4" />
            </button>
            <span className="truncate whitespace-nowrap px-1.5 text-center text-sm font-medium text-ink sm:min-w-36 sm:px-2">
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
        </div>
      </header>

      <div className="flex flex-wrap items-center gap-2">
        {ALL_KINDS.map((kind) => {
          const isSelected = visibleKinds.has(kind);
          const style = KIND_STYLE[kind];
          return (
            <button
              key={kind}
              type="button"
              aria-pressed={isSelected}
              onClick={() => toggleKind(kind)}
              className={`inline-flex min-h-9 items-center gap-2 rounded-xl border px-3 text-xs font-medium transition-colors ${
                isSelected
                  ? "border-line-strong bg-surface-muted text-ink"
                  : "border-line bg-surface text-ink-subtle opacity-60 hover:opacity-100"
              }`}
            >
              <span aria-hidden="true" className={`size-2 rounded-full ${style.dot}`} />
              {style.label}
            </button>
          );
        })}
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_340px] xl:items-start">
        <section className="overflow-hidden rounded-2xl border border-line bg-surface shadow-card">
          <div className="grid grid-cols-7 border-b border-line bg-surface-muted/40">
            {WEEKDAY_HEADERS.map((day) => (
              <div key={day} className="px-2 py-2.5 text-center text-xs font-medium text-ink-muted">
                {day}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 divide-x divide-y divide-line">
            {cells.map((cell) => {
              const dayEvents = eventsByDate.get(cell.dateKey) ?? [];
              const isToday = cell.dateKey === todayDateKey;
              const isSelected = cell.dateKey === selectedDateKey;
              return (
                <button
                  key={cell.dateKey}
                  type="button"
                  onClick={() => setSelectedDateKey(cell.dateKey)}
                  className={`flex min-h-14 flex-col items-stretch gap-1 p-1.5 text-left transition-colors sm:min-h-28 sm:p-2 ${
                    isSelected ? "bg-surface-muted/80" : "hover:bg-surface-muted/35"
                  } ${cell.isCurrentMonth ? "" : "opacity-40"}`}
                >
                  <div className="flex items-center justify-between">
                    <span
                      className={`flex size-6 items-center justify-center rounded-full text-xs font-medium tabular-nums ${
                        isToday
                          ? "bg-accent font-semibold text-on-accent"
                          : isSelected
                            ? "text-ink font-semibold"
                            : "text-ink-muted"
                      }`}
                    >
                      {cell.dayNumber}
                    </span>
                    {dayEvents.length > 0 ? (
                      <span className="text-[10px] tabular-nums text-ink-subtle sm:hidden">
                        {dayEvents.length}
                      </span>
                    ) : null}
                  </div>

                  <div className="hidden flex-col gap-1 sm:flex">
                    {dayEvents.slice(0, 3).map((event) => (
                      <span
                        key={event.id}
                        className={`truncate rounded-md px-1.5 py-0.5 text-[11px] font-medium leading-tight ${KIND_STYLE[event.kind].pill} ${
                          event.isDone ? "opacity-55 line-through" : ""
                        }`}
                      >
                        {event.title}
                      </span>
                    ))}
                    {dayEvents.length > 3 ? (
                      <span className="px-1 text-[10px] font-medium text-ink-subtle">
                        +{dayEvents.length - 3} lagi
                      </span>
                    ) : null}
                  </div>

                  {dayEvents.length > 0 ? (
                    <div className="mt-auto flex flex-wrap gap-1 sm:hidden">
                      {dayEvents.slice(0, 4).map((event) => (
                        <span
                          key={event.id}
                          aria-hidden="true"
                          className={`size-1.5 rounded-full ${KIND_STYLE[event.kind].dot}`}
                        />
                      ))}
                    </div>
                  ) : null}
                </button>
              );
            })}
          </div>
        </section>

        <aside className="flex flex-col gap-4 rounded-2xl border border-line bg-surface p-4 shadow-card sm:p-5 xl:sticky xl:top-6">
          <div className="flex items-center justify-between gap-2 border-b border-line pb-3">
            <div>
              <h2 className="text-sm font-semibold text-ink">{formatOccurredDate(selectedDateKey)}</h2>
              <p className="text-xs text-ink-subtle">{selectedEvents.length} agenda terjadwal</p>
            </div>
            {selectedDateKey === todayDateKey ? (
              <Badge className="bg-accent-soft text-ink">Hari ini</Badge>
            ) : null}
          </div>

          {selectedEvents.length === 0 ? (
            <p className="py-8 text-center text-sm text-ink-subtle">Tidak ada agenda di tanggal ini.</p>
          ) : (
            <ul className="flex flex-col gap-2.5">
              {selectedEvents.map((event) => {
                const style = KIND_STYLE[event.kind];
                const href = event.kind === "bill" ? "/finance" : event.kind === "aktivitas" ? "/?tab=aktivitas" : "/";
                return (
                  <li key={event.id}>
                    <Link
                      href={href}
                      className="flex flex-col gap-1.5 rounded-xl border border-line bg-surface-muted/40 p-3 transition-colors hover:border-line-strong hover:bg-surface-muted/70"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[11px] font-medium ${style.pill}`}>
                          <span aria-hidden="true" className={`size-1.5 rounded-full ${style.dot}`} />
                          {style.label}
                        </span>
                        {event.kind === "bill" ? (
                          <span className="text-xs font-semibold tabular-nums text-ink">
                            {formatRupiah(event.amount)}
                          </span>
                        ) : event.timeLabel !== null ? (
                          <span className="text-xs tabular-nums text-ink-subtle">{event.timeLabel} WIB</span>
                        ) : null}
                      </div>
                      <p className={`text-sm font-medium ${event.isDone ? "text-ink-subtle line-through" : "text-ink"}`}>
                        {event.title}
                      </p>
                      <div className="flex items-center justify-between gap-2 text-xs text-ink-subtle">
                        <span className="truncate">
                          {event.subtitle ?? (event.isDone ? "Selesai" : "Aktif")}
                        </span>
                        {event.kind !== "bill" ? <span>{URGENCY_LABELS[event.urgency]}</span> : null}
                      </div>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </aside>
      </div>
    </AppShell>
  );
}
