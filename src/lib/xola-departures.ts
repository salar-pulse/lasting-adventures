import { datesYear } from "@/lib/departure-note";
import type { TripDate, TripLayout, TripModule, TripMonth } from "@/lib/trip-layout";

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] as const;
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const SHORT_MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];

export type DeparturePlan = {
  layout: TripLayout;
  /** Dates that should be on the Xola schedule after this save. */
  dates: string[];
  /** New rows added from Xola. Each one has an empty note. */
  added: number;
  changed: boolean;
};

/** Start day of a departure line, as YYYY-MM-DD. The note is ignored. */
export function departureIso(when: string, year: number | null) {
  if (!year) return null;
  const match = /^(?:Mon|Tue|Wed|Thu|Fri|Sat|Sun),\s+([A-Za-z]+)\.?\s+(\d{1,2})/i.exec(when.trim());
  if (!match) return null;
  const month = monthIndex(match[1]);
  const day = Number(match[2]);
  if (month < 0 || day < 1 || day > 31) return null;
  return isoFromParts(year, month, day);
}

export function normalizeIso(value: string) {
  const match = /^(\d{4}-\d{2}-\d{2})/.exec(value.trim());
  return match ? match[1] : "";
}

/**
 * Bring Xola dates onto the trip and list the dates Xola should keep.
 * Rows that are already on the trip keep their note and their wording.
 * A date removed from the trip is not added back, and a future date in a
 * season this page shows is dropped from the Xola list.
 */
export function planDepartureSync(input: {
  previous: TripLayout | null;
  submitted: TripLayout;
  xolaDates: string[];
  durationDays: number;
  today: string;
}): DeparturePlan {
  const duration = Math.min(60, Math.max(1, Math.floor(input.durationDays) || 1));
  const previousIsos = new Set(departureIsos(input.previous, false));
  const submittedIsos = new Set(departureIsos(input.submitted, false));
  const visibleIsos = new Set(departureIsos(input.submitted, true));
  const removed = [...previousIsos].filter((iso) => !submittedIsos.has(iso));
  const managed = managedYears(input.submitted);
  const xolaIsos = unique(input.xolaDates.map(normalizeIso).filter(Boolean));
  const removedFromXola = new Set(removed.filter((iso) => iso >= input.today && managed.has(yearOf(iso))));

  const incoming = xolaIsos.filter((iso) => {
    if (iso < input.today || submittedIsos.has(iso) || removed.includes(iso)) return false;
    return managed.has(yearOf(iso));
  });

  const layout = incoming.length ? addDepartures(input.submitted, incoming, duration) : input.submitted;
  const dates = unique([
    ...xolaIsos.filter((iso) => !removedFromXola.has(iso)),
    ...visibleIsos,
  ]).sort();
  const added = countAdded(input.submitted, layout);
  return { layout, dates, added, changed: added > 0 || !sameList(dates, xolaIsos) };
}

export function formatDeparture(iso: string, durationDays: number) {
  const start = partsOf(iso);
  if (!start) return null;
  const duration = Math.min(60, Math.max(1, Math.floor(durationDays) || 1));
  const startText = `${WEEKDAYS[weekdayIndex(start.year, start.month, start.day)]}, ${MONTHS[start.month]} ${ordinal(start.day)}`;
  if (duration < 2) return { when: startText, month: MONTHS[start.month], year: start.year };
  const endIso = addDays(iso, duration - 1);
  const end = partsOf(endIso);
  if (!end) return { when: startText, month: MONTHS[start.month], year: start.year };
  const endText = `${WEEKDAYS[weekdayIndex(end.year, end.month, end.day)]}, ${MONTHS[end.month]} ${ordinal(end.day)}`;
  return { when: `${startText} – ${endText}`, month: MONTHS[start.month], year: start.year };
}

export function todayInCalifornia(now = new Date()) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Los_Angeles",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

