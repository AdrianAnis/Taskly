import type { JSX } from "react";
import { CheckIcon } from "@/components/icons";

type StatusToggleProps = {
  title: string;
  isDone: boolean;
  isDisabled: boolean;
  onToggle: () => void;
};

export function StatusToggle({ title, isDone, isDisabled, onToggle }: StatusToggleProps): JSX.Element {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={isDone}
      aria-label={isDone ? `Kembalikan ke aktif: ${title}` : `Tandai selesai: ${title}`}
      onClick={onToggle}
      disabled={isDisabled}
      className="group/toggle flex size-11 shrink-0 items-center justify-center rounded-full outline-none focus-visible:ring-[3px] focus-visible:ring-ring disabled:cursor-not-allowed"
    >
      <span
        className={`flex size-5 items-center justify-center rounded-full border-[1.5px] transition-all duration-200 ${
          isDone
            ? "scale-100 border-accent bg-accent text-on-accent"
            : "border-line-strong text-transparent group-hover/toggle:border-ink-muted group-hover/toggle:text-ink-muted"
        }`}
      >
        <CheckIcon className="size-3" strokeWidth={2.6} />
      </span>
    </button>
  );
}
