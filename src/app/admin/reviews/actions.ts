"use server";

import { hasAdminSession } from "@/lib/admin-auth";
import type { FormState } from "@/app/admin/actions";
import { readGoogleReviews, saveGoogleReviews } from "@/lib/content-store";
import { pullGoogleReviews } from "@/lib/google-reviews";
import { orderReviews, parseReviewSettings, parseStudioReview, type GoogleReview } from "@/lib/google-review-types";
import { allowedReviewPages } from "@/lib/review-page-choices";
import { randomUUID } from "crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

function text(formData: FormData, key: string) {
  return String(formData.get(key) ?? "").trim();
}

function settingsFromForm(formData: FormData) {
  return parseReviewSettings({
    placeId: text(formData, "placeId"),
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

export async function saveReviewSettingsAction(_state: FormState, formData: FormData): Promise<FormState> {
  if (!(await hasAdminSession())) return { error: "Sign in again." };
  const parsed = settingsFromForm(formData);
  if ("error" in parsed) return parsed;
  const current = readGoogleReviews();
  saveGoogleReviews({ settings: parsed.settings, items: current.items });
  fresh();
  redirect("/admin/reviews/?saved=1");
}

export async function pullGoogleReviewsAction(_state: FormState, formData: FormData): Promise<FormState> {
  if (!(await hasAdminSession())) return { error: "Sign in again." };
  const parsed = settingsFromForm(formData);
  if ("error" in parsed) return parsed;
  const current = readGoogleReviews();
  const result = await pullGoogleReviews({ settings: parsed.settings, items: current.items });
  if ("error" in result) return result;
  fresh();
  redirect(`/admin/reviews/?pulled=${result.added}&refreshed=${result.updated}`);
}

export async function saveReviewAction(_state: FormState, formData: FormData): Promise<FormState> {
  if (!(await hasAdminSession())) return { error: "Sign in again." };
  const parsed = parseStudioReview({
    author: text(formData, "author"),
    quote: text(formData, "quote"),
    rating: text(formData, "rating"),
    when: text(formData, "when"),
    url: text(formData, "url"),
    featured: formData.get("featured") === "on",
  });
  if ("error" in parsed) return parsed;
  const current = readGoogleReviews();
  const id = text(formData, "id");
  const existing = id ? current.items.find((item) => item.id === id) : undefined;
  if (id && !existing) return { error: "That review is no longer here." };
  if (existing?.source === "google") return { error: "Reviews brought in from Google keep their original wording. Turn one on or off, or add your own." };

  const review: GoogleReview = {
    id: existing?.id ?? randomUUID(),
    ...parsed.review,
    photo: "",
    pages: existing?.pages ?? [],
    source: "studio",
    googleId: "",
    order: existing?.order ?? current.items.length,
  };
  const items = existing ? current.items.map((item) => (item.id === existing.id ? review : item)) : [...current.items, review];
  saveGoogleReviews({ settings: current.settings, items: orderReviews(items) });
  fresh();
  redirect("/admin/reviews/?saved=1");
}

export async function saveReviewPagesAction(formData: FormData) {
  if (!(await hasAdminSession())) redirect("/admin/login/");
  const id = text(formData, "id");
  const pages = allowedReviewPages(formData.getAll("page"));
  const current = readGoogleReviews();
  const items = current.items.map((item) => (item.id === id ? { ...item, pages } : item));
  if (!items.some((item) => item.id === id)) redirect("/admin/reviews/?saved=1");
  saveGoogleReviews({ settings: current.settings, items });
  fresh();
  redirect("/admin/reviews/?saved=1");
}

export async function toggleReviewAction(formData: FormData) {
  if (!(await hasAdminSession())) redirect("/admin/login/");
  const id = text(formData, "id");
  const current = readGoogleReviews();
  const items = current.items.map((item) => (item.id === id ? { ...item, featured: !item.featured } : item));
  if (items.some((item, index) => item.featured !== current.items[index]?.featured)) {
    saveGoogleReviews({ settings: current.settings, items });
    fresh();
  }
  redirect("/admin/reviews/");
}

export async function moveReviewAction(formData: FormData) {
  if (!(await hasAdminSession())) redirect("/admin/login/");
  const id = text(formData, "id");
  const direction = text(formData, "direction") === "up" ? -1 : 1;
  const current = readGoogleReviews();
  const items = orderReviews(current.items);
  const index = items.findIndex((item) => item.id === id);
  const swap = index + direction;
  if (index >= 0 && swap >= 0 && swap < items.length) {
    const next = items.slice();
    const [item] = next.splice(index, 1);
    next.splice(swap, 0, item);
    saveGoogleReviews({ settings: current.settings, items: orderReviews(next.map((review, order) => ({ ...review, order }))) });
    fresh();
  }
  redirect("/admin/reviews/");
}

export async function removeReviewAction(formData: FormData) {
  if (!(await hasAdminSession())) redirect("/admin/login/");
  const id = text(formData, "id");
  const current = readGoogleReviews();
  const items = current.items.filter((item) => item.id !== id);
  if (items.length !== current.items.length) {
    saveGoogleReviews({ settings: current.settings, items });
    fresh();
  }
  redirect("/admin/reviews/?saved=1");
}
