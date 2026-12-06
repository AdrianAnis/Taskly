import type { JSX } from "react";
import { requireSession } from "@/auth/session";
import { formatJakartaFullDate, now } from "@/lib/time";
import { groupSubtasksByTask } from "@/subtasks/group-by-task";
import { listSubtasks } from "@/subtasks/queries";
import { DashboardWorkspace } from "@/tasks/dashboard-workspace";
import { listAllTasks } from "@/tasks/queries";
import { DEFAULT_KIND, taskKindSchema } from "@/tasks/schema";
import { sortTasks } from "@/tasks/sort";
import { toTaskView } from "@/tasks/task-view";

export const instant = false;

type DashboardPageProps = {
  searchParams: Promise<{ tab?: string }>;
};

export default async function DashboardPage({ searchParams }: DashboardPageProps): Promise<JSX.Element> {
  const [{ tab }, { user }, allTasks, subtaskList] = await Promise.all([
    searchParams,
    requireSession(),
    listAllTasks(),
    listSubtasks(),
  ]);

  const parsedKind = taskKindSchema.safeParse(tab);
  const initialKind = parsedKind.success ? parsedKind.data : DEFAULT_KIND;
  const currentTime = now();
  const subtasksByTask = groupSubtasksByTask(subtaskList);

  const activeTasks = sortTasks(allTasks.filter((task) => task.status === "todo")).map((task) =>
    toTaskView(task, currentTime, subtasksByTask.get(task.id)),
  );
  const completedTasks = allTasks
    .filter((task) => task.status === "done")
    .sort((first, second) => Date.parse(second.completed_at ?? second.created_at) - Date.parse(first.completed_at ?? first.created_at))
    .map((task) => toTaskView(task, currentTime, subtasksByTask.get(task.id)));

  const phone = (user.user_metadata?.phone as string | undefined) || process.env.OWNER_PHONE || "";
  const name =
    (user.user_metadata?.full_name as string | undefined) ||
    (user.user_metadata?.name as string | undefined) ||
    user.email?.split("@")[0] ||
    "User";

  return (
    <DashboardWorkspace
      initialKind={initialKind}
      todayLabel={formatJakartaFullDate(currentTime)}
      activeTasks={activeTasks}
      completedTasks={completedTasks}
      user={{ name, email: user.email ?? "", phone }}
    />
  );
}
