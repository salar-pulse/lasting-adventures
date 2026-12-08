import "server-only";

import { ADMIN_COOKIE, SESSION_SECONDS, signSession, verifySessionToken } from "@/lib/admin-token";
import { ENV_ADMIN_ID, findStudioUser, type StudioRole } from "@/lib/studio-users";
import { timingSafeEqual } from "crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export type StudioSession = {
  id: string;
  name: string;
  email: string;
  role: StudioRole;
};

export function adminPassword() {
  return process.env.ADMIN_PASSWORD?.trim() ?? "";
}

export function passwordsMatch(input: string, expected: string) {
  const left = Buffer.from(input);
  const right = Buffer.from(expected);
  if (left.length !== right.length) {
    timingSafeEqual(left, left);
    return false;
  }
  return timingSafeEqual(left, right);
}

export async function currentSession(): Promise<StudioSession | null> {
  const secret = adminPassword();
  if (!secret) return null;
  const jar = await cookies();
  const payload = await verifySessionToken(jar.get(ADMIN_COOKIE)?.value, secret);
  if (!payload) return null;
  if (payload.id === ENV_ADMIN_ID) {
    if (payload.v !== 0) return null;
    return { id: ENV_ADMIN_ID, name: "Admin", email: "", role: "admin" };
  }
  const user = findStudioUser(payload.id);
  if (!user || user.passwordVersion !== payload.v) return null;
  return { id: user.id, name: user.name, email: user.email, role: user.role };
}

export async function requireAdmin() {
  const session = await currentSession();
  if (!session) redirect("/admin/login/");
  return session;
}

export async function hasAdminSession() {
  return (await currentSession()) !== null;
}

export async function startSession(id: string, passwordVersion: number) {
  const secret = adminPassword();
  if (!secret) throw new Error("ADMIN_PASSWORD is not set");
  const exp = Math.floor(Date.now() / 1000) + SESSION_SECONDS;
  const token = await signSession(secret, { id, exp, v: passwordVersion });
  const jar = await cookies();
  jar.set(ADMIN_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_SECONDS,
  });
}

export async function endAdminSession() {
  const jar = await cookies();
  jar.delete(ADMIN_COOKIE);
}
