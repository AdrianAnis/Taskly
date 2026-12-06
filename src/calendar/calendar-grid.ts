export type CalendarCell = {
  dateKey: string;
  dayNumber: number;
  isCurrentMonth: boolean;
};

export const WEEKDAY_HEADERS = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"] as const;

function pad(value: number): string {
  return String(value).padStart(2, "0");
}

function toUtcDateKey(date: Date): string {
  return `${date.getUTCFullYear()}-${pad(date.getUTCMonth() + 1)}-${pad(date.getUTCDate())}`;
}

export function buildMonthGrid(monthKey: string): CalendarCell[] {
  const [yearStr, monthStr] = monthKey.split("-");
  const year = Number(yearStr);
  const monthIndex = Number(monthStr) - 1;

  const firstOfMonth = new Date(Date.UTC(year, monthIndex, 1));
  const lastOfMonth = new Date(Date.UTC(year, monthIndex + 1, 0));
  const daysInMonth = lastOfMonth.getUTCDate();

  const mondayBasedStart = (firstOfMonth.getUTCDay() + 6) % 7;
  const totalCells = Math.ceil((mondayBasedStart + daysInMonth) / 7) * 7;

  const cells: CalendarCell[] = [];
  for (let index = 0; index < totalCells; index += 1) {
    const dayOffset = index - mondayBasedStart;
    const cellDate = new Date(Date.UTC(year, monthIndex, 1 + dayOffset));
    cells.push({
      dateKey: toUtcDateKey(cellDate),
      dayNumber: cellDate.getUTCDate(),
      isCurrentMonth: cellDate.getUTCMonth() === monthIndex,
    });
  }
  return cells;
}

export function clampDueDayToMonth(monthKey: string, dueDay: number): string {
  const [yearStr, monthStr] = monthKey.split("-");
  const maxDay = new Date(Date.UTC(Number(yearStr), Number(monthStr), 0)).getUTCDate();
  const clamped = Math.min(Math.max(dueDay, 1), maxDay);
  return `${monthKey}-${pad(clamped)}`;
}
