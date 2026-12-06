"use client";

import { useState, useTransition, type JSX } from "react";
import { Button } from "@/components/button";
import { TrashIcon } from "@/components/icons";
import { deleteCompletedTasks } from "@/tasks/actions";
import type { TaskKind } from "@/tasks/schema";

type ClearCompletedButtonProps = {
  kind: TaskKind;
  count: number;
  noun: string;
};

export function ClearCompletedButton({ kind, count, noun }: ClearCompletedButtonProps): JSX.Element {
  const [isConfirming, setIsConfirming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function confirmClear(): void {
    startTransition(async () => {
      const result = await deleteCompletedTasks(kind);
      setError(result.ok ? null : result.error);
      if (result.ok) setIsConfirming(false);
    });
  }

  if (!isConfirming) {
    return (
      <Button variant="ghost" onClick={() => setIsConfirming(true)} className="text-xs text-ink-muted hover:text-danger">
        <TrashIcon className="size-3.5" />
        Hapus semua
      </Button>
    );
  }

  return (
    <div className="animate-enter flex flex-col items-end gap-1.5" role="group" aria-label="Konfirmasi hapus riwayat">
      <div className="flex flex-wrap items-center justify-end gap-2">
        <span className="text-xs text-ink-muted">Hapus {count} {noun}?</span>
        <Button variant="ghost" onClick={() => setIsConfirming(false)} disabled={isPending}>
          Batal
        </Button>
        <Button variant="danger" onClick={confirmClear} isLoading={isPending}>
          Hapus semua
        </Button>
      </div>
      {error === null ? null : (
        <p role="alert" className="text-xs text-danger">
          {error}
        </p>
      )}
    </div>
  );
}