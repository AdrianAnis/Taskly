import type { Subtask } from "@/subtasks/schema";

export function groupSubtasksByTask(subtasks: readonly Subtask[]): Map<string, Subtask[]> {
  const grouped = new Map<string, Subtask[]>();
  for (const subtask of subtasks) {
    const siblings = grouped.get(subtask.task_id);
    if (siblings === undefined) grouped.set(subtask.task_id, [subtask]);
    else siblings.push(subtask);
  }
  return grouped;
}
