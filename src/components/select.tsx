import type { JSX, SelectHTMLAttributes } from "react";
import { ChevronDownIcon } from "@/components/icons";

type SelectProps = SelectHTMLAttributes<HTMLSelectElement> & {
  wrapperClassName?: string;
};

export function Select({ className = "", wrapperClassName = "", children, ...rest }: SelectProps): JSX.Element {
  return (
    <div className={`relative flex items-center ${wrapperClassName}`}>
      <select
        className={`w-full appearance-none rounded-xl border border-line bg-surface-muted pl-3 pr-9 text-sm text-ink outline-none transition-colors hover:border-line-strong focus:border-line-strong focus:ring-[3px] focus:ring-ring disabled:cursor-not-allowed disabled:opacity-50 ${className}`}
        {...rest}
      >
        {children}
      </select>
      <ChevronDownIcon className="pointer-events-none absolute right-3 size-4 text-ink-muted" />
    </div>
  );
}
