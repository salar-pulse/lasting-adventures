import { reviewPagePath, reviewPagePaths } from "@/lib/review-pages";

export const TRIPADVISOR_LOCATION_ID = "2148199";

export const TRIPADVISOR_LISTING_URL =
  "https://www.tripadvisor.com/Attraction_Review-g61000-d2148199-Reviews-Lasting_Adventures-Yosemite_National_Park_California.html";

export const TRIPADVISOR_LOGO = "https://static.tacdn.com/img2/brand_refresh/Tripadvisor_lockup_horizontal_secondary_registered.svg";

export type TripadvisorReview = {
  id: string;
  author: string;
  title: string;
  quote: string;
  rating: number;
  when: string;
  published: string;
  url: string;
  bubbles: string;
  featured: boolean;
  pages: string[];
  tripadvisorId: string;
  order: number;
};

export type TripadvisorReviewSettings = {
  locationId: string;
  listingUrl: string;
  headline: string;
  intro: string;
  rating: number | null;
  count: number | null;
  ratingIcon: string;
  writeUrl: string;
  showOnHome: boolean;
};

export type TripadvisorReviewRecord = {
  settings: TripadvisorReviewSettings;
  items: TripadvisorReview[];
};

export type TripadvisorHomeReview = {
  id: string;
  author: string;
  title: string;
  quote: string;
  when: string;
  published: string;
  url: string;
  bubbles: string;
};

export type TripadvisorHomeBlock = {
  headline: string;
  intro: string;
  rating: number | null;
  count: number | null;
  listingUrl: string;
  ratingIcon: string;
  writeUrl: string;
  reviews: TripadvisorHomeReview[];
};

export type PulledTripadvisorReview = {
  tripadvisorId: string;
  author: string;
  title: string;
  quote: string;
  rating: number;
  when: string;
  published: string;
  url: string;
  bubbles: string;
};

const defaultHeadline = "What travelers say";

export function emptyTripadvisorReviewSettings(): TripadvisorReviewSettings {
  return {
    locationId: TRIPADVISOR_LOCATION_ID,
    listingUrl: TRIPADVISOR_LISTING_URL,
    headline: defaultHeadline,
    intro: "",
    rating: null,
    count: null,
    ratingIcon: "",
    writeUrl: "",
    showOnHome: true,
  };
}

export function emptyTripadvisorReviews(): TripadvisorReviewRecord {
  return { settings: emptyTripadvisorReviewSettings(), items: [] };
}

export function normalizeTripadvisorReviews(value: unknown): TripadvisorReviewRecord {
  const empty = emptyTripadvisorReviews();
  if (!value || typeof value !== "object") return empty;
  const record = value as { settings?: unknown; items?: unknown };
  const settings = record.settings && typeof record.settings === "object" ? (record.settings as Record<string, unknown>) : {};
  const items = Array.isArray(record.items) ? record.items.flatMap((item) => {
    const review = normalizeReview(item);
    return review ? [review] : [];
  }) : [];
  return {
    settings: {
      locationId: locationId(settings.locationId) || empty.settings.locationId,
      listingUrl: taPage(settings.listingUrl) || empty.settings.listingUrl,
      headline: plain(settings.headline, 120) || empty.settings.headline,
      intro: plain(settings.intro, 400),
      rating: overallRating(settings.rating),
      count: reviewCount(settings.count),
      ratingIcon: taImage(settings.ratingIcon),
      writeUrl: taPage(settings.writeUrl),
      showOnHome: settings.showOnHome !== false,
    },
    items: orderReviews(items),
  };
}

export function quotedTripadvisorReviews(record: TripadvisorReviewRecord): TripadvisorHomeBlock | null {
  if (record.settings.rating == null || record.settings.rating < 4 || !record.settings.listingUrl) return null;
  const reviews = record.items.filter(canQuote).slice(0, 6).map((item) => ({
    id: item.id,
    author: item.author,
    title: item.title,
    quote: item.quote,
    when: item.when,
    published: item.published,
    url: item.url,
    bubbles: item.bubbles,
  }));
  if (reviews.length === 0) return null;
  return {
    headline: record.settings.headline,
    intro: record.settings.intro,
    rating: record.settings.rating,
    count: record.settings.count,
    listingUrl: record.settings.listingUrl,
    ratingIcon: record.settings.ratingIcon,
    writeUrl: record.settings.writeUrl,
    reviews,
  };
}

