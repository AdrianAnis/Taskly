import type { JSX } from "react";
import { requireSession } from "@/auth/session";
import { listRecurringBills, listTransactions } from "@/finance/queries";
import {
  computeCategoryBreakdown,
  computeMonthlySummary,
  filterTransactionsByMonth,
  formatMonthLabel,
} from "@/finance/summary";
import { formatJakartaFullDate, now, toJakartaDateKey } from "@/lib/time";
import { OverviewWorkspace } from "@/overview/overview-workspace";
import { groupSubtasksByTask } from "@/subtasks/group-by-task";
import { listSubtasks } from "@/subtasks/queries";
import { listAllTasks } from "@/tasks/queries";
import { sortTasks } from "@/tasks/sort";
import { toTaskView } from "@/tasks/task-view";

export const instant = false;

export default async function OverviewPage(): Promise<JSX.Element> {
  const [{ user }, allTasks, subtaskList, transactions, bills] = await Promise.all([
    requireSession(),
    listAllTasks(),
    listSubtasks(),
    listTransactions(),
    listRecurringBills(),
  ]);

  const currentTime = now();
  const todayDateKey = toJakartaDateKey(currentTime);
  const monthKey = todayDateKey.slice(0, 7);
  const subtasksByTask = groupSubtasksByTask(subtaskList);

  const activeTaskViews = sortTasks(allTasks.filter((task) => task.status === "todo")).map((task) =>
    toTaskView(task, currentTime, subtasksByTask.get(task.id)),
  );

  const dueTodayOrOverdue = activeTaskViews.filter((task) => task.isToday || task.isOverdue);
  const upcomingOrRest = activeTaskViews.filter((task) => !task.isToday && !task.isOverdue);
  const priorityTasks = [...dueTodayOrOverdue, ...upcomingOrRest].slice(0, 8);

  const monthlyTransactions = filterTransactionsByMonth(transactions, monthKey);
  const financeSummary = computeMonthlySummary(monthlyTransactions);
  const topCategories = computeCategoryBreakdown(monthlyTransactions).slice(0, 4);

  const paidBillIds = new Set<string>();
  for (const tx of monthlyTransactions) {
    if (tx.recurring_bill_id !== null) paidBillIds.add(tx.recurring_bill_id);
  }
  const unpaidBills = bills.filter((bill) => !paidBillIds.has(bill.id));

  const phone = (user.user_metadata?.phone as string | undefined) || process.env.OWNER_PHONE || "";
  const name =
    (user.user_metadata?.full_name as string | undefined) ||
    (user.user_metadata?.name as string | undefined) ||
    user.email?.split("@")[0] ||
    "User";

  return (
    <OverviewWorkspace
      todayLabel={formatJakartaFullDate(currentTime)}
      monthKey={monthKey}
      monthLabel={formatMonthLabel(monthKey)}
      user={{ name, email: user.email ?? "", phone }}
      priorityTasks={priorityTasks}
      stats={{
        dueTodayCount: dueTodayOrOverdue.length,
        overdueCount: activeTaskViews.filter((task) => task.isOverdue).length,
        activeTugasCount: activeTaskViews.filter((task) => task.kind === "tugas").length,
        activeAktivitasCount: activeTaskViews.filter((task) => task.kind === "aktivitas").length,
        activeSubtaskCount: subtaskList.filter((subtask) => subtask.status === "todo").length,
      }}
      financeSummary={financeSummary}
      topCategories={topCategories}
      unpaidBills={unpaidBills}
      totalBillsCount={bills.length}
      paidBillsCount={bills.length - unpaidBills.length}
    />
  );
}
