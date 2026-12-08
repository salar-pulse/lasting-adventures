"use server";

import { currentSession, startSession } from "@/lib/admin-auth";
import { changeStudioUserPassword, createStudioUser, deleteStudioUser, setStudioUserPassword, setStudioUserRole } from "@/lib/studio-users";
import { redirect } from "next/navigation";

export type UserFormState = { error?: string };

async function adminSession() {
  const session = await currentSession();
  if (!session) return { error: "Sign in again." } as const;
  if (session.role !== "admin") return { error: "Only an admin can do that." } as const;
  return { session };
}

function text(formData: FormData, key: string) {
  return String(formData.get(key) ?? "");
}

export async function createUserAction(_state: UserFormState, formData: FormData): Promise<UserFormState> {
  const gate = await adminSession();
  if ("error" in gate) return { error: gate.error };
  const result = createStudioUser({
    name: text(formData, "name"),
    email: text(formData, "email"),
    role: text(formData, "role").trim(),
    password: text(formData, "password"),
    confirm: text(formData, "confirm"),
  });
  if ("error" in result) return { error: result.error };
  redirect("/admin/users/?saved=created");
}

export async function deleteUserAction(_state: UserFormState, formData: FormData): Promise<UserFormState> {
  const gate = await adminSession();
  if ("error" in gate) return { error: gate.error };
  const result = deleteStudioUser(text(formData, "id").trim(), gate.session.id);
  if ("error" in result) return { error: result.error };
  redirect("/admin/users/?saved=deleted");
}

export async function setUserRoleAction(_state: UserFormState, formData: FormData): Promise<UserFormState> {
  const gate = await adminSession();
  if ("error" in gate) return { error: gate.error };
  const result = setStudioUserRole(text(formData, "id").trim(), text(formData, "role").trim());
  if ("error" in result) return { error: result.error };
  redirect("/admin/users/?saved=role");
}

export async function setUserPasswordAction(_state: UserFormState, formData: FormData): Promise<UserFormState> {
  const gate = await adminSession();
  if ("error" in gate) return { error: gate.error };
  const result = setStudioUserPassword(text(formData, "id").trim(), text(formData, "password"), text(formData, "confirm"));
  if ("error" in result) return { error: result.error };
  if (result.user.id === gate.session.id) await startSession(result.user.id, result.user.passwordVersion);
  redirect(result.user.id === gate.session.id ? "/admin/users/?saved=yours" : "/admin/users/?saved=password");
}

export async function changeOwnPasswordAction(_state: UserFormState, formData: FormData): Promise<UserFormState> {
  const session = await currentSession();
  if (!session) return { error: "Sign in again." };
  if (!session.email) return { error: "Add yourself as a user before setting a password." };
  const result = changeStudioUserPassword(session.id, text(formData, "current"), text(formData, "password"), text(formData, "confirm"));
  if ("error" in result) return { error: result.error };
  await startSession(result.user.id, result.user.passwordVersion);
  redirect("/admin/users/?saved=yours");
}
