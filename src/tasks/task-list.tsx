import type { JSX } from "react";
import { CheckSquareIcon } from "@/components/icons";
import { TaskItem } from "@/tasks/task-item";
import type { TaskView } from "@/tasks/task-view";

type TaskListProps = {
  tasks: readonly TaskView[];
  emptyMessage: string;
};

export function TaskList({ tasks, emptyMessage }: TaskListProps): JSX.Element {
  if (tasks.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 py-14 text-center text-sm text-ink-subtle">
        <CheckSquareIcon className="size-7 text-ink-subtle/60" />
        <p>{emptyMessage}</p>
      </div>
    );
  }

  return (
    <ul className="flex flex-col divide-y divide-line overflow-hidden rounded-2xl border border-line bg-surface shadow-card">
      {tasks.map((task) => (
        <TaskItem key={task.id} task={task} />
      ))}
    </ul>
  );
}
