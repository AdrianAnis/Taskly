import { connection, NextResponse } from "next/server";
import { getServerEnv } from "@/lib/env";
import { sendWhatsAppMessage } from "@/lib/fonnte";
import { createServiceSupabase } from "@/lib/supabase/server";
import { now } from "@/lib/time";
import { selectDueReminders, type DueReminder } from "@/tasks/select-due";

type ReminderTable = "tasks" | "subtasks";
type ReminderResult = { id: string; status: "success" | "failed" | "sent_but_db_failed"; type?: string; reason?: string };
type ReminderTarget = { id: string; title: string; parentTitle: string | null };

const D0_PREFIX = "🚨 *HARI INI DEADLINE*";
const D1_PREFIX = "⚠️ *PENGINGAT H-1*";

function buildMessage(type: DueReminder["type"], label: string, target: ReminderTarget): string {
  const prefix = type === "H-0" ? D0_PREFIX : D1_PREFIX;
  const parent = target.parentTitle === null ? "" : `\nDari tugas: ${target.parentTitle}`;
  return `${prefix}\n\n${label}: *${target.title}*${parent}`;
}

async function deliverReminder(
  table: ReminderTable,
  label: string,
  target: ReminderTarget,
  type: DueReminder["type"],
  currentTime: Date,
): Promise<ReminderResult> {
  const env = getServerEnv();
  const sendResult = await sendWhatsAppMessage(env.OWNER_PHONE, buildMessage(type, label, target));
  if (!sendResult.ok) return { id: target.id, status: "failed", reason: sendResult.error };
  const marker = type === "H-0" ? { remind_d0_at: currentTime.toISOString() } : { remind_d1_at: currentTime.toISOString() };
  const { error } = await createServiceSupabase().from(table).update(marker).eq("id", target.id);
  if (error) return { id: target.id, status: "sent_but_db_failed" };
  return { id: target.id, status: "success", type };
}

async function remindTasks(currentTime: Date): Promise<ReminderResult[] | null> {
  const { data, error } = await createServiceSupabase()
    .from("tasks")
    .select("*")
    .eq("status", "todo")
    .not("deadline", "is", null);
  if (error) return null;
  const due = selectDueReminders(data, currentTime);
  const results: ReminderResult[] = [];
  for (const { task, type } of due) {
    const label = task.kind === "aktivitas" ? "Aktivitas" : "Tugas";
    results.push(await deliverReminder("tasks", label, { id: task.id, title: task.title, parentTitle: null }, type, currentTime));
  }
  return results;
}

async function remindSubtasks(currentTime: Date): Promise<ReminderResult[] | null> {
  const { data, error } = await createServiceSupabase()
    .from("subtasks")
    .select("*, tasks!inner(title, status)")
    .eq("status", "todo")
    .eq("tasks.status", "todo")
    .not("deadline", "is", null);
  if (error) return null;
  const due = selectDueReminders(data, currentTime);
  const results: ReminderResult[] = [];
  for (const { task: subtask, type } of due) {
    const target = { id: subtask.id, title: subtask.title, parentTitle: subtask.tasks.title };
    results.push(await deliverReminder("subtasks", "Sub tugas", target, type, currentTime));
  }
  return results;
}

export async function GET(request: Request): Promise<NextResponse> {
  await connection();
  const authHeader = request.headers.get("authorization");
  const env = getServerEnv();
  if (authHeader !== `Bearer ${env.CRON_SECRET}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const currentTime = now();
  const [taskResults, subtaskResults] = await Promise.all([remindTasks(currentTime), remindSubtasks(currentTime)]);
  if (taskResults === null || subtaskResults === null) {
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
  const results = [...taskResults, ...subtaskResults];
  return NextResponse.json({ processed: results.length, results });
}
