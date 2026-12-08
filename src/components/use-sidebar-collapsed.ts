"use client";

import { useSyncExternalStore } from "react";

const STORAGE_KEY = "taskly-sidebar-collapsed";
const SIDEBAR_EVENT = "taskly-sidebar-change";

function readCollapsed(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return localStorage.getItem(STORAGE_KEY) === "1";
  } catch {
    return false;
  }
}

function subscribeCollapsed(callback: () => void): () => void {
  window.addEventListener(SIDEBAR_EVENT, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(SIDEBAR_EVENT, callback);
    window.removeEventListener("storage", callback);
  };
}

function toggleCollapsed(): void {
  const next = !readCollapsed();
  try {
    localStorage.setItem(STORAGE_KEY, next ? "1" : "0");
  } catch {
    return;
  }
  window.dispatchEvent(new Event(SIDEBAR_EVENT));
}

export function useSidebarCollapsed(): { isCollapsed: boolean; toggle: () => void } {
  const isCollapsed = useSyncExternalStore(subscribeCollapsed, readCollapsed, () => false);
  return { isCollapsed, toggle: toggleCollapsed };
}
