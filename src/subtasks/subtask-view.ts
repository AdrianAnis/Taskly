import { formatJakartaDateTime, toJakartaInputValue } from "@/lib/time";
import type { Subtask } from "@/subtasks/schema";
import { getDeadlineStatus, type DeadlineStatus } from "@/tasks/deadline-status";
import { compareTasks } from "@/tasks/sort";
import type { Urgency } from "@/tasks/schema";

export type SubtaskView = {
  id: string;
  title: string;
  urgency: Urgency;
  isDone: boolean;
  deadlineLabel: string | null;
  deadlineInput: string;
  deadlineStatus: DeadlineStatus;
};

export function toSubtaskView(subtask: Subtask, currentTime: Date): SubtaskView {
  const deadlineDate = subtask.deadline === null ? null : new Date(subtask.deadline);
  const isDone = subtask.status === "done";
  return {
    id: subtask.id,
    title: subtask.title,
    urgency: subtask.urgency,
    isDone,
    deadlineLabel: deadlineDate === null ? null : formatJakartaDateTime(deadlineDate),
    deadlineInput: deadlineDate === null ? "" : toJakartaInputValue(deadlineDate),
    deadlineStatus: isDone ? "none" : getDeadlineStatus(subtask.deadline, currentTime),
  };
}

export function toSubtaskViews(subtasks: readonly Subtask[], currentTime: Date): SubtaskView[] {
  const pending = subtasks.filter((subtask) => subtask.status === "todo").sort(compareTasks);
  const finished = subtasks.filter((subtask) => subtask.status === "done");
  return [...pending, ...finished].map((subtask) => toSubtaskView(subtask, currentTime));
}
