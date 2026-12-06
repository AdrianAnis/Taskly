"use client";

import { useOptimistic, useState, useTransition, type JSX } from "react";
import { Badge } from "@/components/badge";
import { Button } from "@/components/button";
import { ClockIcon, PencilIcon, TrashIcon } from "@/components/icons";
import type { ActionResult } from "@/lib/action-result";
import { SubtaskSection } from "@/subtasks/subtask-section";
import { deleteTask, setTaskStatus } from "@/tasks/actions";
import { DEADLINE_PREFIX, DEADLINE_TONE_CLASSES } from "@/tasks/deadline-style";
import { StatusToggle } from "@/tasks/status-toggle";
import { TaskEditor } from "@/tasks/task-editor";
import type { TaskView } from "@/tasks/task-view";
import { URGENCY_BADGE_CLASSES, URGENCY_DOT_CLASSES, URGENCY_LABELS } from "@/tasks/urgency-style";

type ItemMode = "view" | "edit" | "confirm-delete";

export function TaskItem({ task }: { task: TaskView }): JSX.Element {
  const [mode, setMode] = useState<ItemMode>("view");
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const [isDone, setOptimisticDone] = useOptimistic(task.isDone);

  function runAction(action: () => Promise<ActionResult<null>>, onStart?: () => void): void {
    startTransition(async () => {
      onStart?.();
      const result = await action();
      setError(result.ok ? null : result.error);
    });
  }

  function toggleDone(): void {
    const nextStatus = isDone ? "todo" : "done";
    runAction(() => setTaskStatus(task.id, nextStatus), () => setOptimisticDone(!isDone));
  }

  if (mode === "edit") return <TaskEditor task={task} onClose={() => setMode("view")} />;

  return (
    <li
      className={`group animate-enter flex flex-wrap items-start gap-x-2 gap-y-1 px-2 py-2.5 transition-colors duration-150 hover:bg-surface-muted/35 sm:flex-nowrap sm:px-3.5 ${
        isPending ? "opacity-60" : ""
      }`}
    >
      <StatusToggle title={task.title} isDone={isDone} isDisabled={isPending} onToggle={toggleDone} />
      <div className="flex min-w-0 flex-1 flex-col gap-1 py-2">
        <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between md:gap-4">
          <p
            className={`min-w-0 text-[15px] leading-snug break-words transition-colors duration-200 ${
              isDone ? "text-ink-subtle line-through" : "font-medium text-ink"
            }`}
          >
            {task.title}
          </p>
          <TaskMeta task={task} />
        </div>
        <SubtaskSection taskId={task.id} subtasks={task.subtasks} />
        {error === null ? null : (
          <p role="alert" className="text-sm text-danger">
            {error}
          </p>
        )}
      </div>
      {mode === "confirm-delete" ? (
        <DeleteConfirm
          isPending={isPending}
          onCancel={() => setMode("view")}
          onConfirm={() => runAction(() => deleteTask(task.id))}
        />
      ) : (
        <ItemActions
          title={task.title}
          isDisabled={isPending}
          onEdit={() => setMode("edit")}
          onDelete={() => setMode("confirm-delete")}
        />
      )}
    </li>
  );
}

function TaskMeta({ task }: { task: TaskView }): JSX.Element {
  const prefix = DEADLINE_PREFIX[task.deadlineStatus];
  return (
    <div className="flex shrink-0 flex-wrap items-center gap-2">
      <Badge className={URGENCY_BADGE_CLASSES[task.urgency]}>
        <span aria-hidden="true" className={`size-1.5 rounded-full ${URGENCY_DOT_CLASSES[task.urgency]}`} />
        {URGENCY_LABELS[task.urgency]}
      </Badge>
      {task.deadlineLabel === null ? null : (
        <Badge className={DEADLINE_TONE_CLASSES[task.deadlineStatus]}>
          <ClockIcon className="size-3.5" />
          {prefix === null ? null : <span className="font-semibold">{prefix}</span>}
          <time>{task.deadlineLabel}</time>
        </Badge>
      )}
      <span className="text-xs text-ink-subtle tabular-nums">#{task.shortId}</span>
    </div>
  );
}

type ItemActionsProps = {
  title: string;
  isDisabled: boolean;
  onEdit: () => void;
  onDelete: () => void;
};

function ItemActions({ title, isDisabled, onEdit, onDelete }: ItemActionsProps): JSX.Element {
  return (
    <div className="flex shrink-0 items-center opacity-100 transition-opacity duration-150 sm:opacity-70 sm:group-focus-within:opacity-100 sm:group-hover:opacity-100">
      <Button variant="ghost" size="icon" aria-label={`Ubah: ${title}`} onClick={onEdit} disabled={isDisabled}>
        <PencilIcon />
      </Button>
      <Button
        variant="ghost"
        size="icon"
        aria-label={`Hapus: ${title}`}
        onClick={onDelete}
        disabled={isDisabled}
        className="hover:text-danger"
      >
        <TrashIcon />
      </Button>
    </div>
  );
}

type DeleteConfirmProps = {
  isPending: boolean;
  onCancel: () => void;
  onConfirm: () => void;
};

function DeleteConfirm({ isPending, onCancel, onConfirm }: DeleteConfirmProps): JSX.Element {
  return (
    <div
      className="animate-enter flex w-full shrink-0 items-center justify-end gap-1 pb-1 sm:w-auto sm:pb-0"
      role="group"
      aria-label="Konfirmasi hapus"
    >
      <Button variant="ghost" onClick={onCancel} disabled={isPending}>
        Batal
      </Button>
      <Button variant="danger" onClick={onConfirm} isLoading={isPending}>
        Hapus
      </Button>
    </div>
  );
}
