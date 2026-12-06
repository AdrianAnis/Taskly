"use client";

import { useSyncExternalStore, type JSX } from "react";
import { MoonIcon, SunIcon } from "@/components/icons";

export type ThemeMode = "dark" | "light";

const STORAGE_KEY = "taskly-theme";
const THEME_EVENT = "taskly-theme-change";
const DARK_THEME_COLOR = "#171717";
const LIGHT_THEME_COLOR = "#fafafa";

function readClientTheme(): ThemeMode {
  if (typeof document === "undefined") return "dark";
  return document.documentElement.dataset.theme === "light" ? "light" : "dark";
}

function subscribeTheme(callback: () => void): () => void {
  window.addEventListener(THEME_EVENT, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(THEME_EVENT, callback);
    window.removeEventListener("storage", callback);
  };
}

function applyTheme(next: ThemeMode): void {
  if (next === "light") document.documentElement.dataset.theme = "light";
  else delete document.documentElement.dataset.theme;

  try {
    localStorage.setItem(STORAGE_KEY, next);
  } catch {
    return;
  }

  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta !== null) {
    meta.setAttribute("content", next === "light" ? LIGHT_THEME_COLOR : DARK_THEME_COLOR);
  }
  window.dispatchEvent(new Event(THEME_EVENT));
}

export function ThemeToggle(): JSX.Element {
  const theme = useSyncExternalStore<ThemeMode>(subscribeTheme, readClientTheme, () => "dark");

  return (
    <div className="flex items-center justify-between gap-3 rounded-2xl border border-line bg-surface-muted/60 p-3">
      <div className="min-w-0">
        <p className="text-[11px] font-medium text-ink-muted">Tampilan</p>
        <p className="text-xs font-medium text-ink">{theme === "light" ? "Mode Terang" : "Mode Gelap"}</p>
      </div>
      <div role="group" aria-label="Pilih tema" className="grid grid-cols-2 gap-1 rounded-xl border border-line bg-surface p-1">
        <button
          type="button"
          aria-pressed={theme === "dark"}
          onClick={() => applyTheme("dark")}
          className={`flex min-h-8 items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium transition-colors ${
            theme === "dark" ? "bg-surface-muted text-ink shadow-card" : "text-ink-muted hover:text-ink"
          }`}
        >
          <MoonIcon className="size-3.5" />
          Gelap
        </button>
        <button
          type="button"
          aria-pressed={theme === "light"}
          onClick={() => applyTheme("light")}
          className={`flex min-h-8 items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium transition-colors ${
            theme === "light" ? "bg-surface-muted text-ink shadow-card" : "text-ink-muted hover:text-ink"
          }`}
        >
          <SunIcon className="size-3.5" />
          Terang
        </button>
      </div>
    </div>
  );
}
