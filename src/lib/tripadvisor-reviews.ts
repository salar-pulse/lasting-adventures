import "server-only";

import { readTripadvisorReviews, saveTripadvisorReviews } from "@/lib/content-store";
import {
  homepageTripadvisorReviews,
  pageAssignedTripadvisorReviews,
  locationId,
  mergePulledReviews,
  quotedTripadvisorReviews,
  readLocationSummary,
  readPulledReviews,
  taImage,
  taPage,
  type TripadvisorReviewRecord,
} from "@/lib/tripadvisor-review-types";
import { randomUUID } from "crypto";

const endpoint = "https://terra.tripadvisor.com/api";

export function tripadvisorReviewRecord() {
  return readTripadvisorReviews();
}

export function tripadvisorReviewBlock() {
  return homepageTripadvisorReviews(readTripadvisorReviews());
}

export function tripadvisorReviewsForPage(path: string) {
  return pageAssignedTripadvisorReviews(readTripadvisorReviews(), path);
}

export function tripadvisorPageQuotes() {
  return quotedTripadvisorReviews(readTripadvisorReviews());
}

export function tripadvisorConfigured() {
  return Boolean(process.env.TRIPADVISOR_API_KEY?.trim());
}

export async function pullTripadvisorReviews(record: TripadvisorReviewRecord): Promise<{ error: string } | { added: number; updated: number }> {
  const key = process.env.TRIPADVISOR_API_KEY?.trim();
  if (!key) return { error: "Add TRIPADVISOR_API_KEY on the server before pulling reviews. Create a Terra key at tripadvisor.com/developers." };
  const id = locationId(record.settings.locationId);
  if (!id) return { error: "Save the Tripadvisor location ID first." };

  const details = await request(`/locations/${encodeURIComponent(id)}`, key);
  if ("error" in details) return details;

  let reviews = await request(`/locations/${encodeURIComponent(id)}/reviews?language=en&rating_min=5&sort_by=MOST_RECENT&page=1&size=20`, key);
  if ("error" in reviews && reviews.status === 400) {
    reviews = await request(`/locations/${encodeURIComponent(id)}/reviews?page=1&size=5`, key);
  }
  if ("error" in reviews) return { error: reviews.error };

  const pulled = readPulledReviews(reviews.payload);
  if (pulled.length === 0) return { error: "Tripadvisor returned the location, but no review text. Try again later." };

  const summary = readLocationSummary(details.payload);
  const settings = { ...record.settings, locationId: id };
  if (summary.rating != null) settings.rating = summary.rating;
  if (summary.count != null) settings.count = summary.count;
  if (summary.listingUrl) settings.listingUrl = summary.listingUrl;
  if (summary.ratingIcon) settings.ratingIcon = summary.ratingIcon;
  if (summary.writeUrl) settings.writeUrl = summary.writeUrl;
  settings.listingUrl = taPage(settings.listingUrl);
  settings.ratingIcon = taImage(settings.ratingIcon);
  settings.writeUrl = taPage(settings.writeUrl);

  const merged = mergePulledReviews(record.items, pulled, () => randomUUID());
  saveTripadvisorReviews({ settings, items: merged.items });
  return { added: merged.added, updated: merged.updated };
}

type Remote = { payload: unknown } | { error: string; status?: number };

async function request(path: string, key: string): Promise<Remote> {
  let response: Response;
  try {
    response = await fetch(`${endpoint}${path}`, {
      headers: { Accept: "application/json", "X-API-Key": key },
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(12000),
    });
  } catch {
    return { error: "Tripadvisor did not answer. Check the connection and try again." };
  }

  if (response.status === 401 || response.status === 403) {
    return { error: "Tripadvisor refused the key. Check TRIPADVISOR_API_KEY. It needs to be a Terra key from tripadvisor.com/developers.", status: response.status };
  }
  if (response.status === 404) return { error: "Tripadvisor could not find that location ID.", status: 404 };
  if (response.status === 429) return { error: "Tripadvisor asked us to wait. Try again in a little while.", status: 429 };
  if (response.status === 400) return { error: "Tripadvisor refused that request. Check the location ID and try again.", status: 400 };
  if (!response.ok) return { error: "Tripadvisor did not return reviews. Check the location ID and try again.", status: response.status };

  const text = await response.text();
  if (text.length > 1_000_000) return { error: "Tripadvisor sent a response the studio could not read." };
  try {
    return { payload: JSON.parse(text) as unknown };
  } catch {
    return { error: "Tripadvisor sent a response the studio could not read." };
  }
}
