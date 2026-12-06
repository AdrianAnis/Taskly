"use server";

import { revalidatePath } from "next/cache";
import type { ZodError } from "zod";
import { getSession } from "@/auth/session";
import { fail, succeed, type ActionResult } from "@/lib/action-result";
import { now } from "@/lib/time";
import { subtaskInputSchema } from "@/subtasks/schema";
import { taskIdSchema, taskStatusSchema } from "@/tasks/schema";

const SESSION_EXPIRED = "Sesi berakhir. Silakan masuk lagi.";
const SAVE_FAILED = "Sub tugas gagal disimpan. Coba lagi sebentar.";
const NOT_FOUND = "Sub tugas tidak ditemukan. Muat ulang halaman.";

function readField(formData: FormData, name: string): string | undefined {
  const value = formData.get(name);
  return typeof value === "string" ? value : undefined;
}

function firstIssueMessage(error: ZodError): string {
  return error.issues[0]?.message ?? "Data sub tugas tidak valid.";
}

function parseSubtaskForm(formData: FormData) {
  return subtaskInputSchema.safeParse({
    title: readField(formData, "title"),
    urgency: readField(formData, "urgency"),
    deadline: readField(formData, "deadline"),
  });
}

export async function createSubtask(taskId: string, formData: FormData): Promise<ActionResult<null>> {
  const parentId = taskIdSchema.safeParse(taskId);
  if (!parentId.success) return fail(firstIssueMessage(parentId.error));
  const input = parseSubtaskForm(formData);
  if (!input.success) return fail(firstIssueMessage(input.error));
  const session = await getSession();
  if (session === null) return fail(SESSION_EXPIRED);
  const { error } = await session.supabase
    .from("subtasks")
    .insert({ ...input.data, task_id: parentId.data, user_id: session.user.id });
  if (error) return fail(SAVE_FAILED);
  revalidatePath("/");
  return succeed(null);
}

export async function updateSubtask(id: string, formData: FormData): Promise<ActionResult<null>> {
  const subtaskId = taskIdSchema.safeParse(id);
  if (!subtaskId.success) return fail(firstIssueMessage(subtaskId.error));
  const input = parseSubtaskForm(formData);
  if (!input.success) return fail(firstIssueMessage(input.error));
  const session = await getSession();
  if (session === null) return fail(SESSION_EXPIRED);
  const { data, error } = await session.supabase
    .from("subtasks")
    .update({ title: input.data.title, urgency: input.data.urgency, deadline: input.data.deadline, remind_d1_at: null, remind_d0_at: null })
    .eq("id", subtaskId.data)
    .select("id");
  if (error) return fail(SAVE_FAILED);
  if (data.length === 0) return fail(NOT_FOUND);
  revalidatePath("/");
  return succeed(null);
}

export async function setSubtaskStatus(id: string, status: string): Promise<ActionResult<null>> {
  const subtaskId = taskIdSchema.safeParse(id);
  const nextStatus = taskStatusSchema.safeParse(status);
  if (!subtaskId.success || !nextStatus.success) return fail("Perubahan status tidak valid.");
  const session = await getSession();
  if (session === null) return fail(SESSION_EXPIRED);
  const completedAt = nextStatus.data === "done" ? now().toISOString() : null;
  const { data, error } = await session.supabase
    .from("subtasks")
    .update({ status: nextStatus.data, completed_at: completedAt })
    .eq("id", subtaskId.data)
    .select("id");
  if (error) return fail(SAVE_FAILED);
  if (data.length === 0) return fail(NOT_FOUND);
  revalidatePath("/");
  return succeed(null);
}

export async function deleteSubtask(id: string): Promise<ActionResult<null>> {
  const subtaskId = taskIdSchema.safeParse(id);
  if (!subtaskId.success) return fail(firstIssueMessage(subtaskId.error));
  const session = await getSession();
  if (session === null) return fail(SESSION_EXPIRED);
  const { data, error } = await session.supabase
    .from("subtasks")
    .delete()
    .eq("id", subtaskId.data)
    .select("id");
  if (error) return fail("Sub tugas gagal dihapus. Coba lagi sebentar.");
  if (data.length === 0) return fail(NOT_FOUND);
  revalidatePath("/");
  return succeed(null);
}
