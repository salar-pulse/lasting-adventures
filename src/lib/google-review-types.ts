import { reviewPagePath, reviewPagePaths } from "@/lib/review-pages";

export type GoogleReviewSource = "google" | "studio";

export type GoogleReview = {
  id: string;
  author: string;
  quote: string;
  rating: number;
  when: string;
  url: string;
  photo: string;
  featured: boolean;
  pages: string[];
  source: GoogleReviewSource;
  googleId: string;
  order: number;
};

export type GoogleReviewSettings = {
  placeId: string;
  listingUrl: string;
  headline: string;
  intro: string;
  rating: number | null;
  count: number | null;
  showOnHome: boolean;
};

export type GoogleReviewRecord = {
  settings: GoogleReviewSettings;
  items: GoogleReview[];
};

export type HomeReview = {
  id: string;
  author: string;
  quote: string;
  rating: number;
  when: string;
  url: string;
  photo: string;
};

export type HomeReviewBlock = {
  headline: string;
  intro: string;
  rating: number | null;
  count: number | null;
  listingUrl: string;
  reviews: HomeReview[];
};

export type PulledReview = {
  googleId: string;
  author: string;
  quote: string;
  rating: number;
  when: string;
  url: string;
  photo: string;
};

const defaultHeadline = "What travelers say";

/** Lasting Adventures on Google. Phone and website match the .com listing. */
export const LASTING_ADVENTURES_PLACE_ID = "ChIJg1__G9_UkIARMtluFkVhuog";

export const LASTING_ADVENTURES_LISTING_URL =
  "https://www.google.com/maps/search/?api=1&query=Lasting%20Adventures&query_place_id=ChIJg1__G9_UkIARMtluFkVhuog";

export function emptyGoogleReviewSettings(): GoogleReviewSettings {
  return {
    placeId: LASTING_ADVENTURES_PLACE_ID,
    listingUrl: LASTING_ADVENTURES_LISTING_URL,
    headline: defaultHeadline,
    intro: "",
    rating: null,
    count: null,
    showOnHome: true,
  };
}

export function emptyGoogleReviews(): GoogleReviewRecord {
  return { settings: emptyGoogleReviewSettings(), items: [] };
}

export function normalizeGoogleReviews(value: unknown): GoogleReviewRecord {
  const empty = emptyGoogleReviews();
  if (!value || typeof value !== "object") return empty;
  const record = value as { settings?: unknown; items?: unknown };
  const settings = record.settings && typeof record.settings === "object" ? (record.settings as Record<string, unknown>) : {};
  const items = Array.isArray(record.items) ? record.items.flatMap((item) => {
    const review = normalizeReview(item);
    return review ? [review] : [];
  }) : [];
  return {
    settings: {
      placeId: placeId(settings.placeId) || empty.settings.placeId,
      listingUrl: publicHttps(settings.listingUrl) || empty.settings.listingUrl,
      headline: plain(settings.headline, 120) || empty.settings.headline,
      intro: plain(settings.intro, 400),
      rating: overallRating(settings.rating),
      count: reviewCount(settings.count),
      showOnHome: settings.showOnHome !== false,
    },
    items: orderReviews(items),
  };
}

export function homepageReviews(record: GoogleReviewRecord): HomeReviewBlock | null {
  if (!record.settings.showOnHome) return null;
  const reviews = record.items.filter((item) => item.featured).slice(0, 6).map((item) => ({
    id: item.id,
    author: item.author,
    quote: item.quote,
    rating: item.rating,
    when: item.when,
    url: item.url,
    photo: item.photo,
  }));
  if (reviews.length === 0 && record.settings.rating == null && record.settings.count == null) return null;
  return {
    headline: record.settings.headline,
    intro: record.settings.intro,
    rating: record.settings.rating,
    count: record.settings.count,
    listingUrl: record.settings.listingUrl,
    reviews,
  };
}

