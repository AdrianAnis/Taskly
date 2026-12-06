import type { JSX, ReactNode } from "react";
import { requireSession } from "@/auth/session";
import { RealtimeTasks } from "@/components/realtime-tasks";

export const instant = false;

export default async function AppLayout({ children }: { children: ReactNode }): Promise<JSX.Element> {
  await requireSession();
  return (
    <>
      <RealtimeTasks />
      {children}
    </>
  );
}
