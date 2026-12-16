import type { TripLayout } from "@/lib/trip-layout";
import {
  availabilityWindows,
  departureIsos,
  normalizeIso,
  openSeats,
  planDepartureSync,
  todayInCalifornia,
  type DeparturePlan,
} from "@/lib/xola-departures";
import { durationMinutes, readListings, type XolaListing } from "@/lib/xola-catalog";

const API = "https://xola.com/api";
const VERSION = "2025-07-07";
const SITE_SCHEDULE = "Site departures";

export function xolaKey() {
  const key = process.env.XOLA_API_KEY?.trim();
  return key || null;
}

type RemoteSchedule = {
  id: string;
  name?: string;
  type?: string;
  repeat?: string;
  departure?: string;
  dates: string[];
  times?: number[];
  priceDelta?: number;
};

export type AlignResult =
  | { ok: true; layout: TripLayout; scheduleId?: string; added: number; pushed: boolean }
  | { ok: false; error: string; scheduleId?: string };

/** Open seats for each visible departure. Missing Xola data leaves the page's own sold-out text in place. */
export async function loadDepartureSeats(experienceId: string, layout: TripLayout) {
  if (!experienceIdSafe(experienceId)) return undefined;
  const isos = departureIsos(layout, true);
  if (!isos.length) return undefined;
  const seats: Record<string, number> = {};
  let any = false;
  await Promise.all(
    availabilityWindows(isos).map(async (window) => {
      const body = await readAvailability(experienceId, window.start, window.end);
      if (!body) return;
      any = true;
      for (const iso of window.isos) {
        const value = Object.prototype.hasOwnProperty.call(body, iso) ? openSeats(body[iso]) : 0;
        if (value != null) seats[iso] = value;
      }
    }),
  );
  return any ? seats : undefined;
}

/**
 * Add this page's departures to Xola, and add Xola's new dates here.
 * Existing notes are not replaced. Nothing is written when the API key is missing.
 */
export async function alignDepartures(input: {
  experienceId: string;
  sellerId: string;
  previous: TripLayout | null;
  submitted: TripLayout;
  durationDays: number;
  scheduleId?: string;
}): Promise<AlignResult> {
  if (!xolaKey()) return { ok: false, error: "Add XOLA_API_KEY on the server before sending departures to Xola. Notes were left as they are." };
  if (!experienceIdSafe(input.experienceId)) return { ok: false, error: "The Xola experience id does not look right. Notes were left as they are." };

  const loaded = await xolaGet(`/experiences/${encodeURIComponent(input.experienceId)}?expand=schedules`);
  if (!loaded.ok) return { ok: false, error: `${loaded.error} Notes were left as they are.` };
  const schedules = readSchedules(loaded.body);
  const picked = pickSchedule(schedules, input.scheduleId);
  if (picked.kind === "multi") {
    return { ok: false, error: "This Xola listing has more than one departure list, so dates were not changed there. Notes were left as they are." };
  }

  const plan = planDepartureSync({
    previous: input.previous,
    submitted: input.submitted,
    xolaDates: picked.kind === "schedule" ? picked.schedule.dates : [],
    durationDays: input.durationDays,
    today: todayInCalifornia(),
  });

  if (!plan.changed) {
    return { ok: true, layout: input.submitted, scheduleId: picked.kind === "schedule" ? picked.schedule.id : input.scheduleId, added: 0, pushed: false };
  }
  if (!plan.dates.length) {
    return { ok: false, error: "Keep at least one departure before updating Xola. Notes were left as they are." };
  }

  if (picked.kind === "schedule") {
    const wrote = await writeSchedule(input.experienceId, picked.schedule, plan);
    if (!wrote.ok) return { ok: false, error: `${wrote.error} Notes were left as they are.`, scheduleId: picked.schedule.id };
    return { ok: true, layout: plan.layout, scheduleId: picked.schedule.id, added: plan.added, pushed: wrote.pushed };
  }

  const created = await xolaSend(`/experiences/${encodeURIComponent(input.experienceId)}/schedules`, {
    name: SITE_SCHEDULE,
    type: "available",
    repeat: "custom",
    departure: "varies",
    dates: plan.dates,
    priceDelta: 0,
    source: "lasting-adventures",
  });
  if (!created.ok) return { ok: false, error: `${created.error} Notes were left as they are.` };
  return { ok: true, layout: plan.layout, scheduleId: readId(created.body) ?? undefined, added: plan.added, pushed: true };
}

