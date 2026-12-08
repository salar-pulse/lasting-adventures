"use server";

import { saveReviewText } from "@/lib/design-review";
import type { ReviewColumn } from "@/lib/design-review-types";
import { revalidatePath } from "next/cache";

export async function saveNoteAction(id: string, column: ReviewColumn, body: string) {
  if (column !== "client" && column !== "team") return { error: "That note could not be saved." };
  const error = saveReviewText(id, column, body);
  if (error) return { error };
  revalidatePath("/design-review");
  return { error: "" };
}