export function homepageTripadvisorReviews(record: TripadvisorReviewRecord): TripadvisorHomeBlock | null {
  if (!record.settings.showOnHome) return null;
  return quotedTripadvisorReviews(record);
}

export function pageAssignedTripadvisorReviews(record: TripadvisorReviewRecord, path: string): TripadvisorHomeBlock | null {
  if (record.settings.rating == null || record.settings.rating < 4 || !record.settings.listingUrl) return null;
  const key = reviewPagePath(path);
  if (!key) return null;
  const reviews = record.items
    .filter((item) => item.pages.includes(key) && item.rating === 5 && Boolean(item.when) && Boolean(item.url))
    .slice(0, 6)
    .map((item) => ({
      id: item.id,
      author: item.author,
      title: item.title,
      quote: item.quote,
      when: item.when,
      published: item.published,
      url: item.url,
      bubbles: item.bubbles,
    }));
  if (reviews.length === 0) return null;
  return {
    headline: record.settings.headline,
    intro: record.settings.intro,
    rating: record.settings.rating,
    count: record.settings.count,
    listingUrl: record.settings.listingUrl,
    ratingIcon: record.settings.ratingIcon,
    writeUrl: record.settings.writeUrl,
    reviews,
  };
}

export function canQuote(item: Pick<TripadvisorReview, "featured" | "rating" | "when" | "url">) {
  return item.featured && item.rating === 5 && Boolean(item.when) && Boolean(item.url);
}

export function mergePulledReviews(items: TripadvisorReview[], pulled: PulledTripadvisorReview[], createId: () => string) {
  const wasEmpty = items.length === 0;
  const next = items.map((item) => ({ ...item }));
  let added = 0;
  let updated = 0;
  for (const review of pulled) {
    const index = next.findIndex((item) => item.tripadvisorId === review.tripadvisorId);
    if (index >= 0) {
      next[index] = {
        ...next[index],
        author: review.author,
        title: review.title,
        quote: review.quote,
        rating: review.rating,
        when: review.when,
        published: review.published,
        url: review.url,
        bubbles: review.bubbles,
        tripadvisorId: review.tripadvisorId,
      };
      updated += 1;
      continue;
    }
    added += 1;
    next.push({
      id: createId(),
      author: review.author,
      title: review.title,
      quote: review.quote,
      rating: review.rating,
      when: review.when,
      published: review.published,
      url: review.url,
      bubbles: review.bubbles,
      featured: false,
      pages: [],
      tripadvisorId: review.tripadvisorId,
      order: next.length,
    });
  }
  if (wasEmpty) {
    let remaining = 3;
    for (const item of next) {
      if (remaining <= 0) break;
      if (item.rating === 5 && item.when && item.url) {
        item.featured = true;
        remaining -= 1;
      }
    }
  }
  return { items: orderReviews(next), added, updated };
}

export function orderReviews(items: TripadvisorReview[]) {
  return items
    .slice()
    .sort((a, b) => a.order - b.order || a.author.localeCompare(b.author))
    .map((item, index) => ({ ...item, order: index }));
}

export function readLocationSummary(payload: unknown) {
  const rec = asRec(payload);
  const overall = asRec(asRec(rec?.traveler_ratings)?.overall);
  const urls = asRec(rec?.urls);
  const tripadvisor = asRec(urls?.tripadvisor);
  return {
    rating: overallRating(overall?.rating),
    count: reviewCount(overall?.count),
    listingUrl: taPage(tripadvisor?.main),
    ratingIcon: taImage(overall?.icon_url),
    writeUrl: taPage(tripadvisor?.write_review),
  };
}

export function readPulledReviews(payload: unknown): PulledTripadvisorReview[] {
  const rec = asRec(payload);
  const list = Array.isArray(rec?.data) ? rec.data : Array.isArray(rec?.reviews) ? rec.reviews : [];
  const reviews: PulledTripadvisorReview[] = [];
  for (const value of list) {
    const review = unwrapReview(value);
    if (!review) continue;
    const author = authorOf(review);
    const quote = textOf(review.text, 4000) || textOf(review.body, 4000) || textOf(review.review_text, 4000);
    const rating = ratingOf(review);
    const tripadvisorId = idOf(review);
    const dated = readDate(review.published_date ?? review.published_ts ?? review.publish_ts ?? review.published_at ?? review.published);
    if (!author || quote.length < 8 || rating == null || !tripadvisorId) continue;
    reviews.push({
      tripadvisorId,
      author,
      title: textOf(review.title, 160),
      quote,
      rating,
      when: dated.when,
      published: dated.published,
      url: urlOf(review),
      bubbles: bubblesOf(review),
    });
  }
  return reviews;
}