export async function createXolaExperience(input: {
  sellerId: string;
  name: string;
  summary: string;
  description: string;
  price: number;
  durationDays: number;
}) {
  if (!xolaKey()) return { ok: false as const, error: "Add XOLA_API_KEY on the server before creating a Xola listing. Notes were left as they are." };
  if (!input.sellerId.trim()) return { ok: false as const, error: "The Xola seller id is missing. Notes were left as they are." };
  const minutes = durationMinutes(input.durationDays);
  const excerpt = (input.summary || input.name).slice(0, 500);
  const created = await xolaSend("/experiences", {
    name: input.name.slice(0, 255),
    seller: input.sellerId,
    excerpt,
    desc: (input.description || excerpt).slice(0, 8000),
    price: Math.max(0, input.price),
    currency: "USD",
    priceType: "person",
    duration: minutes,
    eventDuration: minutes,
    scheduleType: "day",
    cancellationPolicy: "Cancel within 48 hours of booking for a full refund. Cancel at least 30 days before the trip for a transferable lifetime credit.",
  });
  if (!created.ok) return created;
  const id = readId(created.body);
  if (!id) return { ok: false as const, error: "Xola created a listing but did not return its id. Notes were left as they are." };
  return { ok: true as const, id };
}

export async function updateXolaExperience(experienceId: string, patch: Record<string, unknown>) {
  if (!xolaKey()) return { ok: false as const, error: "Add XOLA_API_KEY on the server before updating a Xola listing. The website was saved." };
  if (!experienceIdSafe(experienceId)) return { ok: false as const, error: "The Xola listing number does not look right. The website was saved." };
  const wrote = await xolaSend(`/experiences/${encodeURIComponent(experienceId)}`, patch, "PUT");
  if (!wrote.ok) return { ok: false as const, error: `${wrote.error} The website was saved.` };
  return { ok: true as const };
}

export async function listSellerExperiences(sellerId: string) {
  if (!xolaKey()) return { ok: false as const, error: "Add XOLA_API_KEY on the server before checking Xola." };
  if (!sellerId.trim()) return { ok: false as const, error: "The Xola seller id is missing." };
  const listings: XolaListing[] = [];
  let skip = 0;
  for (let page = 0; page < 10; page += 1) {
    const loaded = await xolaSend(`/experiences?seller=${encodeURIComponent(sellerId)}&limit=100&skip=${skip}`, undefined, "GET", "2018-02-26");
    if (!loaded.ok) return loaded;
    const batch = readListings(loaded.body);
    listings.push(...batch);
    if (batch.length < 100) break;
    skip += batch.length;
  }
  return { ok: true as const, listings };
}

async function writeSchedule(experienceId: string, schedule: RemoteSchedule, plan: DeparturePlan) {
  const current = unique(schedule.dates.map(normalizeIso).filter(Boolean)).sort();
  if (same(current, plan.dates)) return { ok: true as const, pushed: false };
  const wrote = await xolaSend(
    `/experiences/${encodeURIComponent(experienceId)}/schedules/${encodeURIComponent(schedule.id)}`,
    {
      name: schedule.name || SITE_SCHEDULE,
      type: "available",
      repeat: "custom",
      departure: schedule.departure === "fixed" ? "fixed" : "varies",
      dates: plan.dates,
      priceDelta: schedule.priceDelta ?? 0,
      ...(schedule.departure === "fixed" && schedule.times?.length ? { times: schedule.times } : {}),
    },
    "PUT",
  );
  if (!wrote.ok) return wrote;
  return { ok: true as const, pushed: true };
}

function pickSchedule(schedules: RemoteSchedule[], savedId?: string): { kind: "schedule"; schedule: RemoteSchedule } | { kind: "multi" } | { kind: "none" } {
  const custom = schedules.filter((schedule) => schedule.repeat === "custom" && schedule.type !== "unavailable" && schedule.type !== "blackout");
  const owned = custom.find((schedule) => schedule.name === SITE_SCHEDULE);
  if (owned) return { kind: "schedule", schedule: owned };
  const saved = savedId ? schedules.find((schedule) => schedule.id === savedId) : undefined;
  if (saved?.repeat === "custom" && saved.type !== "unavailable" && saved.type !== "blackout") return { kind: "schedule", schedule: saved };
  if (custom.length > 1) return { kind: "multi" };
  if (custom.length === 1 && custom[0]) return { kind: "schedule", schedule: custom[0] };
  return { kind: "none" };
}

