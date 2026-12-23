import type { FormattedTrip, TripReview, TripSection } from "@/lib/format-body";

export type TripQa = { question: string; answer: string; catalogId?: string };
export type TripDay = { title: string; meta: string; html: string };
/** `note: null` leaves the date without a note. A string sets the note, and "" removes it. */
export type TripDate = { when: string; note: string | null };
export type TripMonth = { label: string; dates: TripDate[] };

export type TripModule =
  | { id: string; hidden: boolean; type: "html"; html: string }
  | { id: string; hidden: boolean; type: "dates"; title: string; months: TripMonth[]; option?: string }
  | { id: string; hidden: boolean; type: "days"; note: string; footer: string; days: TripDay[] }
  | { id: string; hidden: boolean; type: "details"; html: string }
  | { id: string; hidden: boolean; type: "prepare"; items: TripQa[] }
  | { id: string; hidden: boolean; type: "faqs"; items: TripQa[] }
  | { id: string; hidden: boolean; type: "photos"; photos: { src: string; alt: string }[] }
  | { id: string; hidden: boolean; type: "permits"; html: string; through: string }
  | { id: string; hidden: boolean; type: "reviews"; reviews: TripReview[] }
  | { id: string; hidden: boolean; type: "note"; title: string; html: string }
  | { id: string; hidden: boolean; type: "alert"; alertId: string };

export type TripLayout = {
  meeting: string;
  mapHref: string;
  mapLabel: string;
  modules: TripModule[];
};

const moduleTypes = new Set(["html", "dates", "days", "details", "prepare", "faqs", "photos", "permits", "reviews", "note", "alert"]);

export function layoutFromFormatted(formatted: FormattedTrip): TripLayout {
  const modules: TripModule[] = [];
  let htmlCount = 0;
  let dateCount = 0;
  let daysCount = 0;
  for (const section of formatted.sections) {
    if (section.kind === "dates" && /\b2026\b/.test(section.title)) {
      modules.push(datesModule(section, dateCount, true));
      dateCount += 1;
      continue;
    }
    if (section.kind === "html") {
      modules.push({ id: `html-${htmlCount}`, hidden: false, type: "html", html: section.html });
      htmlCount += 1;
    } else if (section.kind === "dates") {
      modules.push(datesModule(section, dateCount, false));
      dateCount += 1;
    } else if (section.kind === "days") {
      modules.push({
        id: daysCount === 0 ? "itinerary" : `itinerary-${daysCount}`,
        hidden: false,
        type: "days",
        note: section.note,
        footer: section.footer,
        days: section.days,
      });
      daysCount += 1;
    } else if (section.kind === "details") {
      modules.push({ id: "details", hidden: false, type: "details", html: section.html });
    } else if (section.kind === "prepare") {
      modules.push({ id: "prepare", hidden: false, type: "prepare", items: section.items });
    } else {
      modules.push({ id: "faqs", hidden: false, type: "faqs", items: section.items });
    }
  }
  modules.push({ id: "photos", hidden: formatted.photos.length === 0, type: "photos", photos: formatted.photos });
  modules.push({ id: "reviews", hidden: formatted.reviews.length === 0, type: "reviews", reviews: formatted.reviews });
  return {
    meeting: formatted.meeting ?? "",
    mapHref: formatted.map?.href ?? "",
    mapLabel: formatted.map?.label ?? "",
    modules,
  };
}

function datesModule(section: Extract<TripSection, { kind: "dates" }>, index: number, hidden: boolean): TripModule {
  return {
    id: `dates-${index}`,
    hidden,
    type: "dates",
    title: section.title,
    months: section.months.map((month) => ({
      label: month.label,
      dates: month.dates.map((when) => ({ when, note: null })),
    })),
    ...(section.option ? { option: section.option } : {}),
  };
}

export function emptyTripLayout(): TripLayout {
  return storyLayout("<p></p>");
}

