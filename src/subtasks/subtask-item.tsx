"use client";

import { useOptimistic, useState, useTransition, type JSX } from "react";
import { Badge } from "@/components/badge";
import { Button } from "@/components/button";
import { ClockIcon, PencilIcon, TrashIcon } from "@/components/icons";
import type { ActionResult } from "@/lib/action-result";
import { deleteSubtask, setSubtaskStatus, updateSubtask } from "@/subtasks/actions";
import type { SubtaskView } from "@/subtasks/subtask-view";
import { DEADLINE_PREFIX, DEADLINE_TONE_CLASSES } from "@/tasks/deadline-style";
import { StatusToggle } from "@/tasks/status-toggle";
import { TaskForm } from "@/tasks/task-form";
import { URGENCY_BADGE_CLASSES, URGENCY_DOT_CLASSES, URGENCY_LABELS } from "@/tasks/urgency-style";

type ItemMode = "view" | "edit" | "confirm-delete";

export function SubtaskItem({ subtask }: { subtask: SubtaskView }): JSX.Element {
  const [mode, setMode] = useState<ItemMode>("view");
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const [isDone, setOptimisticDone] = useOptimistic(subtask.isDone);

  function runAction(action: () => Promise<ActionResult<null>>, onStart?: () => void): void {
    startTransition(async () => {
      onStart?.();
      const result = await action();
      setError(result.ok ? null : result.error);
    });
  }

  function toggleDone(): void {
    const nextStatus = isDone ? "todo" : "done";
    runAction(() => setSubtaskStatus(subtask.id, nextStatus), () => setOptimisticDone(!isDone));
  }

  if (mode === "edit") {
    return (
      <li className="animate-enter rounded-xl bg-surface-muted/60 p-3">
        <TaskForm
          idPrefix={`edit-sub-${subtask.id}`}
          submitLabel="Simpan"
          titleLabel="Nama sub tugas"
          defaults={{ title: subtask.title, urgency: subtask.urgency, deadline: subtask.deadlineInput }}
          onSubmit={(formData) => updateSubtask(subtask.id, formData)}
          onSuccess={() => setMode("view")}
          onCancel={() => setMode("view")}
        />
      </li>
    );
  }

  const prefix = DEADLINE_PREFIX[subtask.deadlineStatus];

  return (
    <li className={`animate-enter flex flex-wrap items-start gap-x-1 transition-opacity duration-200 ${isPending ? "opacity-60" : ""}`}>
      <StatusToggle title={subtask.title} isDone={isDone} isDisabled={isPending} onToggle={toggleDone} />
      <div className="flex min-w-0 flex-1 flex-col gap-1 py-2.5">
        <p className={`text-sm leading-snug break-words ${isDone ? "text-ink-subtle line-through" : "text-ink"}`}>{subtask.title}</p>
        <div className="flex flex-wrap items-center gap-2">
          <Badge className={URGENCY_BADGE_CLASSES[subtask.urgency]}>
            <span aria-hidden="true" className={`size-1.5 rounded-full ${URGENCY_DOT_CLASSES[subtask.urgency]}`} />
            {URGENCY_LABELS[subtask.urgency]}
          </Badge>
          {subtask.deadlineLabel === null ? null : (
            <Badge className={DEADLINE_TONE_CLASSES[subtask.deadlineStatus]}>
              <ClockIcon className="size-3.5" />
              {prefix === null ? null : <span className="font-semibold">{prefix}</span>}
              <time>{subtask.deadlineLabel}</time>
            </Badge>
          )}
        </div>
        {error === null ? null : (
          <p role="alert" className="text-sm text-danger">
            {error}
          </p>
        )}
      </div>
      {mode === "confirm-delete" ? (
        <div className="animate-enter flex shrink-0 items-center gap-1" role="group" aria-label="Konfirmasi hapus">
          <Button variant="ghost" onClick={() => setMode("view")} disabled={isPending}>
            Batal
          </Button>
          <Button variant="danger" onClick={() => runAction(() => deleteSubtask(subtask.id))} isLoading={isPending}>
            Hapus
          </Button>
        </div>
      ) : (
        <div className="flex shrink-0 items-center">
          <Button variant="ghost" size="icon" aria-label={`Ubah: ${subtask.title}`} onClick={() => setMode("edit")} disabled={isPending}>
            <PencilIcon />
          </Button>
          <Button variant="ghost" size="icon" aria-label={`Hapus: ${subtask.title}`} onClick={() => setMode("confirm-delete")} disabled={isPending} className="hover:text-danger">
            <TrashIcon />
          </Button>
        </div>
      )}
    </li>
  );
}
