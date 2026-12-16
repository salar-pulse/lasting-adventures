import { JsonLd } from "@/components/json-ld";
import { PageReviewStrip } from "@/components/page-review-strip";
import { PageAlerts } from "@/components/page-alerts";
import { TripFinder } from "@/components/trip-finder";
import { getOrg, getTrips } from "@/lib/cms";
import { itemListJsonLd, pageMetadata } from "@/lib/seo";
import { isOrgSite } from "@/lib/site-mode";
import type { Audience, DestinationId, Difficulty, Filters, TripType } from "@/lib/types";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

export function generateMetadata(): Metadata {
  if (isOrgSite()) notFound();
  return pageMetadata({
    title: "Find a Trip",
    description:
      "Search every Lasting Adventures backpacking trip, day hike, youth camp, and winter tour by park, length, difficulty, and who is going.",
    path: "/trip-finder",
  });
}

const destinations = new Set<DestinationId>(["yosemite", "olympic", "joshua-tree", "sequoia", "lassen"]);
const types = new Set<TripType>(["backpacking", "day-hike", "youth-camp", "camping", "lodging", "winter"]);
const levels = new Set<Difficulty>(["easy", "easy-moderate", "moderate", "moderate-strenuous", "strenuous"]);
const audiences = new Set<Audience>(["adults", "youth", "teens", "families", "women", "groups"]);
const lengths = new Set(["1", "2-4", "5-7", "8+", "6", "8", "13", "20"]);

function one(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export default async function TripFinderPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  if (isOrgSite()) notFound();
  const params = await searchParams;
  const destination = one(params.destination);
  const type = one(params.type);
  const difficulty = one(params.difficulty);
  const length = one(params.length);
  const audience = one(params.audience);
  const initial: Filters = {
    q: one(params.q) ?? "",
    destination: destination && destinations.has(destination as DestinationId) ? (destination as DestinationId) : "",
    type: type && types.has(type as TripType) ? (type as TripType) : "",
    difficulty: difficulty && levels.has(difficulty as Difficulty) ? (difficulty as Difficulty) : "",
    length: length && lengths.has(length) ? (length as Filters["length"]) : "",
    audience: audience && audiences.has(audience as Audience) ? (audience as Audience) : "",
    halfDome: one(params.halfDome) === "1",
    sort: "recommended",
  };
  const trips = getTrips();
  const browse = one(params.view) === "advanced" || Boolean(initial.q || initial.destination || initial.type || initial.difficulty || initial.length || initial.audience || initial.halfDome);

  return (
    <>
    <div className="mx-auto max-w-6xl px-4 py-8 lg:px-6">
      <JsonLd data={itemListJsonLd(trips.map((trip) => ({ name: trip.name, path: trip.path })))} />
      <p className="text-xs uppercase tracking-[0.16em] text-moss">Trip finder</p>
      <h1 className="mt-2 max-w-3xl font-serif text-4xl tracking-tight text-forest sm:text-5xl">Help me find my next adventure.</h1>
      <p className="mt-3 max-w-2xl text-lg leading-relaxed text-muted">
        Where you want to go, what you want to do, how long you have, and who’s coming.
      </p>
      <PageAlerts path="/trip-finder" />
      <div className="mt-8">
        <TripFinder trips={trips} initial={initial} heading="Matching trips" experience={browse ? "filters" : "guide"} seller={getOrg().xolaSeller} />
      </div>
    </div>
    <PageReviewStrip path="/trip-finder" />
    </>
  );
}
