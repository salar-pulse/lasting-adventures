import type { DestinationId, Difficulty, Trip, TripType } from "@/lib/types";

export const destinationName: Record<DestinationId, string> = {
  yosemite: "Yosemite National Park",
  olympic: "Olympic National Park",
  "joshua-tree": "Joshua Tree National Park",
  sequoia: "Sequoia & Kings Canyon",
  lassen: "Lassen Volcanic National Park",
};

export const destinationShort: Record<DestinationId, string> = {
  yosemite: "Yosemite",
  olympic: "Olympic",
  "joshua-tree": "Joshua Tree",
  sequoia: "Sequoia",
  lassen: "Lassen",
};

export const typeLabel: Record<TripType, string> = {
  backpacking: "Backpacking",
  "day-hike": "Day hike",
  "youth-camp": "Youth camp",
  camping: "Camping & hiking",
  lodging: "Lodging & hiking",
  winter: "Winter",
};

export const difficultyLabel: Record<Difficulty, string> = {
  easy: "Easy",
  "easy-moderate": "Easy to moderate",
  moderate: "Moderate",
  "moderate-strenuous": "Moderate to strenuous",
  strenuous: "Strenuous",
};

export const difficultyRank: Record<Difficulty, number> = {
  easy: 1,
  "easy-moderate": 2,
  moderate: 3,
  "moderate-strenuous": 4,
  strenuous: 5,
};

export const audienceLabel: Record<string, string> = {
  adults: "Adults",
  youth: "Youth",
  teens: "Teens",
  families: "Families",
  women: "All-female",
  groups: "Groups",
};

export function formatPrice(amount: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatDuration(trip: Pick<Trip, "durationDays" | "durationMax">) {
  if (trip.durationMax && trip.durationMax !== trip.durationDays) {
    return `${trip.durationDays} or ${trip.durationMax} days`;
  }
  return trip.durationDays === 1 ? "1 day" : `${trip.durationDays} days`;
}

export function formatMiles(miles: number | null) {
  if (miles == null) return "Varies";
  const value = Number.isInteger(miles) ? String(miles) : String(miles);
  return `${value} mi`;
}

export function ageRange(trip: Pick<Trip, "ageMin" | "ageMax" | "ageGroups">) {
  if (trip.ageGroups?.length) return trip.ageGroups.map((group) => `${group.min}–${group.max}`).join(" and ");
  if (trip.ageMin && trip.ageMax) return `${trip.ageMin}–${trip.ageMax}`;
  return null;
}

export function formatAges(trip: Pick<Trip, "ageMin" | "ageMax" | "ageGroups">) {
  const range = ageRange(trip);
  return range ? `Ages ${range}` : null;
}

export function priceLabel(trip: Trip) {
  if (trip.priceFrom != null) return formatPrice(trip.priceFrom);
  if (trip.booking === "private") return "Private";
  return "Ask";
}

export function priceNote(trip: Trip) {
  if (trip.priceFrom != null) return "per person";
  if (trip.booking === "private") return "for your group";
  return "office confirms the rate";
}

/** Scheduled departures open the calendar. Custom and day trips go to the office. */
export function bookLabel(trip: Pick<Trip, "booking" | "durationDays" | "type" | "xolaId">, place: "card" | "page") {
  const custom = trip.booking !== "scheduled" || !trip.xolaId;
  if (custom) return trip.booking === "private" ? "Request a private trip" : "Request a trip";
  if (place === "page" && trip.durationDays > 1 && trip.type !== "day-hike") return "Check availability";
  return "See dates & book";
}

export function cardSubtitle(trip: Trip) {
  if (trip.fit) return trip.fit;
  return `${destinationShort[trip.destination]} ${typeLabel[trip.type].toLowerCase()}`;
}

export function formatJournalDate(iso: string) {
  const [year, month, day] = iso.split("-").map(Number);
  if (!year || !month || !day) return iso;
  return new Date(Date.UTC(year, month - 1, day)).toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}

export function tripHref(path: string) {
  return path.endsWith("/") ? path : `${path}/`;
}

export function requestHref(tripId?: string) {
  return tripId ? `/trip-request-form/?trip=${encodeURIComponent(tripId)}` : "/trip-request-form/";
}
