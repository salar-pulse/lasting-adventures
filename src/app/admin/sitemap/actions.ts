"use server";

import { hasAdminSession } from "@/lib/admin-auth";
import { saveMenus } from "@/lib/content-store";
import { parseSiteMenus, siteMenusReady } from "@/lib/menu-types";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export async function saveMenusAction(formData: FormData) {
  if (!(await hasAdminSession())) redirect("/admin/login/");
  const tab = formData.get("tab") === "footer" ? "footer" : "header";
  const raw = formData.get("menus");
  if (typeof raw !== "string" || !raw.trim()) redirect(`/admin/sitemap/?tab=${tab}&error=1`);
  let parsed: unknown = null;
  try {
    parsed = JSON.parse(raw);
  } catch {
    redirect(`/admin/sitemap/?tab=${tab}&error=1`);
  }
  if (!siteMenusReady(parsed)) redirect(`/admin/sitemap/?tab=${tab}&error=1`);
  const menus = parseSiteMenus(parsed);
  if (!menus) redirect(`/admin/sitemap/?tab=${tab}&error=1`);
  saveMenus(menus);
  revalidatePath("/", "layout");
  redirect(`/admin/sitemap/?tab=${tab}&saved=${tab}`);
}
