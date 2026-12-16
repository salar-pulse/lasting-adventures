"use server";

import { hasAdminSession } from "@/lib/admin-auth";
import { parseAlerts } from "@/lib/alerts";
import { saveAlerts } from "@/lib/content-store";
import { redirect } from "next/navigation";

export async function saveAlertsAction(formData: FormData) {
  if (!(await hasAdminSession())) redirect("/admin/login/");
  const raw = formData.get("alerts");
  if (typeof raw !== "string" || !raw.trim()) redirect("/admin/alerts/?error=1");
  let parsed: unknown = null;
  try {
    parsed = JSON.parse(raw);
  } catch {
    redirect("/admin/alerts/?error=1");
  }
  const alerts = parseAlerts(parsed);
  if (!alerts) redirect("/admin/alerts/?error=1");
  saveAlerts(alerts);
  redirect("/admin/alerts/?saved=1");
}
