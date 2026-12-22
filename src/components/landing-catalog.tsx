"use client";

import { Icon } from "@/components/icon";
import { TripFinder } from "@/components/trip-finder";
import { destinations } from "@/content/site";
import { audienceLabel, difficultyLabel, ENTERING_GRADES, enteringGradeLabel } from "@/lib/format";
import { filterTrips } from "@/lib/query";
import type { Audience, Difficulty, Filters, Trip } from "@/lib/types";
import { createContext, useContext, useMemo, useState, type FormEvent, type ReactNode } from "react";

const levels: Difficulty[] = ["easy", "easy-moderate", "moderate", "moderate-strenuous", "strenuous"];
const audiences: Audience[] = ["youth", "teens", "families", "women"];
const lengths: { id: NonNullable<Filters["length"]>; label: string }[] = [
  { id: "2-4", label: "2–4 days" },
  { id: "5-7", label: "5–7 days" },
  { id: "8+", label: "8+ days" },
];
const grades: { id: NonNullable<Filters["grade"]>; label: string }[] = ENTERING_GRADES.map((grade) => ({
  id: grade,
  label: enteringGradeLabel(grade),
}));

type Catalog = {
  trips: Trip[];
  scope: Filters;
  heading: string;
  seller?: string;
  filters: Filters;
  results: Trip[];
  update: (patch: Partial<Filters>) => void;
  clear: () => void;
};

const CatalogContext = createContext<Catalog | null>(null);
const NounContext = createContext<"camp" | "trip" | "hike">("trip");
const HintContext = createContext("Try Yosemite, Half Dome, 4 days…");

function useCatalog() {
  const catalog = useContext(CatalogContext);
  if (!catalog) throw new Error("Landing catalog is missing.");
  return catalog;
}

function lockFrom(scope: Filters): Filters {
  const lock: Filters = {};
  if (scope.destination) lock.destination = scope.destination;
  if (scope.type) lock.type = scope.type;
  if (scope.halfDome) lock.halfDome = scope.halfDome;
  return lock;
}

export function LandingCatalog({
  trips,
  scope,
  heading,
  seller,
  noun = "trip",
  searchHint,
  children,
}: {
  trips: Trip[];
  scope: Filters;
  heading: string;
  seller?: string;
  noun?: "camp" | "trip" | "hike";
  searchHint?: string;
  children: ReactNode;
}) {
  const lock = lockFrom(scope);
  const [filters, setFilters] = useState<Filters>({ sort: "recommended", ...lock });
  const results = useMemo(() => filterTrips(trips, filters), [trips, filters]);

  function update(patch: Partial<Filters>) {
    setFilters((current) => ({ ...current, ...patch, ...lock }));
  }

  function clear() {
    setFilters({ sort: "recommended", ...lock });
  }

  return (
    <CatalogContext.Provider value={{ trips, scope, heading, seller, filters, results, update, clear }}>
      <NounContext.Provider value={noun}>
        <HintContext.Provider value={searchHint ?? (noun === "camp" ? "Try Yosemite, 6 days, teens…" : "Try Yosemite, Half Dome, 4 days…")}>{children}</HintContext.Provider>
      </NounContext.Provider>
    </CatalogContext.Provider>
  );
}

