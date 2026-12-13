"use server";

import { hasAdminSession } from "@/lib/admin-auth";
import type { FormState } from "@/app/admin/actions";
import { readTripadvisorReviews, saveTripadvisorReviews } from "@/lib/content-store";
import { pullTripadvisorReviews } from "@/lib/tripadvisor-reviews";
import { allowedReviewPages } from "@/lib/review-page-choices";
import { orderReviews, parseReviewSettings } from "@/lib/tripadvisor-review-types";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

function text(formData: FormData, key: string) {
  return String(formData.get(key) ?? "").trim();
}

function settingsFromForm(formData: FormData) {
  return parseReviewSettings({
    locationId: text(formData, "locationId"),
    listingUrl: text(formData, "listingUrl"),
    headline: text(formData, "headline"),
    intro: text(formData, "intro"),
    rating: text(formData, "rating"),
    count: text(formData, "count"),
    showOnHome: formData.get("showOnHome") === "on",
  });
}

function fresh() {
  revalidatePath("/", "layout");
}

function withKeptLinks(formData: FormData) {
  const parsed = settingsFromForm(formData);
  if ("error" in parsed) return parsed;
  const current = readTripadvisorReviews();
  return {
    settings: {
      ...parsed.settings,
      ratingIcon: current.settings.ratingIcon,
      writeUrl: current.settings.writeUrl,
    },
    items: current.items,
  };
}

export async function saveTripadvisorSettingsAction(_state: FormState, formData: FormData): Promise<FormState> {
  if (!(await hasAdminSession())) return { error: "Sign in again." };
  const next = withKeptLinks(formData);
  if ("error" in next) return next;
  saveTripadvisorReviews(next);
  fresh();
  redirect("/admin/reviews/?saved=1");
}

export async function pullTripadvisorReviewsAction(_state: FormState, formData: FormData): Promise<FormState> {
  if (!(await hasAdminSession())) return { error: "Sign in again." };
  const next = withKeptLinks(formData);
  if ("error" in next) return next;
  const result = await pullTripadvisorReviews(next);
  if ("error" in result) return result;
  fresh();
  redirect(`/admin/reviews/?ta=${result.added}&updated=${result.updated}`);
}

export async function saveTripadvisorPagesAction(formData: FormData) {
  if (!(await hasAdminSession())) redirect("/admin/login/");
  const id = text(formData, "id");
  const pages = allowedReviewPages(formData.getAll("page"));
  const current = readTripadvisorReviews();
  const items = current.items.map((item) => (item.id === id ? { ...item, pages } : item));
  if (!items.some((item) => item.id === id)) redirect("/admin/reviews/?saved=1&place=ta");
  saveTripadvisorReviews({ settings: current.settings, items });
  fresh();
  redirect("/admin/reviews/?saved=1&place=ta");
}

export async function toggleTripadvisorReviewAction(formData: FormData) {
  if (!(await hasAdminSession())) redirect("/admin/login/");
  const id = text(formData, "id");
  const current = readTripadvisorReviews();
  const items = current.items.map((item) => (item.id === id ? { ...item, featured: !item.featured } : item));
  if (items.some((item, index) => item.featured !== current.items[index]?.featured)) {
    saveTripadvisorReviews({ settings: current.settings, items });
    fresh();
  }
  redirect("/admin/reviews/");
}

export async function moveTripadvisorReviewAction(formData: FormData) {
  if (!(await hasAdminSession())) redirect("/admin/login/");
  const id = text(formData, "id");
  const direction = text(formData, "direction") === "up" ? -1 : 1;
  const current = readTripadvisorReviews();
  const items = orderReviews(current.items);
  const index = items.findIndex((item) => item.id === id);
  const swap = index + direction;
  if (index >= 0 && swap >= 0 && swap < items.length) {
    const next = items.slice();
    const [item] = next.splice(index, 1);
    next.splice(swap, 0, item);
    saveTripadvisorReviews({ settings: current.settings, items: orderReviews(next.map((review, order) => ({ ...review, order }))) });
    fresh();
  }
  redirect("/admin/reviews/");
}

export async function removeTripadvisorReviewAction(formData: FormData) {
  if (!(await hasAdminSession())) redirect("/admin/login/");
  const id = text(formData, "id");
  const current = readTripadvisorReviews();
  const items = current.items.filter((item) => item.id !== id);
  if (items.length !== current.items.length) {
    saveTripadvisorReviews({ settings: current.settings, items });
    fresh();
  }
  redirect("/admin/reviews/?saved=1");
}
