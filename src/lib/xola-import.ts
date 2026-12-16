import "server-only";

import { getAllTrips, getCollection, getOrg, getPage, normalizePath } from "@/lib/cms";
import { readStore, saveXolaImport } from "@/lib/content-store";
import { emptyTripLayout } from "@/lib/trip-layout";
import type { Trip } from "@/lib/types";
import { draftFromListing, listingsToImport } from "@/lib/xola-catalog";
import { listSellerExperiences, xolaKey } from "@/lib/xola";

const RECENT = 60_000;

export async function bringNewXolaTrips() {
  const catalog = readStore().xolaCatalog;
  if (catalog && Date.now() - catalog.checkedAt < RECENT) return [] as { id: string; name: string }[];
  if (!xolaKey()) return [];
  const sellerId = getOrg().xolaSeller;
  if (!sellerId) return [];
  const listed = await listSellerExperiences(sellerId);
  if (!listed.ok) return [];

  const trips = getAllTrips();
  const linked = new Set<string>();
  for (const trip of trips) {
    if (trip.xolaId) linked.add(trip.xolaId);
    for (const option of trip.xolaOptions ?? []) linked.add(option.id);
  }
  const plan = listingsToImport({
    listings: listed.listings,
    linkedIds: linked,
    seenIds: catalog ? new Set(catalog.seen) : null,
  });
  const takenIds = new Set(trips.map((trip) => trip.id));
  const takenPaths = new Set(trips.map((trip) => normalizePath(trip.path)));
  const seen = new Set(plan.seen);
  const created: { id: string; name: string }[] = [];
  const imported: { trip: Trip; layout: ReturnType<typeof emptyTripLayout> }[] = [];
  for (const listing of plan.create) {
    const trip = draftFromListing(listing, takenIds, (path) => pathTaken(path, takenPaths));
    if (!trip) continue;
    imported.push({ trip, layout: emptyTripLayout() });
    takenIds.add(trip.id);
    takenPaths.add(normalizePath(trip.path));
    seen.add(listing.id);
    created.push({ id: trip.id, name: trip.name });
  }
  saveXolaImport({ seen: [...seen], checkedAt: Date.now() }, imported);
  return created;
}

function pathTaken(path: string, takenPaths: Set<string>) {
  const key = normalizePath(path);
  return takenPaths.has(key) || Boolean(getCollection(key)) || Boolean(getPage(key));
}