export function storyLayout(html: string): TripLayout {
  return {
    meeting: "",
    mapHref: "",
    mapLabel: "",
    modules: [{ id: "story", hidden: false, type: "html", html: html.trim() || "<p></p>" }],
  };
}

export function storyHtml(layout: TripLayout) {
  return layout.modules
    .filter((module): module is Extract<TripModule, { type: "html" }> => module.type === "html" && !module.hidden)
    .map((module) => module.html)
    .join("");
}

export function layoutHasSections(layout: TripLayout) {
  const visible = layout.modules.filter((module) => !module.hidden);
  const stories = visible.filter((module) => module.type === "html");
  return visible.length !== stories.length || stories.length > 1;
}

function clip(value: unknown, max: number) {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

function readDate(value: unknown): TripDate | null {
  if (typeof value === "string") {
    const when = clip(value, 180);
    return when ? { when, note: null } : null;
  }
  if (!value || typeof value !== "object") return null;
  const when = clip((value as { when?: unknown }).when, 180);
  if (!when) return null;
  const rawNote = (value as { note?: unknown }).note;
  if (typeof rawNote !== "string") return { when, note: null };
  return { when, note: clip(rawNote, 160) };
}

function readQa(value: unknown): TripQa | null {
  if (!value || typeof value !== "object") return null;
  const item = value as TripQa;
  const question = clip(item.question, 240);
  const answer = clip(item.answer, 20000);
  const catalogId = clip(item.catalogId, 96);
  if (!question) return null;
  return { question, answer, ...(catalogId && /^[a-z0-9-]+$/.test(catalogId) ? { catalogId } : {}) };
}

function readModule(value: unknown): TripModule | null {
  if (!value || typeof value !== "object") return null;
  const module = value as { id?: unknown; hidden?: unknown; type?: unknown };
  const id = clip(module.id, 40);
  const type = clip(module.type, 20);
  if (!id || !moduleTypes.has(type) || typeof module.hidden !== "boolean") return null;
  const hidden = module.hidden;
  if (type === "html" || type === "details") return { id, hidden, type, html: clip((value as { html?: unknown }).html, 120000) };
  if (type === "note") {
    const title = clip((value as { title?: unknown }).title, 140);
    if (!title) return null;
    return { id, hidden, type, title, html: clip((value as { html?: unknown }).html, 8000) };
  }
  if (type === "permits") return { id, hidden, type, html: clip((value as { html?: unknown }).html, 8000), through: clip((value as { through?: unknown }).through, 40) };
  if (type === "alert") {
    const alertId = clip((value as { alertId?: unknown }).alertId, 40).toLowerCase();
    if (alertId && !/^[a-z0-9-]{4,40}$/.test(alertId)) return null;
    return { id, hidden, type, alertId };
  }
  if (type === "dates") {
    const title = clip((value as { title?: unknown }).title, 80);
    const months = Array.isArray((value as { months?: unknown }).months)
      ? (value as { months: unknown[] }).months
          .map((month) => {
            if (!month || typeof month !== "object") return null;
            const label = clip((month as { label?: unknown }).label, 80);
            const dates = Array.isArray((month as { dates?: unknown }).dates)
              ? (month as { dates: unknown[] }).dates.map(readDate).filter((date): date is TripDate => Boolean(date)).slice(0, 40)
              : [];
            if (!label) return null;
            return { label, dates };
          })
          .filter((month): month is TripMonth => Boolean(month))
          .slice(0, 18)
      : [];
    if (!title) return null;
    const option = clip((value as { option?: unknown }).option, 40);
    return { id, hidden, type, title, months, ...(option ? { option } : {}) };
  }
  if (type === "days") {
    const days = Array.isArray((value as { days?: unknown }).days)
      ? (value as { days: unknown[] }).days
          .map((day) => {
            if (!day || typeof day !== "object") return null;
            const title = clip((day as { title?: unknown }).title, 120);
            if (!title) return null;
            return { title, meta: clip((day as { meta?: unknown }).meta, 160), html: clip((day as { html?: unknown }).html, 8000) };
          })
          .filter((day): day is TripDay => Boolean(day))
          .slice(0, 20)
      : [];
    return {
      id,
      hidden,
      type,
      note: clip((value as { note?: unknown }).note, 4000),
      footer: clip((value as { footer?: unknown }).footer, 8000),
      days,
    };
  }
  if (type === "prepare" || type === "faqs") {
    const items = Array.isArray((value as { items?: unknown }).items)
      ? (value as { items: unknown[] }).items.map(readQa).filter((item): item is TripQa => Boolean(item)).slice(0, 30)
      : [];
    return { id, hidden, type, items };
  }
  if (type === "photos") {
    const photos = Array.isArray((value as { photos?: unknown }).photos)
      ? (value as { photos: unknown[] }).photos
          .map((photo) => {
            if (!photo || typeof photo !== "object") return null;
            const src = clip((photo as { src?: unknown }).src, 400);
            if (!src.startsWith("/") && !src.startsWith("https://")) return null;
            return { src, alt: clip((photo as { alt?: unknown }).alt, 180) };
          })
          .filter((photo): photo is { src: string; alt: string } => Boolean(photo))
          .slice(0, 40)
      : [];
    return { id, hidden, type, photos };
  }
  const reviews = Array.isArray((value as { reviews?: unknown }).reviews)
    ? (value as { reviews: unknown[] }).reviews
        .map((review) => {
          if (!review || typeof review !== "object") return null;
          const quote = clip((review as { quote?: unknown }).quote, 4000);
          if (!quote) return null;
          return { title: clip((review as { title?: unknown }).title, 160), quote, who: clip((review as { who?: unknown }).who, 120) };
        })
        .filter((review): review is TripReview => Boolean(review))
        .slice(0, 40)
    : [];
  return { id, hidden, type: "reviews", reviews };
}

export function parseTripLayout(value: unknown): { error: string } | { layout: TripLayout } {
  if (!value || typeof value !== "object") return { error: "The trip sections could not be read. Try again." };
  const record = value as { meeting?: unknown; mapHref?: unknown; mapLabel?: unknown; modules?: unknown };
  if (!Array.isArray(record.modules) || record.modules.length === 0) return { error: "Keep at least one section on the trip." };
  if (record.modules.length > 40) return { error: "A trip can hold 40 sections." };
  const modules: TripModule[] = [];
  for (const item of record.modules) {
    const module = readModule(item);
    if (!module) return { error: "One section is missing a title or a date. Open each section and fill it in." };
    modules.push(module);
  }
  const mapHref = clip(record.mapHref, 400);
  return {
    layout: {
      meeting: clip(record.meeting, 240),
      mapHref: mapHref.startsWith("https://") || mapHref.startsWith("/") ? mapHref : "",
      mapLabel: clip(record.mapLabel, 80),
      modules,
    },
  };
}

export function blankTripModule(type: TripModule["type"], alertId = ""): TripModule {
  const id = `m-${Math.random().toString(36).slice(2, 8)}`;
  if (type === "alert") return { id, hidden: false, type, alertId };
  if (type === "html") return { id, hidden: false, type, html: "<p></p>" };
  if (type === "dates") return { id, hidden: false, type, title: "Departure dates", months: [{ label: "May", dates: [] }] };
  if (type === "days") return { id, hidden: false, type, note: "", footer: "", days: [{ title: "Day 1", meta: "", html: "" }] };
  if (type === "details") return { id, hidden: false, type, html: "" };
  if (type === "prepare") return { id, hidden: false, type, items: [{ question: "What should I bring?", answer: "" }] };
  if (type === "faqs") return { id, hidden: false, type, items: [{ question: "", answer: "" }] };
  if (type === "photos") return { id, hidden: false, type, photos: [] };
  if (type === "permits") return { id, hidden: false, type, html: "", through: "" };
  if (type === "reviews") return { id, hidden: false, type, reviews: [] };
  return { id, hidden: false, type: "note", title: "New note", html: "" };
}