export function locationId(value: unknown) {
  if (typeof value !== "string" && typeof value !== "number") return "";
  const text = String(value).trim();
  if (!/^[1-9]\d{3,9}$/.test(text)) return "";
  const number = Number(text);
  if (!Number.isSafeInteger(number) || number > 2_147_483_647) return "";
  return text;
}

export function plain(value: unknown, max: number) {
  if (typeof value !== "string") return "";
  return value.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim().slice(0, max);
}

export function parseReviewSettings(input: {
  locationId: string;
  listingUrl: string;
  headline: string;
  intro: string;
  rating: string;
  count: string;
  showOnHome: boolean;
}): { error: string } | { settings: Omit<TripadvisorReviewSettings, "ratingIcon" | "writeUrl"> } {
  const headline = plain(input.headline, 120);
  if (!headline) return { error: "The homepage heading is required." };
  if (input.locationId.trim() && !locationId(input.locationId)) return { error: "The location ID should be the number in the Tripadvisor listing, such as 2148199." };
  if (input.listingUrl.trim() && !taPage(input.listingUrl)) return { error: "The Tripadvisor listing link needs to be an https address on Tripadvisor." };
  if (input.rating.trim() && overallRating(input.rating) == null) return { error: "The overall rating needs to be a number from 1 to 5, such as 5.0." };
  if (input.count.trim() && reviewCount(input.count) == null) return { error: "The review count needs to be a whole number." };
  return {
    settings: {
      locationId: locationId(input.locationId),
      listingUrl: taPage(input.listingUrl),
      headline,
      intro: plain(input.intro, 400),
      rating: input.rating.trim() ? overallRating(input.rating) : null,
      count: input.count.trim() ? reviewCount(input.count) : null,
      showOnHome: input.showOnHome,
    },
  };
}

function normalizeReview(value: unknown): TripadvisorReview | null {
  if (!value || typeof value !== "object") return null;
  const review = value as Partial<TripadvisorReview>;
  const author = plain(review.author, 80);
  const quote = plain(review.quote, 4000);
  const rating = starRating(review.rating);
  const id = plain(review.id, 80);
  const tripadvisorId = plain(review.tripadvisorId, 40);
  if (!id || !author || quote.length < 8 || rating == null || !tripadvisorId) return null;
  return {
    id,
    author,
    title: plain(review.title, 160),
    quote,
    rating,
    when: plain(review.when, 40),
    published: publishedDay(review.published),
    url: taPage(review.url),
    bubbles: taImage(review.bubbles),
    featured: review.featured === true,
    pages: reviewPagePaths(review.pages),
    tripadvisorId,
    order: typeof review.order === "number" && Number.isFinite(review.order) ? review.order : 0,
  };
}

function unwrapReview(value: unknown) {
  const rec = asRec(value);
  if (!rec) return null;
  if (!rec.text && !rec.body && !rec.review_text) {
    const nested = asRec(rec.review);
    if (nested) return nested;
  }
  return rec;
}

function authorOf(review: Record<string, unknown>) {
  const user = asRec(review.user) ?? asRec(review.reviewer) ?? asRec(review.author);
  const named = user ? plain(user.username ?? user.display_name ?? user.name, 80) : "";
  return named || plain(review.username ?? review.author_name, 80);
}

function ratingOf(review: Record<string, unknown>) {
  const direct = starRating(review.rating);
  if (direct) return direct;
  const rating = asRec(review.rating);
  if (rating) {
    const nested = starRating(rating.value ?? rating.rating ?? rating.overall);
    if (nested) return nested;
  }
  const overall = asRec(review.overall) ?? asRec(asRec(review.traveler_ratings)?.overall);
  if (overall) return starRating(overall.rating ?? overall.value);
  return starRating(review.overall_rating);
}

