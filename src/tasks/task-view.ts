import { formatJakartaDateTime, formatJakartaLongDate, toJakartaDateKey, toJakartaInputValue } from "@/lib/time";
import { toSubtaskViews, type SubtaskView } from "@/subtasks/subtask-view";
import type { Subtask } from "@/subtasks/schema";
import { getDeadlineStatus, type DeadlineStatus } from "@/tasks/deadline-status";
import type { Task, TaskKind, Urgency } from "@/tasks/schema";

export const NO_DEADLINE_KEY = "no-deadline";

export type TaskView = {
  id: string;
  shortId: number;
  title: string;
  kind: TaskKind;
  urgency: Urgency;
  isDone: boolean;
  deadlineLabel: string | null;
  deadlineInput: string;
  deadlineStatus: DeadlineStatus;
  groupKey: string;
  groupHeading: string;
  isOverdue: boolean;
  isToday: boolean;
  isUpcoming: boolean;
  subtasks: SubtaskView[];
};

export function toTaskView(task: Task, currentTime: Date, subtasks: readonly Subtask[] = []): TaskView {
  const deadlineDate = task.deadline === null ? null : new Date(task.deadline);
  const isDone = task.status === "done";
  const todayKey = toJakartaDateKey(currentTime);
  const groupKey = deadlineDate === null ? NO_DEADLINE_KEY : toJakartaDateKey(deadlineDate);
  const isOverdue = deadlineDate !== null && groupKey < todayKey;
  const isToday = deadlineDate !== null && groupKey === todayKey;
  const isUpcoming = deadlineDate !== null && groupKey > todayKey;

  return {
    id: task.id,
    shortId: task.short_id,
    title: task.title,
    kind: task.kind,
    urgency: task.urgency,
    isDone,
    deadlineLabel: deadlineDate === null ? null : formatJakartaDateTime(deadlineDate),
    deadlineInput: deadlineDate === null ? "" : toJakartaInputValue(deadlineDate),
    deadlineStatus: isDone ? "none" : getDeadlineStatus(task.deadline, currentTime),
    groupKey,
    groupHeading: deadlineDate === null ? "Tanpa deadline" : formatJakartaLongDate(deadlineDate, currentTime),
    isOverdue,
    isToday,
    isUpcoming,
    subtasks: toSubtaskViews(subtasks, currentTime),
  };
}
