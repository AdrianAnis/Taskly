import type { DeadlineStatus } from "@/tasks/deadline-status";

export const DEADLINE_TONE_CLASSES: Record<DeadlineStatus, string> = {
  none: "text-ink-subtle",
  upcoming: "text-ink-muted",
  today: "bg-warning-soft text-warning",
  overdue: "bg-danger-soft text-danger",
};

export const DEADLINE_PREFIX: Record<DeadlineStatus, string | null> = {
  none: null,
  upcoming: null,
  today: "Hari ini ·",
  overdue: "Lewat ·",
};
