import type { Tables } from "@/lib/supabase/database.types";
import { taskInputSchema } from "@/tasks/schema";

export const subtaskInputSchema = taskInputSchema.omit({ kind: true });

export type Subtask = Pick<
  Tables<"subtasks">,
  "id" | "task_id" | "user_id" | "title" | "urgency" | "deadline" | "status" | "created_at" | "completed_at" | "remind_d1_at" | "remind_d0_at"
>;
