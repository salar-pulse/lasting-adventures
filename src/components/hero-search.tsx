"use client";

import { Icon } from "@/components/icon";
import { destinations } from "@/content/site";
import { audienceLabel, difficultyLabel, typeLabel } from "@/lib/format";
import { filterTrips } from "@/lib/query";
import type { Audience, Difficulty, Filters, Trip, TripType } from "@/lib/types";
import Link from "next/link";
import { useMemo, useState, type ReactNode } from "react";

const shortcuts: { href: string; label: string; match: (trip: Trip) => boolean }[] = [
  { href: "/yosemite-national-park-guide-service/", label: "Yosemite", match: (trip) => trip.destination === "yosemite" },
  { href: "/olympic-national-park-guide-service/", label: "Olympic", match: (trip) => trip.destination === "olympic" },
  { href: "/outdoor-summer-camps/", label: "Youth camps", match: (trip) => trip.type === "youth-camp" },
  { href: "/guided-day-hikes/", label: "Day hikes", match: (trip) => trip.type === "day-hike" },
  { href: "/half-dome/", label: "Half Dome", match: (trip) => trip.halfDome },
  { href: "/family-adventures/", label: "Families", match: (trip) => trip.audience.includes("families") },
];

const types: TripType[] = ["backpacking", "day-hike", "youth-camp", "camping", "lodging", "winter"];
const levels: Difficulty[] = ["easy", "easy-moderate", "moderate", "moderate-strenuous", "strenuous"];
const audiences: Audience[] = ["adults", "families", "youth", "teens", "women"];
const lengths: { id: NonNullable<Filters["length"]>; label: string }[] = [
  { id: "1", label: "1 day" },
  { id: "2-4", label: "2–4 days" },
  { id: "5-7", label: "5–7 days" },
  { id: "8+", label: "8+ days" },
];

