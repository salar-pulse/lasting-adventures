"use server";

import type { FormState } from "@/app/admin/actions";
import { hasAdminSession } from "@/lib/admin-auth";
import { getAllTrips } from "@/lib/cms";
import { saveHomepage } from "@/lib/content-store";
import { homepageFromSections, parseHomeSections } from "@/lib/home-sections";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export async function saveHomepageAction(_state: FormState, formData: FormData): Promise<FormState> {
  if (!(await hasAdminSession())) return { error: "Sign in again." };
  const trips = getAllTrips();
  let raw: unknown;
  try {
    raw = JSON.parse(String(formData.get("sections") ?? ""));
  } catch {
    return { error: "The homepage sections could not be read. Try again." };
  }
  const parsedSections = parseHomeSections(raw);
  if ("error" in parsedSections) return parsedSections;
  const sections = parsedSections.sections;
  const parsed = homepageFromSections(sections);
  if ("error" in parsed) return parsed;
  const published = new Set(trips.filter((trip) => trip.status === "published").map((trip) => trip.id));
  for (const section of sections) {
    if (section.type !== "trips") continue;
    if (section.tripIds.some((id) => !published.has(id))) return { error: "Each trip in a trip list has to be published." };
  }
  saveHomepage(parsed, trips);
  revalidatePath("/", "layout");
  redirect("/admin/home/?saved=1");
}
