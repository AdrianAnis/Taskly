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
      <div className="flex min-h-[50dvh] flex-1 flex-col items-center justify-center gap-4 px-6 py-16 text-center">
        <div className="flex size-16 items-center justify-center rounded-2xl border border-line bg-surface text-ink-subtle shadow-card">
          <CheckSquareIcon className="size-8" strokeWidth={1.6} />
        </div>
        <p className="text-base font-medium text-ink-muted">{emptyMessage}</p>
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