export function HeroSearch({ trips }: { trips: Trip[] }) {
  const [filters, setFilters] = useState<Filters>({});
  const count = useMemo(() => filterTrips(trips, filters).length, [trips, filters]);
  const parkCount = (destination: Filters["destination"]) => filterTrips(trips, { ...filters, destination }).length;
  const typeCount = (type: Filters["type"]) => filterTrips(trips, { ...filters, type }).length;

  return (
    <div className="grid items-stretch gap-3 has-[#advanced-search:checked]:items-start lg:grid-cols-[minmax(0,4fr)_minmax(0,1fr)]">
    <form action="/trip-finder/" className="rounded-3xl border border-line bg-card p-4 shadow-xl sm:p-5">
      <label className="block">
        <span className="sr-only">Search trips</span>
        <span className="search-field flex items-center gap-3 rounded-2xl bg-paper py-1.5 pl-4 pr-1.5">
          <input
            name="q"
            placeholder="Try Half Dome, teens, Ozette, easy…"
            className="min-w-0 flex-1 bg-transparent py-2 text-base"
            autoComplete="off"
            onChange={(event) => setFilters((current) => ({ ...current, q: event.target.value }))}
          />
          <span className="flex shrink-0 items-center gap-3">
            <MatchCount count={count} />
            <button type="submit" className="rounded-xl bg-forest px-4 py-2.5 text-sm font-semibold text-paper hover:bg-pine">
              Search
            </button>
          </span>
        </span>
      </label>
      <div className="mt-4">
        <p className="text-xs uppercase tracking-[0.16em] text-moss">Quick Search</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {shortcuts.map((shortcut) => {
            const shortcutCount = filterTrips(trips, filters).filter(shortcut.match).length;
            return (
              <Link key={shortcut.href} href={shortcut.href} className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-3 py-1.5 text-sm hover:border-moss">
                {shortcut.label}
                <span className="rounded-full bg-sage px-2 py-0.5 text-xs font-semibold text-forest">{shortcutCount}</span>
              </Link>
            );
          })}
        </div>
        <input id="advanced-search" type="checkbox" className="peer sr-only" />
        <div className="advanced-search-row mt-4">
          <label htmlFor="advanced-search" className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-line bg-white px-4 py-2 text-sm font-semibold text-forest hover:border-moss">
            Advanced search
            <Icon name="chevron" className="chevron h-4 w-4 transition-transform" />
          </label>
        </div>
        <div className="mt-3 hidden rounded-2xl border border-line bg-paper p-4 peer-checked:block">
          <fieldset>
            <legend className="text-xs uppercase tracking-[0.14em] text-muted">Park</legend>
            <div className="mt-2 flex flex-wrap gap-2">
              <Choice name="destination" value="" label="All parks" count={parkCount("")} defaultChecked onPick={() => setFilters((current) => ({ ...current, destination: "" }))} />
              {destinations.map((park) => (
                <Choice
                  key={park.id}
                  name="destination"
                  value={park.id}
                  label={park.short}
                  count={parkCount(park.id)}
                  onPick={() => setFilters((current) => ({ ...current, destination: park.id }))}
                />
              ))}
            </div>
          </fieldset>
          <fieldset className="mt-4">
            <legend className="text-xs uppercase tracking-[0.14em] text-muted">Type</legend>
            <div className="mt-2 flex flex-wrap gap-2">
              <Choice name="type" value="" label="All types" count={typeCount("")} defaultChecked onPick={() => setFilters((current) => ({ ...current, type: "" }))} />
              {types.map((id) => (
                <Choice
                  key={id}
                  name="type"
                  value={id}
                  label={typeLabel[id]}
                  count={typeCount(id)}
                  onPick={() => setFilters((current) => ({ ...current, type: id }))}
                />
              ))}
            </div>
          </fieldset>
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            <Field label="Length" name="length" onChange={(length) => setFilters((current) => ({ ...current, length: length as Filters["length"] }))}>
              <option value="">Any length</option>
              {lengths.map((length) => (
                <option key={length.id} value={length.id}>
                  {length.label}
                </option>
              ))}
            </Field>
            <Field label="Difficulty" name="difficulty" onChange={(difficulty) => setFilters((current) => ({ ...current, difficulty: difficulty as Difficulty | "" }))}>
              <option value="">Any level</option>
              {levels.map((level) => (
                <option key={level} value={level}>
                  {difficultyLabel[level]}
                </option>
              ))}
            </Field>
            <Field label="Who it’s for" name="audience" onChange={(audience) => setFilters((current) => ({ ...current, audience: audience as Audience | "" }))}>
              <option value="">Anyone</option>
              {audiences.map((audience) => (
                <option key={audience} value={audience}>
                  {audienceLabel[audience]}
                </option>
              ))}
            </Field>
          </div>
          <div>
            <button type="submit" className="mt-4 inline-flex items-center gap-3 rounded-full bg-forest px-5 py-2.5 text-paper hover:bg-pine">
              <span className="font-serif text-2xl leading-none">{count}</span>
              <span className="text-sm font-semibold">{count === 1 ? "matching trip" : "matching trips"}</span>
            </button>
          </div>
        </div>
      </div>
    </form>
    <Link
      href="/trip-finder/"
      className="flex flex-col rounded-3xl bg-gold p-4 text-ink shadow-xl hover:bg-[#efb43a] sm:p-5"
    >
      <span className="text-xs font-semibold uppercase tracking-[0.16em]">Walk-through</span>
      <span className="mt-3 font-serif text-xl font-bold leading-tight tracking-tight">Help me find my next adventure</span>
      <span className="mt-2 text-sm leading-snug">Four questions: where you want to go, the kind of trip, how long you have, and who’s coming.</span>
      <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold">
        Start the guide
        <Icon name="chevron-right" className="h-4 w-4" />
      </span>
    </Link>
    </div>
  );
}

function MatchCount({ count }: { count: number }) {
  return (
    <span className="flex shrink-0 flex-col items-center leading-none" aria-live="polite">
      <span className="font-serif text-3xl tracking-tight text-forest">{count}</span>
      <span className="mt-0.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-moss">{count === 1 ? "trip" : "trips"}</span>
    </span>
  );
}

function Choice({
  name,
  value,
  label,
  count,
  defaultChecked,
  onPick,
}: {
  name: string;
  value: string;
  label: string;
  count?: number;
  defaultChecked?: boolean;
  onPick?: () => void;
}) {
  return (
    <label className="cursor-pointer">
      <input type="radio" name={name} value={value} defaultChecked={defaultChecked} onChange={onPick} className="peer sr-only" />
      <span className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-3 py-1.5 text-sm text-ink peer-checked:border-forest peer-checked:bg-forest peer-checked:text-paper">
        {label}
        {count === undefined ? null : <span className="rounded-full bg-sage px-2 py-0.5 text-xs font-semibold text-forest">{count}</span>}
      </span>
    </label>
  );
}

function Field({ label, name, onChange, children }: { label: string; name: string; onChange: (value: string) => void; children: ReactNode }) {
  return (
    <label className="block text-sm">
      <span className="text-xs uppercase tracking-[0.14em] text-muted">{label}</span>
      <select name={name} defaultValue="" onChange={(event) => onChange(event.target.value)} className="mt-1 w-full rounded-xl border border-line bg-card px-3 py-2">
        {children}
      </select>
    </label>
  );
}
