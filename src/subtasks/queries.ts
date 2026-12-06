import { requireSession } from "@/auth/session";
import type { Subtask } from "@/subtasks/schema";

const SUBTASK_COLUMNS = "id, task_id, user_id, title, urgency, deadline, status, created_at, completed_at, remind_d1_at, remind_d0_at";

export async function listSubtasks(): Promise<Subtask[]> {
  const { supabase } = await requireSession();
  const { data, error } = await supabase
    .from("subtasks")
    .select(SUBTASK_COLUMNS)
    .order("created_at", { ascending: true });
  if (error) throw new Error("Gagal memuat sub tugas.");
  return data;
}
