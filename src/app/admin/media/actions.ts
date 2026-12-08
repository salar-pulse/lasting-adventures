"use server";

import { hasAdminSession } from "@/lib/admin-auth";
import { createMediaFolder, deleteMediaFolder, moveMedia, renameMedia, renameMediaFolder } from "@/lib/media";
import { revalidatePath } from "next/cache";

export type MediaActionState = { error?: string; saved?: boolean };

function saved(): MediaActionState {
  revalidatePath("/", "layout");
  return { saved: true };
}

export async function createMediaFolderAction(_state: MediaActionState, formData: FormData): Promise<MediaActionState> {
  if (!(await hasAdminSession())) return { error: "Sign in again." };
  const parent = String(formData.get("parent") ?? "").trim();
  const result = createMediaFolder(String(formData.get("name") ?? ""), parent || null);
  if (result.error) return { error: result.error };
  return saved();
}

export async function renameMediaFolderAction(_state: MediaActionState, formData: FormData): Promise<MediaActionState> {
  if (!(await hasAdminSession())) return { error: "Sign in again." };
  const result = renameMediaFolder(String(formData.get("id") ?? ""), String(formData.get("name") ?? ""));
  if (result.error) return { error: result.error };
  return saved();
}

export async function deleteMediaFolderAction(_state: MediaActionState, formData: FormData): Promise<MediaActionState> {
  if (!(await hasAdminSession())) return { error: "Sign in again." };
  const result = deleteMediaFolder(String(formData.get("id") ?? ""));
  if (result.error) return { error: result.error };
  return saved();
}

export async function renameMediaAction(_state: MediaActionState, formData: FormData): Promise<MediaActionState> {
  if (!(await hasAdminSession())) return { error: "Sign in again." };
  const result = await renameMedia(String(formData.get("url") ?? ""), {
    park: String(formData.get("park") ?? ""),
    date: String(formData.get("date") ?? ""),
    code: String(formData.get("code") ?? ""),
    title: String(formData.get("title") ?? ""),
  });
  if (result.error) return { error: result.error };
  return saved();
}

export async function moveMediaAction(_state: MediaActionState, formData: FormData): Promise<MediaActionState> {
  if (!(await hasAdminSession())) return { error: "Sign in again." };
  const folder = String(formData.get("folder") ?? "").trim();
  const urls = formData.getAll("url").map((value) => String(value));
  const result = moveMedia(urls, folder || null);
  if (result.error) return { error: result.error };
  return saved();
}
