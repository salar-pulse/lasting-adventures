import { collections } from "@/content/site";
import { destinationName, formatGrades, typeLabel } from "@/lib/format";
import type { Filters, Trip } from "@/lib/types";

const womensAdventures = collections.find((collection) => collection.path === "/womens-adventures");

function isFemaleOnlyTrip(trip: Trip) {
  return trip.audience.includes("women") || Boolean(womensAdventures?.match(trip));
}

function haystack(trip: Trip) {
  return [
    trip.name,
    trip.summary,
    trip.seoTitle,
    trip.seoDescription,
    trip.fit ?? "",
    destinationName[trip.destination],
    typeLabel[trip.type],
    trip.halfDome ? "half dome" : "",
    formatGrades(trip) ?? "",
    trip.gradeMin && trip.gradeMax
      ? Array.from({ length: trip.gradeMax - trip.gradeMin + 1 }, (_, index) => `entering ${trip.gradeMin! + index} grade ${trip.gradeMin! + index}`).join(" ")
      : "",
    ...(trip.audience ?? []),
  ]
    .join(" ")
    .toLowerCase();
}

function lengthMatches(trip: Trip, length: Filters["length"]) {
  if (!length) return true;
  const days = trip.durationDays;
  const max = trip.durationMax ?? days;
  if (length === "6" || length === "8" || length === "13" || length === "20") {
    const exact = Number(length);
    return days === exact || max === exact;
  }
  if (length === "1") return days === 1;
  if (length === "2-4") return days >= 2 && days <= 4;
  if (length === "5-7") return days >= 5 && days <= 7;
  if (length === "8+") return days >= 8;
  return true;
}

function gradeMatches(trip: Trip, grade: Filters["grade"]) {
  if (!grade) return true;
  const wanted = Number(grade);
  if (!Number.isInteger(wanted)) return true;
  const low = trip.gradeMin ?? trip.gradeMax;
  const high = trip.gradeMax ?? trip.gradeMin;
  if (low == null || high == null) return false;
  return wanted >= low && wanted <= high;
}

function experienceMatches(trip: Trip, experience: Filters["experience"]) {
  if (!experience) return true;
  if (experience === "first") return trip.difficulty !== "strenuous" && trip.difficulty !== "moderate-strenuous";
  if (experience === "prior") return trip.difficulty === "moderate" || trip.difficulty === "moderate-strenuous" || trip.difficulty === "strenuous";
  return true;
}

function queryTokens(query: string) {
  return [...new Set(query.toLowerCase().split(/[^a-z0-9]+/).filter((token) => token.length > 1))];
}

/** Prefer trips that contain every word. When none do, keep the trips that share the most words. */
function matchQuery(trips: Trip[], query: string) {
  const tokens = queryTokens(query);
  if (!tokens.length) return trips;
  const scored = trips.map((trip) => {
    const text = haystack(trip);
    const score = tokens.reduce((count, token) => count + (text.includes(token) ? 1 : 0), 0);
    return { trip, score };
  });
  const full = scored.filter((item) => item.score === tokens.length);
  const pool = full.length > 0 ? full : scored.filter((item) => item.score > 0);
  if (!pool.length) return [];
  const best = Math.max(...pool.map((item) => item.score));
  return pool.filter((item) => item.score === best).map((item) => item.trip);
}

export function filterTrips(trips: Trip[], filters: Filters = {}) {
  const published = trips.filter((trip) => trip.status === "published");
  const matched = matchQuery(published, filters.q ?? "");
  const list = matched.filter((trip) => {
    if (filters.destination && trip.destination !== filters.destination) return false;
    if (filters.type && trip.type !== filters.type) return false;
    if (filters.difficulty && trip.difficulty !== filters.difficulty) return false;
    if (filters.audience === "women") {
      if (!isFemaleOnlyTrip(trip)) return false;
    } else if (filters.audience && !trip.audience.includes(filters.audience)) return false;
    if (filters.halfDome && !trip.halfDome) return false;
    if (!lengthMatches(trip, filters.length)) return false;
    if (!gradeMatches(trip, filters.grade)) return false;
    if (!experienceMatches(trip, filters.experience)) return false;
    return true;
  });

  const sort = filters.sort ?? "recommended";
  return list.sort((a, b) => {
    if (sort === "price-asc" || sort === "price-desc") {
      const ap = a.priceFrom ?? Number.POSITIVE_INFINITY;
      const bp = b.priceFrom ?? Number.POSITIVE_INFINITY;
      if (ap !== bp) return sort === "price-asc" ? ap - bp : bp - ap;
    }
    if (sort === "days-asc" && a.durationDays !== b.durationDays) {
      return a.durationDays - b.durationDays;
    }
    if (sort === "recommended" && a.featured !== b.featured) {
      return a.featured ? -1 : 1;
    }
    return a.name.localeCompare(b.name);
  });
}

export function collectionScope(matched: Trip[], catalog: Trip[]): Filters {
  if (matched.length === 0) return {};
  const filters: Filters = {};
  const destination = matched[0].destination;
  if (matched.every((trip) => trip.destination === destination)) filters.destination = destination;
  const type = matched[0].type;
  if (matched.every((trip) => trip.type === type)) filters.type = type;
  if (matched.every((trip) => trip.halfDome)) filters.halfDome = true;
  const audience = matched[0].audience.length === 1 ? matched[0].audience[0] : undefined;
  if (audience && matched.every((trip) => trip.audience.length === 1 && trip.audience[0] === audience)) {
    filters.audience = audience;
  }
  const found = filterTrips(catalog, filters);
  const ids = new Set(matched.map((trip) => trip.id));
  if (found.length === matched.length && found.every((trip) => ids.has(trip.id))) return filters;
  return {};
}

export function searchTrips(trips: Trip[], query: string, limit = 6) {
  const q = query.trim();
  if (q.length < 2) return [];
  return filterTrips(trips, { q }).slice(0, limit);
}