export function pageAssignedReviews(record: GoogleReviewRecord, path: string): HomeReviewBlock | null {
  const key = reviewPagePath(path);
  if (!key) return null;
  const reviews = record.items
    .filter((item) => item.pages.includes(key))
    .slice(0, 6)
    .map((item) => ({
      id: item.id,
      author: item.author,
      quote: item.quote,
      rating: item.rating,
      when: item.when,
      url: item.url,
      photo: item.photo,
    }));
  if (reviews.length === 0) return null;
  return {
    headline: record.settings.headline,
    intro: record.settings.intro,
    rating: record.settings.rating,
    count: record.settings.count,
    listingUrl: record.settings.listingUrl,
    reviews,
  };
}

export function mergePulledReviews(items: GoogleReview[], pulled: PulledReview[], createId: () => string) {
  const wasEmpty = items.length === 0;
  const next = items.map((item) => ({ ...item }));
  let added = 0;
  let updated = 0;
  for (const review of pulled) {
    const index = next.findIndex((item) => item.googleId === review.googleId);
    if (index >= 0) {
      next[index] = {
        ...next[index],
        author: review.author,
        quote: review.quote,
        rating: review.rating,
        when: review.when,
        url: review.url,
        photo: review.photo,
        source: "google",
        googleId: review.googleId,
      };
      updated += 1;
      continue;
    }
    added += 1;
    next.push({
      id: createId(),
      author: review.author,
      quote: review.quote,
      rating: review.rating,
      when: review.when,
      url: review.url,
      photo: review.photo,
      featured: false,
      pages: [],
      source: "google",
      googleId: review.googleId,
      order: next.length,
    });
  }
  if (wasEmpty) {
    let remaining = 3;
    for (const item of next) {
      if (remaining <= 0) break;
      if (item.rating >= 4) {
        item.featured = true;
        remaining -= 1;
      }
    }
  }
  return { items: orderReviews(next), added, updated };
}

export function orderReviews(items: GoogleReview[]) {
  return items
    .slice()
    .sort((a, b) => a.order - b.order || a.author.localeCompare(b.author))
    .map((item, index) => ({ ...item, order: index }));
}

