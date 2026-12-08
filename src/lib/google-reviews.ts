import "server-only";

import { readGoogleReviews, saveGoogleReviews } from "@/lib/content-store";
import {
  homepageReviews,
  mergePulledReviews,
  photoHttps,
  placeId,
  plain,
  profileHttps,
  publicHttps,
  type GoogleReviewRecord,
  type PulledReview,
} from "@/lib/google-review-types";
import { randomUUID } from "crypto";

export function googleReviewRecord() {
  return readGoogleReviews();
}

export function googleReviewBlock() {
  return homepageReviews(readGoogleReviews());
}

export function googleReviewFacts() {
  const { rating, count } = readGoogleReviews().settings;
  if (rating == null || count == null) return null;
  return { rating, count };
}

export function googlePlacesConfigured() {
  return Boolean(process.env.GOOGLE_PLACES_API_KEY?.trim());
}

export async function pullGoogleReviews(record: GoogleReviewRecord): Promise<{ error: string } | { added: number; updated: number }> {
  const key = process.env.GOOGLE_PLACES_API_KEY?.trim();
  if (!key) return { error: "Add GOOGLE_PLACES_API_KEY on the server before pulling reviews. You can still add them by hand." };
  const id = record.settings.placeId;
  if (!id) return { error: "Save the Google Place ID first." };

  let response: Response;
  try {
    response = await fetch(`https://places.googleapis.com/v1/places/${encodeURIComponent(id)}?languageCode=en`, {
      headers: {
        "X-Goog-Api-Key": key,
        "X-Goog-FieldMask": "reviews,rating,userRatingCount,googleMapsUri",
      },
      cache: "no-store",
      signal: AbortSignal.timeout(12000),
    });
  } catch {
    return { error: "Google did not answer. Check the connection and try again." };
  }

  if (response.status === 401 || response.status === 403) {
    return { error: "Google refused the key. Check GOOGLE_PLACES_API_KEY and that Places API (New) is enabled." };
  }
  if (response.status === 404) return { error: "Google could not find that Place ID." };
  if (!response.ok) return { error: "Google did not return reviews. Check the Place ID and try again." };

  const payload = await readPlace(response);
  if (!payload) return { error: "Google sent a response the studio could not read." };
  const pulled = readPulledReviews(payload);
  if (pulled.length === 0) return { error: "Google returned the place, but no review text. You can add reviews by hand." };

  const merged = mergePulledReviews(record.items, pulled, () => randomUUID());
  const settings = { ...record.settings };
  if (typeof payload.rating === "number" && payload.rating >= 1 && payload.rating <= 5) settings.rating = Math.round(payload.rating * 10) / 10;
  if (typeof payload.userRatingCount === "number" && Number.isInteger(payload.userRatingCount) && payload.userRatingCount > 0) {
    settings.count = payload.userRatingCount;
  }
  const listing = publicHttps(payload.googleMapsUri);
  if (listing && !settings.listingUrl) settings.listingUrl = listing;
  saveGoogleReviews({ settings, items: merged.items });
  return { added: merged.added, updated: merged.updated };
}

type PlacePayload = {
  rating?: unknown;
  userRatingCount?: unknown;
  googleMapsUri?: unknown;
  reviews?: unknown;
};

async function readPlace(response: Response): Promise<PlacePayload | null> {
  const text = await response.text();
  if (text.length > 1_000_000) return null;
  try {
    const parsed = JSON.parse(text) as PlacePayload;
    return parsed && typeof parsed === "object" ? parsed : null;
  } catch {
    return null;
  }
}

function readPulledReviews(payload: PlacePayload): PulledReview[] {
  if (!Array.isArray(payload.reviews)) return [];
  const reviews: PulledReview[] = [];
  for (const value of payload.reviews) {
    if (!value || typeof value !== "object") continue;
    const review = value as {
      name?: unknown;
      rating?: unknown;
      relativePublishTimeDescription?: unknown;
      text?: { text?: unknown };
      originalText?: { text?: unknown };
      authorAttribution?: { displayName?: unknown; uri?: unknown; photoUri?: unknown };
    };
    const author = plain(review.authorAttribution?.displayName, 80);
    const quote = plain(review.text?.text, 1200) || plain(review.originalText?.text, 1200);
    const rating = typeof review.rating === "number" ? Math.round(review.rating) : NaN;
    const googleId = plain(review.name, 400);
    if (!author || quote.length < 8 || rating < 1 || rating > 5 || !googleId) continue;
    reviews.push({
      googleId,
      author,
      quote,
      rating,
      when: plain(review.relativePublishTimeDescription, 40),
      url: profileHttps(review.authorAttribution?.uri),
      photo: photoHttps(review.authorAttribution?.photoUri),
    });
  }
  return reviews;
}