function bubblesOf(review: Record<string, unknown>) {
  const direct = taImage(review.rating_image_url) || taImage(review.rating_icon_url);
  if (direct) return direct;
  const rating = asRec(review.rating);
  if (!rating) return "";
  return taImage(rating.icon_url) || taImage(rating.rating_image_url);
}

function urlOf(review: Record<string, unknown>) {
  const direct = taPage(review.url) || taPage(review.web_url) || taPage(review.review_url);
  if (direct) return direct;
  const urls = asRec(review.urls);
  const tripadvisor = asRec(urls?.tripadvisor);
  return taPage(tripadvisor?.review) || taPage(tripadvisor?.main);
}

function idOf(review: Record<string, unknown>) {
  const id = review.id ?? review.review_id;
  if (typeof id === "number" && Number.isFinite(id)) return String(Math.trunc(id));
  return plain(id, 40);
}

function textOf(value: unknown, max: number) {
  if (typeof value === "string") return plain(value, max);
  const rec = asRec(value);
  if (!rec) return "";
  return plain(rec.text ?? rec.value ?? rec.body, max);
}

function readDate(value: unknown) {
  const text = typeof value === "number" && Number.isFinite(value)
    ? new Date(value > 10_000_000_000 ? value : value * 1000).toISOString()
    : typeof value === "string"
      ? value.trim()
      : "";
  const match = /^(\d{4})-(\d{2})(?:-(\d{2}))?/.exec(text);
  if (!match) return { published: "", when: "" };
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = match[3] ? Number(match[3]) : null;
  if (month < 1 || month > 12 || (day != null && (day < 1 || day > 31))) return { published: "", when: "" };
  const date = new Date(Date.UTC(year, month - 1, day ?? 1));
  if (Number.isNaN(date.getTime())) return { published: "", when: "" };
  const published = day == null ? `${match[1]}-${match[2]}` : `${match[1]}-${match[2]}-${match[3]}`;
  const when = new Intl.DateTimeFormat("en-US", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
    ...(day == null ? {} : { day: "numeric" }),
  }).format(date);
  return { published, when };
}

function publishedDay(value: unknown) {
  if (typeof value !== "string") return "";
  return /^\d{4}-\d{2}(?:-\d{2})?$/.test(value) ? value : "";
}

function asRec(value: unknown) {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  return value as Record<string, unknown>;
}

export function taPage(value: unknown) {
  return httpsOnHost(value, false);
}

export function taImage(value: unknown, depth = 0): string {
  if (typeof value === "string") return httpsOnHost(value, true);
  if (depth > 2) return "";
  const rec = asRec(value);
  if (!rec) return "";
  for (const key of ["url", "svg", "original", "large", "medium", "small", "thumbnail"]) {
    const found = taImage(rec[key], depth + 1);
    if (found) return found;
  }
  return "";
}

function httpsOnHost(value: unknown, image: boolean) {
  if (typeof value !== "string") return "";
  const text = value.trim();
  if (!text || text.length > 800 || /\s/.test(text)) return "";
  try {
    const url = new URL(text);
    if (url.protocol !== "https:" || url.username || url.password) return "";
    const host = url.hostname.toLowerCase();
    const page = host === "tripadvisor.com" || host.endsWith(".tripadvisor.com");
    const allowed = image ? page || host === "tacdn.com" || host.endsWith(".tacdn.com") : page;
    return allowed ? url.toString() : "";
  } catch {
    return "";
  }
}

function starRating(value: unknown) {
  const number = typeof value === "number" ? value : typeof value === "string" && value.trim() ? Number(value) : NaN;
  if (!Number.isFinite(number)) return null;
  const rounded = Math.round(number);
  if (rounded < 1 || rounded > 5) return null;
  return rounded;
}

function overallRating(value: unknown) {
  const number = typeof value === "number" ? value : typeof value === "string" && String(value).trim() ? Number(value) : NaN;
  if (!Number.isFinite(number) || number < 1 || number > 5) return null;
  return Math.round(number * 10) / 10;
}

function reviewCount(value: unknown) {
  const number = typeof value === "number" ? value : typeof value === "string" && String(value).trim() ? Number(value) : NaN;
  if (!Number.isInteger(number) || number < 1 || number > 10_000_000) return null;
  return number;
}