export function placeId(value: unknown) {
  if (typeof value !== "string") return "";
  const cleaned = value.trim().replace(/^places\//, "");
  return /^[A-Za-z0-9_-]{10,255}$/.test(cleaned) ? cleaned : "";
}

export function plain(value: unknown, max: number) {
  if (typeof value !== "string") return "";
  return value.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim().slice(0, max);
}

export function publicHttps(value: unknown) {
  const url = httpsUrl(value);
  if (!url) return "";
  const host = url.hostname.toLowerCase();
  const allowed = host === "goo.gl" || host.endsWith(".goo.gl") || host === "google.com" || host.endsWith(".google.com") || host === "googleusercontent.com" || host.endsWith(".googleusercontent.com");
  return allowed ? url.toString() : "";
}

export function profileHttps(value: unknown) {
  const url = httpsUrl(value);
  if (!url) return "";
  const host = url.hostname.toLowerCase();
  return host === "google.com" || host.endsWith(".google.com") ? url.toString() : "";
}

export function photoHttps(value: unknown) {
  const url = httpsUrl(value);
  if (!url) return "";
  const host = url.hostname.toLowerCase();
  return host === "googleusercontent.com" || host.endsWith(".googleusercontent.com") || host === "gstatic.com" || host.endsWith(".gstatic.com") ? url.toString() : "";
}

function httpsUrl(value: unknown) {
  if (typeof value !== "string") return null;
  const text = value.trim();
  if (!text || text.length > 500 || /\s/.test(text)) return null;
  try {
    const url = new URL(text);
    if (url.protocol !== "https:" || url.username || url.password) return null;
    return url;
  } catch {
    return null;
  }
}

function normalizeReview(value: unknown): GoogleReview | null {
  if (!value || typeof value !== "object") return null;
  const review = value as Partial<GoogleReview>;
  const author = plain(review.author, 80);
  const quote = plain(review.quote, 1200);
  const rating = starRating(review.rating);
  const id = plain(review.id, 80);
  if (!id || !author || quote.length < 8 || rating == null) return null;
  const source: GoogleReviewSource = review.source === "google" ? "google" : "studio";
  return {
    id,
    author,
    quote,
    rating,
    when: plain(review.when, 40),
    url: profileHttps(review.url) || publicHttps(review.url),
    photo: photoHttps(review.photo),
    featured: review.featured === true,
    pages: reviewPagePaths(review.pages),
    source,
    googleId: source === "google" ? plain(review.googleId, 400) : "",
    order: typeof review.order === "number" && Number.isFinite(review.order) ? review.order : 0,
  };
}

export function parseReviewSettings(input: {
  placeId: string;
  listingUrl: string;
  headline: string;
  intro: string;
  rating: string;
  count: string;
  showOnHome: boolean;
}): { error: string } | { settings: GoogleReviewSettings } {
  const headline = plain(input.headline, 120);
  if (!headline) return { error: "The homepage heading is required." };
  if (input.placeId.trim() && !placeId(input.placeId)) return { error: "The Place ID should be the Google id, usually starting with ChIJ." };
  if (input.listingUrl.trim() && !publicHttps(input.listingUrl)) return { error: "The Google listing link needs to be an https address on Google." };
  if (input.rating.trim() && overallRating(input.rating) == null) return { error: "The overall rating needs to be a number from 1 to 5, such as 4.9." };
  if (input.count.trim() && reviewCount(input.count) == null) return { error: "The review count needs to be a whole number." };
  return {
    settings: {
      placeId: placeId(input.placeId),
      listingUrl: publicHttps(input.listingUrl),
      headline,
      intro: plain(input.intro, 400),
      rating: input.rating.trim() ? overallRating(input.rating) : null,
      count: input.count.trim() ? reviewCount(input.count) : null,
      showOnHome: input.showOnHome,
    },
  };
}

export function parseStudioReview(input: {
  author: string;
  quote: string;
  rating: string;
  when: string;
  url: string;
  featured: boolean;
}): { error: string } | { review: Pick<GoogleReview, "author" | "quote" | "rating" | "when" | "url" | "featured"> } {
  const author = plain(input.author, 80);
  const quote = plain(input.quote, 1200);
  const rating = starRating(input.rating);
  if (author.length < 2) return { error: "Add the traveler’s name." };
  if (quote.length < 8) return { error: "Add the review in the traveler’s words." };
  if (rating == null) return { error: "Choose a star rating from 1 to 5." };
  if (input.url.trim() && !publicHttps(input.url) && !profileHttps(input.url)) return { error: "The review link needs to be an https address on Google." };
  return {
    review: {
      author,
      quote,
      rating,
      when: plain(input.when, 40),
      url: profileHttps(input.url) || publicHttps(input.url),
      featured: input.featured,
    },
  };
}

function starRating(value: unknown) {
  const number = typeof value === "number" ? value : typeof value === "string" && value.trim() ? Number(value) : NaN;
  if (!Number.isFinite(number)) return null;
  const rounded = Math.round(number);
  if (rounded < 1 || rounded > 5) return null;
  return rounded;
}

function overallRating(value: unknown) {
  const number = typeof value === "number" ? value : typeof value === "string" && value.trim() ? Number(value) : NaN;
  if (!Number.isFinite(number) || number < 1 || number > 5) return null;
  return Math.round(number * 10) / 10;
}

function reviewCount(value: unknown) {
  const number = typeof value === "number" ? value : typeof value === "string" && value.trim() ? Number(value) : NaN;
  if (!Number.isInteger(number) || number < 1 || number > 10_000_000) return null;
  return number;
}
