import { describe, expect, test } from "vitest";
import { buildMonthGrid, clampDueDayToMonth } from "./calendar-grid";

describe("calendar grid", () => {
  test("membangun grid Desember 2026 dimulai dari hari Senin dan kelipatan 7", () => {
    const cells = buildMonthGrid("2026-12");
    expect(cells.length % 7).toBe(0);
    expect(cells[0]).toEqual({ dateKey: "2026-11-30", dayNumber: 30, isCurrentMonth: false });
    expect(cells[1]).toEqual({ dateKey: "2026-12-01", dayNumber: 1, isCurrentMonth: true });
    const decDays = cells.filter((cell) => cell.isCurrentMonth);
    expect(decDays).toHaveLength(31);
  });

  test("menyesuaikan tanggal jatuh tempo 31 pada bulan Februari", () => {
    expect(clampDueDayToMonth("2026-02", 31)).toBe("2026-02-28");
    expect(clampDueDayToMonth("2028-02", 31)).toBe("2028-02-29");
    expect(clampDueDayToMonth("2026-12", 5)).toBe("2026-12-05");
  });
});