export function availabilityWindows(isos: string[]) {
  const sorted = unique(isos.filter((iso) => normalizeIso(iso) === iso)).sort();
  const windows: { start: string; end: string; isos: string[] }[] = [];
  let batch: string[] = [];
  for (const iso of sorted) {
    if (batch.length && daysBetween(batch[0], iso) > 59) {
      windows.push({ start: batch[0], end: batch[batch.length - 1], isos: batch });
      batch = [];
    }
    batch.push(iso);
  }
  if (batch.length) windows.push({ start: batch[0], end: batch[batch.length - 1], isos: batch });
  return windows;
}

/** Xola availability windows that cover a calendar year, each at most 60 days. */
export function seasonWindows(year: number) {
  const windows: { start: string; end: string }[] = [];
  let start = `${year}-01-01`;
  const last = `${year}-12-31`;
  while (start <= last) {
    const spanned = addDays(start, 59);
    const end = spanned < last ? spanned : last;
    windows.push({ start, end });
    start = addDays(end, 1);
  }
  return windows;
}

/** Month groups for the public date list, using Xola start days and the trip length. */
export function monthsFromDepartures(
  isos: string[],
  durationDays: number,
  notes: Readonly<Record<string, string | null>> = {},
): TripMonth[] {
  const months: TripMonth[] = [];
  for (const iso of unique(isos.map(normalizeIso).filter(Boolean)).sort()) {
    const formatted = formatDeparture(iso, durationDays);
    if (!formatted) continue;
    const date: TripDate = { when: formatted.when, note: notes[iso] ?? null };
    const month = months.find((item) => item.label === formatted.month);
    if (month) month.dates.push(date);
    else months.push({ label: formatted.month, dates: [date] });
  }
  return months;
}

/** Notes already written on the page, keyed by the departure start day. */
export function notesByDeparture(months: TripMonth[], year: number | null) {
  const notes: Record<string, string | null> = {};
  if (!year) return notes;
  for (const month of months) {
    for (const date of month.dates) {
      const iso = departureIso(date.when, year);
      if (iso) notes[iso] = date.note;
    }
  }
  return notes;
}

export function openSeats(value: unknown) {
  if (typeof value === "number" && Number.isFinite(value)) return Math.max(0, Math.floor(value));
  if (Array.isArray(value)) {
    const nums = value.filter((item): item is number => typeof item === "number" && Number.isFinite(item));
    if (!nums.length) return null;
    return Math.max(...nums.map((item) => Math.floor(item)));
  }
  if (value && typeof value === "object") {
    const nums = Object.values(value).filter((item): item is number => typeof item === "number" && Number.isFinite(item));
    if (!nums.length) return null;
    return Math.max(...nums.map((item) => Math.floor(item)));
  }
  return null;
}

function addDepartures(layout: TripLayout, isos: string[], durationDays: number): TripLayout {
  const extras = new Map<string, { when: string; month: string; year: number }[]>();
  for (const iso of isos) {
    const formatted = formatDeparture(iso, durationDays);
    if (!formatted) continue;
    const host = hostModule(layout, formatted.year);
    if (!host) continue;
    const list = extras.get(host.id) ?? [];
    list.push(formatted);
    extras.set(host.id, list);
  }
  if (!extras.size) return layout;
  return {
    ...layout,
    modules: layout.modules.map((module) => {
      const adding = module.type === "dates" ? extras.get(module.id) : undefined;
      if (!adding?.length || module.type !== "dates") return module;
      return { ...module, months: insertMonths(module.months, adding) };
    }),
  };
}

