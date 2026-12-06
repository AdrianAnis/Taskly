"use client";

import { useEffect, type JSX } from "react";
import { createPortal } from "react-dom";
import { XIcon } from "@/components/icons";
import { createTask } from "@/tasks/actions";
import type { TaskKind } from "@/tasks/schema";
import { TaskForm } from "@/tasks/task-form";

type TaskModalProps = {
  isOpen: boolean;
  kind: TaskKind;
  onClose: () => void;
};

export function TaskModal({ isOpen, kind, onClose }: TaskModalProps): JSX.Element | null {
  useEffect(() => {
    if (!isOpen) return;
    function handleKeyDown(event: KeyboardEvent): void {
      if (event.key === "Escape") onClose();
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const isActivity = kind === "aktivitas";
  const heading = isActivity ? "Tambah Aktivitas" : "Tambah Tugas";
  const titleLabel = isActivity ? "Judul aktivitas" : "Judul tugas";
  const titlePlaceholder = isActivity ? "Judul aktivitas, mis. Senin bersihkan kamar..." : "Judul tugas...";

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="task-modal-heading"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm"
    >
      <div className="animate-enter w-full max-w-md rounded-2xl border border-line bg-surface p-5 shadow-2xl sm:p-6">
        <div className="mb-4 flex items-center justify-between">
          <h2 id="task-modal-heading" className="text-base font-semibold tracking-tight text-ink">
            {heading}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup"
            className="flex size-9 items-center justify-center rounded-lg text-ink-muted transition-colors hover:bg-surface-muted hover:text-ink outline-none focus-visible:ring-[3px] focus-visible:ring-ring"
          >
            <XIcon className="size-4" />
          </button>
        </div>
        <TaskForm
          key={kind}
          idPrefix="modal-add"
          submitLabel="Tambah"
          titleLabel={titleLabel}
          titlePlaceholder={titlePlaceholder}
          hiddenFields={{ kind }}
          onSubmit={createTask}
          onSuccess={onClose}
        />
      </div>
    </div>,
    document.body,
  );
}