async function readAvailability(experienceId: string, start: string, end: string) {
  try {
    const response = await fetch(
      `${API}/experiences/${encodeURIComponent(experienceId)}/availability?start=${start}&end=${end}`,
      { headers: { Accept: "application/json" }, next: { revalidate: 120 }, signal: AbortSignal.timeout(8000) },
    );
    if (!response.ok) return null;
    const body: unknown = await response.json();
    if (!body || typeof body !== "object" || Array.isArray(body)) return null;
    return body as Record<string, unknown>;
  } catch {
    return null;
  }
}

async function xolaGet(path: string) {
  return xolaSend(path, undefined, "GET");
}

async function xolaSend(path: string, payload?: unknown, method = "POST", version = VERSION) {
  const key = xolaKey();
  if (!key) return { ok: false as const, error: "Add XOLA_API_KEY on the server before talking to Xola." };
  try {
    const response = await fetch(`${API}${path}`, {
      method,
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
        "X-API-KEY": key,
        "x-api-version": version,
      },
      body: payload === undefined ? undefined : JSON.stringify(payload),
      cache: "no-store",
      signal: AbortSignal.timeout(12000),
    });
    const text = await response.text();
    let body: unknown = null;
    if (text) {
      try {
        body = JSON.parse(text);
      } catch {
        body = null;
      }
    }
    if (!response.ok) return { ok: false as const, error: xolaError(body, response.status) };
    return { ok: true as const, body };
  } catch {
    return { ok: false as const, error: "Xola could not be reached." };
  }
}

function readSchedules(body: unknown): RemoteSchedule[] {
  if (!body || typeof body !== "object") return [];
  const schedules = (body as { schedules?: unknown }).schedules;
  if (!Array.isArray(schedules)) return [];
  return schedules.flatMap((item) => {
    if (!item || typeof item !== "object") return [];
    const schedule = item as { id?: unknown; name?: unknown; type?: unknown; repeat?: unknown; departure?: unknown; dates?: unknown; times?: unknown; priceDelta?: unknown };
    if (typeof schedule.id !== "string" || !schedule.id) return [];
    const dates = Array.isArray(schedule.dates) ? schedule.dates.filter((date): date is string => typeof date === "string") : [];
    const times = Array.isArray(schedule.times) ? schedule.times.filter((time): time is number => typeof time === "number") : undefined;
    return [{
      id: schedule.id,
      name: typeof schedule.name === "string" ? schedule.name : undefined,
      type: typeof schedule.type === "string" ? schedule.type : undefined,
      repeat: typeof schedule.repeat === "string" ? schedule.repeat : undefined,
      departure: typeof schedule.departure === "string" ? schedule.departure : undefined,
      dates,
      times,
      priceDelta: typeof schedule.priceDelta === "number" ? schedule.priceDelta : undefined,
    }];
  });
}

function readId(body: unknown) {
  if (!body || typeof body !== "object") return null;
  const record = body as { id?: unknown; data?: { id?: unknown } };
  if (typeof record.id === "string" && record.id.trim()) return record.id.trim();
  if (typeof record.data?.id === "string" && record.data.id.trim()) return record.data.id.trim();
  return null;
}

function xolaError(body: unknown, status: number) {
  if (body && typeof body === "object") {
    const record = body as { message?: unknown; error?: { message?: unknown } };
    if (typeof record.message === "string" && record.message.trim()) return clip(record.message);
    if (typeof record.error?.message === "string" && record.error.message.trim()) return clip(record.error.message);
  }
  return `Xola returned ${status}.`;
}

function experienceIdSafe(id: string) {
  return /^[a-zA-Z0-9]{8,40}$/.test(id);
}

function unique(values: string[]) {
  return [...new Set(values)];
}

function same(left: string[], right: string[]) {
  return left.length === right.length && left.every((value, index) => value === right[index]);
}

function clip(value: string) {
  return value.trim().replace(/\s+/g, " ").slice(0, 180);
}
