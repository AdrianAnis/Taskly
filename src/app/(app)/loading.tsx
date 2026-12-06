import type { JSX } from "react";

export default function AppLoading(): JSX.Element {
  return (
    <div className="flex min-h-dvh w-full flex-col lg:flex-row">
      <div className="hidden h-dvh w-64 shrink-0 border-r border-line bg-surface/70 p-4 lg:block">
        <div className="mb-6 h-8 w-28 animate-pulse rounded-lg bg-surface-muted" />
        <div className="mb-5 h-11 w-full animate-pulse rounded-xl bg-surface-muted" />
        <div className="flex flex-col gap-2">
          <div className="h-10 w-full animate-pulse rounded-xl bg-surface-muted/70" />
          <div className="h-10 w-full animate-pulse rounded-xl bg-surface-muted/50" />
          <div className="h-10 w-full animate-pulse rounded-xl bg-surface-muted/50" />
          <div className="h-10 w-full animate-pulse rounded-xl bg-surface-muted/50" />
          <div className="h-10 w-full animate-pulse rounded-xl bg-surface-muted/50" />
        </div>
      </div>

      <div className="flex min-w-0 flex-1 flex-col gap-6 px-4 pt-6 sm:px-6 lg:px-10 lg:pt-8">
        <div className="flex flex-col gap-2">
          <div className="h-7 w-44 animate-pulse rounded-lg bg-surface-muted" />
          <div className="h-4 w-56 animate-pulse rounded-md bg-surface-muted/60" />
        </div>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <div className="h-28 animate-pulse rounded-2xl border border-line bg-surface" />
          <div className="h-28 animate-pulse rounded-2xl border border-line bg-surface" />
          <div className="h-28 animate-pulse rounded-2xl border border-line bg-surface" />
          <div className="h-28 animate-pulse rounded-2xl border border-line bg-surface" />
        </div>
        <div className="h-64 animate-pulse rounded-2xl border border-line bg-surface" />
      </div>
    </div>
  );
}
