import "server-only";

import { readGoogleReviews, saveGoogleReviews } from "@/lib/content-store";
import {
  homepageReviews,
  pageAssignedReviews,
  mergePulledReviews,
  photoHttps,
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

export async function googleReviewBlock() {
  const record = readGoogleReviews();
  const live = record.settings.placeId ? await loadLivePlace(record.settings.placeId) : null;
  if (!live) return homepageReviews(record);
  const settings = { ...record.settings };
  if (live.rating != null) settings.rating = live.rating;
  if (live.count != null) settings.count = live.count;
  if (live.listingUrl && !settings.listingUrl) settings.listingUrl = live.listingUrl;
  const items = live.pulled.length ? mergePulledReviews(record.items, live.pulled, () => randomUUID()).items : record.items;
  return homepageReviews({ settings, items });
}

export function googleReviewsForPage(path: string) {
  return pageAssignedReviews(readGoogleReviews(), path);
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
  const id = record.settings.placeId;
  if (!id) return { error: "Save the Google Place ID first." };
  const loaded = await requestPlace(id);
  if ("error" in loaded) return loaded;

  const payload = loaded.payload;
  const pulled = readPulledReviews(payload);
  const merged = mergePulledReviews(record.items, pulled, () => randomUUID());
  const settings = { ...record.settings };
  if (typeof payload.rating === "number" && payload.rating >= 1 && payload.rating <= 5) settings.rating = Math.round(payload.rating * 10) / 10;
  if (typeof payload.userRatingCount === "number" && Number.isInteger(payload.userRatingCount) && payload.userRatingCount > 0) {
    settings.count = payload.userRatingCount;
  }
  const listing = publicHttps(payload.googleMapsUri);
  if (listing && !settings.listingUrl) settings.listingUrl = listing;
  if (pulled.length === 0 && settings.rating == null && settings.count == null) {
    return { error: "Google returned the place, but no review text. You can add reviews by hand." };
  }
  saveGoogleReviews({ settings, items: merged.items });
  rememberPlace(payload, pulled);
  return { added: merged.added, updated: merged.updated };
}

type PlacePayload = {
  rating?: unknown;
  userRatingCount?: unknown;
  googleMapsUri?: unknown;
  reviews?: unknown;
};

type LivePlace = {
  at: number;
  rating: number | null;
  count: number | null;
  listingUrl: string;
  pulled: PulledReview[];
};

let livePlace: LivePlace | null = null;

async function loadLivePlace(placeId: string) {
  if (livePlace && Date.now() - livePlace.at < 60 * 60 * 1000) return livePlace;
  const loaded = await requestPlace(placeId);
  if ("error" in loaded) return livePlace;
  rememberPlace(loaded.payload, readPulledReviews(loaded.payload));
  return livePlace;
}

function rememberPlace(payload: PlacePayload, pulled: PulledReview[]) {
  const rating = typeof payload.rating === "number" && payload.rating >= 1 && payload.rating <= 5 ? Math.round(payload.rating * 10) / 10 : null;
  const count = typeof payload.userRatingCount === "number" && Number.isInteger(payload.userRatingCount) && payload.userRatingCount > 0 ? payload.userRatingCount : null;
  livePlace = { at: Date.now(), rating, count, listingUrl: publicHttps(payload.googleMapsUri), pulled };
}

async function requestPlace(id: string): Promise<{ error: string } | { payload: PlacePayload }> {
  const key = process.env.GOOGLE_PLACES_API_KEY?.trim();
  if (!key) return { error: "Add GOOGLE_PLACES_API_KEY on the server before pulling reviews. You can still add them by hand." };
  let response: Response;
  try {
    response = await fetch(`https://places.googleapis.com/v1/places/${encodeURIComponent(id)}?languageCode=en`, {
      headers: {
        "X-Goog-Api-Key": key,
        "X-Goog-FieldMask": "reviews,rating,userRatingCount,googleMapsUri",
        // This key only accepts calls that present lastingadventures.com.
        Referer: "https://lastingadventures.com/",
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
  return { payload };
}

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