function insertMonths(months: TripMonth[], adding: { when: string; month: string; year: number }[]) {
  const next = months.map((month) => ({ ...month, dates: [...month.dates] }));
  for (const item of adding) {
    const index = monthIndex(item.month);
    let month = next.find((entry) => monthIndex(entry.label) === index);
    if (!month) {
      if (next.length >= 18) continue;
      month = { label: item.month, dates: [] };
      const at = next.findIndex((entry) => {
        const current = monthIndex(entry.label);
        return current > index && index >= 0;
      });
      if (at === -1) next.push(month);
      else next.splice(at, 0, month);
    }
    if (month.dates.length >= 40) continue;
    const date: TripDate = { when: item.when, note: null };
    const day = dayOf(item.when);
    const place = month.dates.findIndex((entry) => dayOf(entry.when) > day);
    if (place === -1) month.dates.push(date);
    else month.dates.splice(place, 0, date);
  }
  return next;
}

function hostModule(layout: TripLayout, year: number) {
  return layout.modules.find((module): module is Extract<TripModule, { type: "dates" }> => module.type === "dates" && !module.hidden && datesYear(module.title) === year);
}

/** Years named on a visible departure list, such as "2027 departures". */
function managedYears(layout: TripLayout) {
  const years = layout.modules.flatMap((module) => {
    if (module.type !== "dates" || module.hidden) return [];
    const year = datesYear(module.title);
    return year ? [year] : [];
  });
  return new Set(years);
}

export function departureIsos(layout: TripLayout | null, visibleOnly: boolean) {
  if (!layout) return [];
  const isos: string[] = [];
  for (const module of layout.modules) {
    if (module.type !== "dates" || (visibleOnly && module.hidden)) continue;
    const year = datesYear(module.title);
    for (const month of module.months) {
      for (const date of month.dates) {
        const iso = departureIso(date.when, year);
        if (iso) isos.push(iso);
      }
    }
  }
  return unique(isos);
}

function countAdded(before: TripLayout, after: TripLayout) {
  return Math.max(0, departureIsos(after, false).length - departureIsos(before, false).length);
}

function sameList(left: string[], right: string[]) {
  if (left.length !== right.length) return false;
  const other = [...right].sort();
  return left.every((iso, index) => iso === other[index]);
}

function unique(values: string[]) {
  return [...new Set(values)];
}

function yearOf(iso: string) {
  return Number(iso.slice(0, 4));
}

function monthIndex(label: string) {
  for (let index = 0; index < MONTHS.length; index += 1) {
    if (new RegExp(`\\b${MONTHS[index]}\\b`, "i").test(label)) return index;
  }
  const lower = label.toLowerCase();
  for (let index = 0; index < SHORT_MONTHS.length; index += 1) {
    if (new RegExp(`\\b${SHORT_MONTHS[index]}\\b`, "i").test(lower)) return index;
  }
  return -1;
}

function dayOf(when: string) {
  const match = /\b(\d{1,2})(?:st|nd|rd|th)?\b/.exec(when);
  return match ? Number(match[1]) : 99;
}

function ordinal(day: number) {
  const teen = day % 100;
  if (teen >= 11 && teen <= 13) return `${day}th`;
  if (day % 10 === 1) return `${day}st`;
  if (day % 10 === 2) return `${day}nd`;
  if (day % 10 === 3) return `${day}rd`;
  return `${day}th`;
}

function isoFromParts(year: number, month: number, day: number) {
  return `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

function partsOf(iso: string) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]) - 1;
  const day = Number(match[3]);
  if (month < 0 || month > 11 || day < 1 || day > 31) return null;
  return { year, month, day };
}

function weekdayIndex(year: number, month: number, day: number) {
  return new Date(Date.UTC(year, month, day)).getUTCDay();
}

function addDays(iso: string, days: number) {
  const part = partsOf(iso);
  if (!part) return iso;
  const date = new Date(Date.UTC(part.year, part.month, part.day + days));
  return isoFromParts(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate());
}

function daysBetween(start: string, end: string) {
  const from = partsOf(start);
  const to = partsOf(end);
  if (!from || !to) return 0;
  return Math.round((Date.UTC(to.year, to.month, to.day) - Date.UTC(from.year, from.month, from.day)) / 86400000);
}