export function LandingCatalogSearch() {
  const { trips, filters, results, update, clear } = useCatalog();
  const parks = destinations.filter((park) => trips.some((trip) => trip.destination === park.id));
  const lengthChoices = lengths.filter((length) => trips.some((trip) => filterTrips([trip], { length: length.id }).length > 0));
  const levelChoices = levels.filter((level) => trips.some((trip) => trip.difficulty === level));
  const gradeChoices = grades.filter((grade) => trips.some((trip) => filterTrips([trip], { grade: grade.id }).length > 0));
  const audienceChoices = audiences.filter((audience) => trips.some((trip) => trip.audience.includes(audience)));
  const refining = Boolean(filters.q || filters.destination || filters.length || filters.difficulty || filters.grade || filters.audience);

  function showCamps() {
    document.getElementById("camps")?.scrollIntoView({ block: "start" });
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    showCamps();
  }

  return (
    <form onSubmit={submit} className="rounded-3xl border border-line bg-card p-4 shadow-xl sm:p-5">
      <label className="block">
        <span className="sr-only">{useNoun() === "camp" ? "Search camps" : useNoun() === "hike" ? "Search hikes" : "Search trips"}</span>
        <span className="search-field flex items-center gap-3 rounded-2xl bg-paper py-1.5 pl-4 pr-1.5">
          <input
            value={filters.q ?? ""}
            onChange={(event) => update({ q: event.target.value })}
            placeholder={useHint()}
            className="min-w-0 flex-1 bg-transparent py-2 text-base"
            autoComplete="off"
          />
          <span className="flex shrink-0 items-center gap-3">
            <MatchCount count={results.length} />
            <button type="submit" className="rounded-xl bg-forest px-4 py-2.5 text-sm font-semibold text-paper hover:bg-pine">
              Search
            </button>
          </span>
        </span>
      </label>
      <div className="mt-4">
        <p className="text-xs uppercase tracking-[0.16em] text-moss">Quick Search</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {parks.map((park) => {
            const count = filterTrips(trips, { ...filters, destination: park.id }).length;
            const selected = filters.destination === park.id;
            return (
              <button
                key={park.id}
                type="button"
                onClick={() => {
                  update({ destination: selected ? "" : park.id });
                  showCamps();
                }}
                className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-sm ${selected ? "border-forest bg-forest text-paper" : "border-line bg-white hover:border-moss"}`}
              >
                {park.short}
                <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${selected ? "bg-paper/15 text-paper" : "bg-sage text-forest"}`}>{count}</span>
              </button>
            );
          })}
        </div>
        <input id="landing-advanced-search" type="checkbox" className="peer sr-only" />
        <div className="advanced-search-row mt-4 flex flex-wrap items-center gap-3">
          <label htmlFor="landing-advanced-search" className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-line bg-white px-4 py-2 text-sm font-semibold text-forest hover:border-moss">
            Advanced search
            <Icon name="chevron" className="chevron h-4 w-4 transition-transform" />
          </label>
          {refining ? (
            <button type="button" onClick={clear} className="text-sm font-semibold text-forest underline">
              Clear
            </button>
          ) : null}
        </div>
        <div className="mt-3 hidden rounded-2xl border border-line bg-paper p-4 peer-checked:block">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {lengthChoices.length > 1 ? (
              <Field label="Length" value={filters.length ?? ""} onChange={(length) => update({ length: length as Filters["length"] })}>
                <option value="">Any length</option>
                {lengthChoices.map((length) => (
                  <option key={length.id} value={length.id}>
                    {length.label}
                  </option>
                ))}
              </Field>
            ) : null}
            {levelChoices.length > 1 ? (
              <Field label="Difficulty" value={filters.difficulty ?? ""} onChange={(difficulty) => update({ difficulty: difficulty as Difficulty | "" })}>
                <option value="">Any level</option>
                {levelChoices.map((level) => (
                  <option key={level} value={level}>
                    {difficultyLabel[level]}
                  </option>
                ))}
              </Field>
            ) : null}
            {gradeChoices.length > 1 ? (
              <Field label="Entering grade" value={filters.grade ?? ""} onChange={(grade) => update({ grade: grade as Filters["grade"] })}>
                <option value="">Any grade</option>
                {gradeChoices.map((grade) => (
                  <option key={grade.id} value={grade.id}>
                    {grade.label}
                  </option>
                ))}
              </Field>
            ) : null}
            {audienceChoices.length > 1 ? (
              <Field label="Who it’s for" value={filters.audience ?? ""} onChange={(audience) => update({ audience: audience as Audience | "" })}>
                <option value="">Anyone</option>
                {audienceChoices.map((audience) => (
                  <option key={audience} value={audience}>
                    {audienceLabel[audience]}
                  </option>
                ))}
              </Field>
            ) : null}
          </div>
        </div>
      </div>
    </form>
  );
}

export function LandingCatalogResults({ listTitle }: { listTitle: string }) {
  const { trips, scope, heading, seller, filters, update } = useCatalog();
  return (
    <TripFinder
      trips={trips}
      pinned={trips}
      scope={scope}
      heading={heading}
      listTitle={listTitle}
      experience="filters"
      showResults
      landing
      bar={false}
      filters={filters}
      onFiltersChange={(next) => update(next)}
      seller={seller}
      noun={useNoun()}
    />
  );
}

function useNoun() {
  return useContext(NounContext);
}

function useHint() {
  return useContext(HintContext);
}

function MatchCount({ count }: { count: number }) {
  const noun = useNoun();
  const label = count === 1 ? noun : `${noun}s`;
  return (
    <span className="flex shrink-0 flex-col items-center leading-none" aria-live="polite">
      <span className="font-serif text-3xl tracking-tight text-forest">{count}</span>
      <span className="mt-0.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-moss">{label}</span>
    </span>
  );
}

function Field({ label, value, onChange, children }: { label: string; value: string; onChange: (value: string) => void; children: ReactNode }) {
  return (
    <label className="block text-sm">
      <span className="text-xs uppercase tracking-[0.14em] text-muted">{label}</span>
      <select value={value} onChange={(event) => onChange(event.target.value)} className="mt-1 w-full rounded-xl border border-line bg-card px-3 py-2">
        {children}
      </select>
    </label>
  );
}
