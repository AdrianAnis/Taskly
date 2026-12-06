"use client";

import { useState, type JSX } from "react";
import { Button } from "@/components/button";
import { ChevronDownIcon, PlusIcon } from "@/components/icons";
import { createSubtask } from "@/subtasks/actions";
import { SubtaskItem } from "@/subtasks/subtask-item";
import type { SubtaskView } from "@/subtasks/subtask-view";
import { TaskForm } from "@/tasks/task-form";

type SubtaskSectionProps = {
  taskId: string;
  subtasks: readonly SubtaskView[];
};

export function SubtaskSection({ taskId, subtasks }: SubtaskSectionProps): JSX.Element {
  const [isOpen, setIsOpen] = useState(false);
  const [isAdding, setIsAdding] = useState(false);
  const doneCount = subtasks.filter((subtask) => subtask.isDone).length;
  const panelId = `subtasks-${taskId}`;
  const label = subtasks.length === 0 ? "Sub tugas" : `Sub tugas ${doneCount}/${subtasks.length}`;

  return (
    <div className="flex flex-col gap-1">
      <button
        type="button"
        aria-expanded={isOpen}
        aria-controls={panelId}
        onClick={() => setIsOpen((current) => !current)}
        className="flex min-h-11 w-fit items-center gap-1.5 rounded-lg text-xs font-medium text-ink-muted outline-none transition-colors hover:text-ink focus-visible:ring-[3px] focus-visible:ring-ring"
      >
        <ChevronDownIcon className={`size-3.5 transition-transform duration-150 ${isOpen ? "rotate-180" : ""}`} />
        {label}
      </button>
      {isOpen ? (
        <div id={panelId} className="animate-enter flex flex-col gap-1 border-l border-line pl-2">
          {subtasks.length === 0 ? null : (
            <ul className="flex flex-col">
              {subtasks.map((subtask) => (
                <SubtaskItem key={subtask.id} subtask={subtask} />
              ))}
            </ul>
          )}
          {isAdding ? (
            <div className="animate-enter rounded-xl bg-surface-muted/60 p-3">
              <TaskForm
                idPrefix={`add-sub-${taskId}`}
                submitLabel="Tambah"
                titleLabel="Nama sub tugas"
                titlePlaceholder="Tambah sub tugas"
                onSubmit={(formData) => createSubtask(taskId, formData)}
                onSuccess={() => setIsAdding(false)}
                onCancel={() => setIsAdding(false)}
              />
            </div>
          ) : (
            <Button variant="ghost" onClick={() => setIsAdding(true)} className="w-fit">
              <PlusIcon />
              Tambah sub tugas
            </Button>
          )}
        </div>
      ) : null}
    </div>
  );
}
