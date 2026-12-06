import type { JSX } from "react";
import { requireSession } from "@/auth/session";
import { CalendarWorkspace, type CalendarStaticEvent } from "@/calendar/calendar-workspace";
import { listRecurringBills, listTransactions } from "@/finance/queries";
import { now, toJakartaDateKey, toJakartaInputValue } from "@/lib/time";
import { listSubtasks } from "@/subtasks/queries";
import { listAllTasks } from "@/tasks/queries";

export const instant = false;

export default async function CalendarPage(): Promise<JSX.Element> {
  const [{ user }, allTasks, subtaskList, bills, transactions] = await Promise.all([
    requireSession(),
    listAllTasks(),
    listSubtasks(),
    listRecurringBills(),
    listTransactions(),
  ]);

  const todayDateKey = toJakartaDateKey(now());
  const initialMonthKey = todayDateKey.slice(0, 7);

  const taskTitleById = new Map<string, string>();
  const events: CalendarStaticEvent[] = [];

  for (const task of allTasks) {
    taskTitleById.set(task.id, task.title);
    if (task.deadline === null) continue;
    const inputVal = toJakartaInputValue(new Date(task.deadline));
    events.push({
      id: `task-${task.id}`,
      dateKey: inputVal.slice(0, 10),
      timeLabel: inputVal.slice(11, 16),
      title: task.title,
      subtitle: `#${task.short_id}`,
      kind: task.kind,
      urgency: task.urgency,
      isDone: task.status === "done",
    });
  }

  for (const subtask of subtaskList) {
    if (subtask.deadline === null) continue;
    const inputVal = toJakartaInputValue(new Date(subtask.deadline));
    const parentTitle = taskTitleById.get(subtask.task_id) ?? null;
    events.push({
      id: `sub-${subtask.id}`,
      dateKey: inputVal.slice(0, 10),
      timeLabel: inputVal.slice(11, 16),
      title: subtask.title,
      subtitle: parentTitle === null ? null : `Sub dari: ${parentTitle}`,
      kind: "subtask",
      urgency: subtask.urgency,
      isDone: subtask.status === "done",
    });
  }

  const paidBillMonths: string[] = [];
  for (const tx of transactions) {
    if (tx.recurring_bill_id !== null) {
      paidBillMonths.push(`${tx.recurring_bill_id}:${tx.occurred_on.slice(0, 7)}`);
    }
  }

  const phone = (user.user_metadata?.phone as string | undefined) || process.env.OWNER_PHONE || "";
  const name =
    (user.user_metadata?.full_name as string | undefined) ||
    (user.user_metadata?.name as string | undefined) ||
    user.email?.split("@")[0] ||
    "User";

  return (
    <CalendarWorkspace
      todayDateKey={todayDateKey}
      initialMonthKey={initialMonthKey}
      events={events}
      bills={bills}
      paidBillMonths={paidBillMonths}
      user={{ name, email: user.email ?? "", phone }}
    />
  );
}
