"use client";

import { Icon, type IconName } from "@/components/icon";
import { PackageCard } from "@/components/package-card";
import { CardLayoutToggle, tileGridClass, useTileColumns } from "@/components/trip-card-list";
import { destinations } from "@/content/site";
import { audienceLabel, destinationShort, difficultyLabel, ENTERING_GRADES, enteringGradeLabel, GRADE_LEVEL_NOTE, typeLabel } from "@/lib/format";
import { sentenceHeading } from "@/lib/heading";
import { filterTrips } from "@/lib/query";
import type { TripCardStyle } from "@/lib/home-sections";
import type { Audience, DestinationId, Difficulty, Filters, Trip, TripType } from "@/lib/types";
import Link from "next/link";
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";

const types: TripType[] = ["backpacking", "day-hike", "youth-camp", "camping", "lodging", "winter"];
const levels: Difficulty[] = ["easy", "easy-moderate", "moderate", "moderate-strenuous", "strenuous"];
const audiences: Audience[] = ["adults", "families", "youth", "teens", "women"];
const lengths: { id: NonNullable<Filters["length"]>; label: string; note: string }[] = [
  { id: "1", label: "1 day", note: "Out and back the same day" },
  { id: "2-4", label: "2–4 days", note: "A long weekend" },
  { id: "5-7", label: "5–7 days", note: "Most of a week" },
  { id: "8+", label: "8+ days", note: "A longer route or camp" },
];

const typeNote: Record<TripType, string> = {
  backpacking: "Overnight on the trail",
  "day-hike": "A guided day, then you are done",
  "youth-camp": "Summer camps for young travelers",
  camping: "Camp as a base, hike by day",
  lodging: "A room at night, trails by day",
  winter: "Snow-season days",
};

type StepKey = "where" | "type" | "length" | "grade" | "experience";

const steps: { key: StepKey; title: string; hint: string; icon: IconName }[] = [
  {
    key: "where",
    title: "Where do you want to go?",
    hint: "Pick a park. If you are still deciding, stay open and look across all of them.",
    icon: "compass",
  },
  {
    key: "type",
    title: "What kind of adventure?",
    hint: "Backpacking, a day hike, a youth camp, female-only adventures, or a trip with a camp or lodge as the base.",
    icon: "route",
  },
  {
    key: "length",
    title: "How many days do you have?",
    hint: "A single day, a long weekend, a week, or longer.",
    icon: "calendar",
  },
];

const youthLengths: { id: NonNullable<Filters["length"]>; label: string; note: string }[] = [
  { id: "6", label: "6 days", note: "A first week on the trail" },
  { id: "8", label: "8 days", note: "A longer camp" },
  { id: "13", label: "13 days", note: "Two weeks" },
  { id: "20", label: "20 days", note: "The leadership expedition" },
];

function wizardSteps(filters: Filters) {
  if (filters.type !== "youth-camp") return steps;
  return [
    steps[0],
    steps[1],
    {
      key: "length" as const,
      title: "How many days is the camp?",
      hint: "Camps run 6, 8, 13, or 20 days. A shorter camp is the usual first backpack.",
      icon: "calendar" as const,
    },
    {
      key: "grade" as const,
      title: "What grade will they be entering?",
      hint: GRADE_LEVEL_NOTE,
      icon: "people" as const,
    },
    {
      key: "experience" as const,
      title: "How much backpacking have they done?",
      hint: "A first camp stays off the strenuous routes. Prior experience opens those up.",
      icon: "mountain" as const,
    },
  ];
}

export function TripFinder({
  trips,
  initial,
  pinned,
  scope,
  heading = "Trips",
  listTitle,
  experience = "filters",
  showResults = false,
  landing = false,
  bar = true,
  filters: controlled,
  onFiltersChange,
  seller,
  noun = "trip",
}: {
  trips: Trip[];
  initial?: Filters;
  pinned?: Trip[];
  scope?: Filters;
  heading?: string;
  listTitle?: string;
  experience?: "guide" | "filters";
  showResults?: boolean;
  landing?: boolean;
  bar?: boolean;
  filters?: Filters;
  onFiltersChange?: (filters: Filters) => void;
  seller?: string;
  noun?: "camp" | "trip" | "hike";
}) {
  const seeded = hasSearch(initial);
  const scopeFilters = scope ?? {};
  const landingLock: Filters = {
    destination: scopeFilters.destination,
    type: scopeFilters.type,
    halfDome: scopeFilters.halfDome,
  };
  const opening = wizardSteps({ ...scopeFilters, ...initial });
  const preset = scopeSteps(scopeFilters);
  const firstOpen = opening.findIndex((item) => !preset.includes(item.key));
  const startStep = firstOpen === -1 ? opening.length - 1 : firstOpen;
  const [internal, setInternal] = useState<Filters>({ sort: "recommended", ...(landing ? landingLock : scopeFilters), ...initial });
  const filters = controlled ?? internal;
  function setFilters(next: Filters | ((current: Filters) => Filters)) {
    const value = typeof next === "function" ? next(filters) : next;
    if (onFiltersChange) onFiltersChange(value);
    else setInternal(value);
  }
  const flow = wizardSteps(filters);
  const [mode, setMode] = useState<"guide" | "filters">(experience === "guide" && !seeded ? "guide" : "filters");
  const [step, setStep] = useState(startStep);
  const [done, setDone] = useState(false);
  const [revealing, setRevealing] = useState(false);
  const [picked, setPicked] = useState<string[]>(preset);
  const [narrowed, setNarrowed] = useState(seeded);
  const filtered = useMemo(() => filterTrips(trips, filters), [trips, filters]);
  const results = landing || narrowed || !pinned || hasSearch(scopeFilters) ? filtered : filterTrips(pinned, { sort: filters.sort });

  function update(patch: Partial<Filters>) {
    if (Object.keys(patch).some((key) => key !== "sort")) setNarrowed(true);
    setFilters((current) => ({ ...current, ...patch }));
  }

  function choose(patch: Partial<Filters>) {
    update(patch);
    setPicked((current) => (current.includes(flow[step]?.key ?? "") ? current : [...current, flow[step]?.key ?? ""]));
    if (step < flow.length - 1) setStep((current) => current + 1);
  }

  function forgetAfter(target: number) {
    const next = Math.max(0, Math.min(target, flow.length - 1));
    const drop = flow.slice(next + 1).filter((item) => !preset.includes(item.key));
    if (drop.length > 0) {
      update(Object.assign({}, ...drop.map((item) => emptyAnswer(item.key))));
      const dropped = new Set<string>(drop.map((item) => item.key));
      setPicked((current) => current.filter((key) => !dropped.has(key)));
    }
    setStep(next);
  }

  function showTrips() {
    setRevealing(true);
  }

  useEffect(() => {
    if (!revealing) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timer = window.setTimeout(() => {
      setDone(true);
      setRevealing(false);
    }, reduce ? 200 : 1400);
    return () => window.clearTimeout(timer);
  }, [revealing]);

  useLayoutEffect(() => {
    if (!done) return;
    document.getElementById("finder-results")?.scrollIntoView({ block: "start" });
  }, [done]);

  function startOver() {
    setFilters({ sort: "recommended", ...scopeFilters });
    setPicked(preset);
    setStep(startStep);
    setDone(false);
    setRevealing(false);
    setNarrowed(false);
    setMode("guide");
  }

  if (landing) {
    return (
      <div>
        {bar ? (
          <LandingBar
            trips={trips}
            filters={filters}
            lock={landingLock}
            heading={heading}
            count={results.length}
            update={update}
            onClear={() => {
              setNarrowed(false);
              setFilters({ sort: "recommended", ...landingLock });
            }}
          />
        ) : null}
        <Results
          trips={results}
          heading={heading}
          listTitle={listTitle}
          filters={filters}
          summarized={false}
          answered={[]}
          quiet
          noun={noun}
          showGuideActions={false}
          onEdit={() => undefined}
          onStartOver={startOver}
          onClear={() => {
            setNarrowed(false);
            setFilters({ sort: "recommended", ...landingLock });
          }}
          seller={seller}
        />
      </div>
    );
  }

  return (
    <div>
      {mode === "filters" ? (
        <Advanced
          trips={trips}
          filters={filters}
          count={results.length}
          update={update}
          onClear={() => {
            setNarrowed(true);
            setFilters({ sort: "recommended" });
          }}
          onGuide={experience === "guide" ? startOver : undefined}
          titled={experience === "guide"}
        />
      ) : revealing ? (
        <TripTransition count={results.length} />
      ) : !done ? (
        <Guide
          trips={trips}
          filters={filters}
          flow={flow}
          step={Math.min(step, Math.max(flow.length - 1, 0))}
          count={results.length}
          answered={picked}
          onChoose={choose}
          onBack={() => forgetAfter(step - 1)}
          onJump={(index) => (index < step ? forgetAfter(index) : setStep(index))}
          picked={picked.includes(flow[Math.min(step, flow.length - 1)]?.key ?? "")}
          onSee={showTrips}
          onStartOver={startOver}
          onClearExtras={() => update(clearExtras())}
        />
      ) : null}

      {mode === "filters" || done || showResults ? (
        <Results
          trips={results}
          heading={done ? "Trips that fit" : heading}
          filters={filters}
          summarized={done}
          answered={picked}
          onEdit={(index) => {
            setStep(index);
            setDone(false);
            setRevealing(false);
            setMode("guide");
          }}
          onStartOver={startOver}
          onClear={() => {
            setNarrowed(true);
            setFilters({ sort: "recommended" });
          }}
          showGuideActions={done && mode === "guide"}
          seller={seller}
        />
      ) : null}
    </div>
  );
}

function Guide({
  trips,
  filters,
  flow,
  step,
  count,
  answered,
  onChoose,
  onBack,
  onJump,
  picked,
  onSee,
  onStartOver,
  onClearExtras,
}: {
  trips: Trip[];
  filters: Filters;
  flow: { key: StepKey; title: string; hint: string; icon: IconName }[];
  step: number;
  count: number;
  answered: string[];
  picked: boolean;
  onChoose: (patch: Partial<Filters>) => void;
  onBack: () => void;
  onJump: (step: number) => void;
  onSee: () => void;
  onStartOver: () => void;
  onClearExtras: () => void;
}) {
  const current = flow[step] ?? flow[0];
  const options = optionsFor(current.key, trips, filters, picked);
  const extras = extraFilters(filters);
  const ready = picked && step === flow.length - 1 && count > 0;
  const seeButton = useRef<HTMLButtonElement>(null);
  const startOverButton = (
    <button
      type="button"
      className="shrink-0 rounded-full border border-line bg-white px-4 py-2 text-sm font-semibold text-forest hover:border-moss"
      onClick={onStartOver}
    >
      Start over
    </button>
  );

  useLayoutEffect(() => {
    if (!ready) return;
    const button = seeButton.current;
    if (!button) return;
    button.focus({ preventScroll: true });
    button.scrollIntoView({ block: "nearest", behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }, [ready]);

  return (
    <section className="rounded-3xl border border-line bg-card p-4 sm:p-6" aria-labelledby="finder-step-title">
      <p className="text-sm font-semibold text-moss">
        Step {step + 1} of {flow.length}
      </p>
      <ol className="mt-3 flex gap-2" aria-label="Progress">
        {flow.map((item, index) => (
          <li key={item.key} className="flex-1">
            <button
              type="button"
              className={`h-1.5 w-full rounded-full ${ready && index === step ? "bg-gold" : index <= step ? "bg-forest" : "bg-line"}`}
              aria-label={`${item.title}${index === step ? ", current step" : ""}`}
              aria-current={index === step ? "step" : undefined}
              disabled={index > step}
              onClick={() => onJump(index)}
            />
          </li>
        ))}
      </ol>
      <div className="mt-6 flex min-w-0 items-center gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-sage text-forest">
          <Icon name={current.icon} />
        </span>
        <h2 id="finder-step-title" className="font-serif text-3xl tracking-tight text-forest sm:text-4xl">
          {current.title}
        </h2>
      </div>
      {current.hint ? <p className="mt-3 max-w-2xl text-muted">{current.hint}</p> : null}
      {answered.length > 0 ? (
        <div className="mt-3 flex flex-wrap gap-2">
          {flow.map((item, index) =>
            answered.includes(item.key) && index !== step ? (
              <button key={item.key} type="button" className="rounded-full bg-sage px-3 py-1 text-sm font-semibold text-forest" onClick={() => onJump(index)}>
                {choiceLabel(item.key, filters)}
              </button>
            ) : null,
          )}
        </div>
      ) : null}
      {extras.length > 0 ? (
        <p className="mt-3 text-sm text-muted">
          Also keeping {extras.join(", ")} from advanced search.{" "}
          <button type="button" className="font-semibold text-forest underline" onClick={onClearExtras}>
            Clear those
          </button>
        </p>
      ) : null}
      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        {options.map((option) => (
          <Choice
            key={option.label}
            label={option.label}
            note={option.note}
            detail={option.detail}
            count={option.count}
            selected={option.selected}
            disabled={option.disabled}
            href={option.href}
            onClick={() => onChoose(option.patch)}
          />
        ))}
      </div>
      <div className="mt-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              className="rounded-full border border-line px-4 py-2 text-sm font-semibold text-forest disabled:opacity-40"
              onClick={onBack}
              disabled={step === 0}
            >
              Back
            </button>
            {step > 0 ? startOverButton : null}
          </div>
          <button
            ref={seeButton}
            type="button"
            className={
              ready
                ? "finder-ready rounded-full bg-gold px-5 py-2.5 text-[17.5px] font-semibold text-ink hover:bg-[#efb43a] disabled:opacity-40"
                : "rounded-full bg-forest px-5 py-2.5 text-[17.5px] font-semibold text-paper disabled:opacity-40"
            }
            onClick={onSee}
            disabled={count === 0}
          >
            {count === 0 ? "No trips match yet" : `See ${count} ${count === 1 ? "trip" : "trips"}`}
          </button>
        </div>
      </div>
    </section>
  );
}

function Choice({
  label,
  note,
  detail,
  count,
  selected,
  disabled,
  href,
  onClick,
}: {
  label: string;
  note: string;
  detail?: string;
  count?: number;
  selected: boolean;
  disabled?: boolean;
  href?: string;
  onClick: () => void;
}) {
  const className = `flex min-h-20 items-center justify-between gap-4 rounded-2xl border px-4 py-3 text-left ${
    selected ? "border-forest bg-sage" : "border-line bg-paper hover:border-moss"
  } ${disabled ? "cursor-not-allowed opacity-50" : ""}`;
  const body = (
    <>
      <span className="min-w-0">
        <span className="block font-semibold text-forest">{label}</span>
        {note ? <span className="mt-1 block text-sm text-muted">{note}</span> : null}
        {detail && count !== undefined ? <span className="mt-1 block text-sm font-semibold text-moss">{detail}</span> : null}
      </span>
      {count !== undefined ? (
        <MatchCount count={count} live={false} />
      ) : detail ? (
        <span className="shrink-0 text-sm font-semibold text-moss">{detail}</span>
      ) : null}
    </>
  );
  if (href) {
    return (
      <Link href={href} className={className}>
        {body}
      </Link>
    );
  }
  return (
    <button type="button" className={className} aria-pressed={selected} disabled={disabled} onClick={onClick}>
      {body}
    </button>
  );
}

function TripTransition({ count }: { count: number }) {
  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-paper/85 px-4 backdrop-blur-sm" role="status" aria-live="polite" aria-busy="true">
      <section className="finder-rise w-full max-w-md rounded-3xl border border-line bg-card px-6 py-14 text-center shadow-xl">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-moss">Finding your trips</p>
        <span className="mt-6 flex flex-col items-center leading-none">
          <span className="font-serif text-6xl tracking-tight text-forest">{count}</span>
          <span className="mt-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-moss">{count === 1 ? "trip" : "trips"}</span>
        </span>
        <div className="mx-auto mt-8 h-1 w-48 overflow-hidden rounded-full bg-line" aria-hidden="true">
          <div className="finder-progress h-full w-full bg-pine" />
        </div>
      </section>
    </div>
  );
}

function LandingBar({
  trips,
  filters,
  lock,
  heading,
  count,
  update,
  onClear,
}: {
  trips: Trip[];
  filters: Filters;
  lock: Filters;
  heading: string;
  count: number;
  update: (patch: Partial<Filters>) => void;
  onClear: () => void;
}) {
  const parks = destinations.filter((park) => trips.some((trip) => trip.destination === park.id));
  const kinds = types.filter((id) => trips.some((trip) => trip.type === id));
  const youth = trips.length > 0 && trips.every((trip) => trip.type === "youth-camp");
  const lengthChoices = (youth ? youthLengths : lengths).filter((length) => trips.some((trip) => tripHasLength(trip, length.id)));
  const levelChoices = levels.filter((level) => trips.some((trip) => trip.difficulty === level));
  const gradeChoices = ENTERING_GRADES.filter((grade) => trips.some((trip) => filterTrips([trip], { grade }).length > 0));
  const halfDome = trips.some((trip) => trip.halfDome) && trips.some((trip) => !trip.halfDome);
  const refining = Boolean(filters.q || filters.length || filters.difficulty || filters.grade || (halfDome && filters.halfDome) || (!lock.destination && filters.destination) || (!lock.type && filters.type) || (filters.sort && filters.sort !== "recommended"));
  const [panel, setPanel] = useState<"browse" | "search">("browse");
  const catalog = heading === "Backpacking trips" ? "Backpacking Adventures" : heading;

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div role="tablist" aria-label="Find trips" className="inline-flex max-w-full flex-wrap rounded-full border border-line bg-paper p-1">
          <button
            type="button"
            role="tab"
            aria-selected={panel === "browse"}
            onClick={() => {
              setPanel("browse");
              onClear();
            }}
            className={`rounded-full px-4 py-1.5 text-sm ${panel === "browse" ? "bg-ink font-semibold text-paper" : "text-ink"}`}
          >
            Browse all {catalog}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={panel === "search"}
            onClick={() => setPanel("search")}
            className={`rounded-full px-4 py-1.5 text-sm ${panel === "search" ? "bg-ink font-semibold text-paper" : "text-ink"}`}
          >
            Search Catalog
          </button>
        </div>
        <p className="text-sm text-ink">
          <span className="font-semibold">{count}</span> {count === 1 ? "trip" : "trips"}
        </p>
      </div>
      {panel === "search" ? (
    <div className="mt-3 rounded-2xl border border-line bg-card p-4">
      <div className="flex items-end gap-3">
        <label className="min-w-0 flex-1">
          <span className="text-sm font-semibold text-ink">Search</span>
          <span className="search-field mt-1.5 flex items-center gap-3 rounded-xl bg-paper px-3 py-1">
            <input
              value={filters.q ?? ""}
              onChange={(event) => update({ q: event.target.value })}
              placeholder="Trip name or place"
              className="min-w-0 flex-1 bg-transparent py-1.5 text-sm text-ink"
            />
            <MatchCount count={count} />
          </span>
        </label>
        {refining ? (
          <button type="button" onClick={onClear} className="shrink-0 pb-2.5 text-sm font-semibold text-ink underline">
            Clear
          </button>
        ) : null}
      </div>
      <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {parks.length > 1 && !lock.destination ? (
          <FilterField label="Park">
            <select aria-label="Park" value={filters.destination ?? ""} onChange={(event) => update({ destination: event.target.value as DestinationId | "" })} className={fieldClass}>
              <option value="">All parks</option>
              {parks.map((park) => (
                <option key={park.id} value={park.id}>
                  {park.short}
                </option>
              ))}
            </select>
          </FilterField>
        ) : null}
        {kinds.length > 1 && !lock.type ? (
          <FilterField label="Type">
            <select aria-label="Type" value={filters.type ?? ""} onChange={(event) => update({ type: event.target.value as TripType | "" })} className={fieldClass}>
              <option value="">All types</option>
              {kinds.map((id) => (
                <option key={id} value={id}>
                  {typeLabel[id]}
                </option>
              ))}
            </select>
          </FilterField>
        ) : null}
        {lengthChoices.length > 1 ? (
          <FilterField label="Length">
            <select aria-label="Length" value={filters.length ?? ""} onChange={(event) => update({ length: event.target.value as Filters["length"] })} className={fieldClass}>
              <option value="">Any length</option>
              {lengthChoices.map((length) => (
                <option key={length.id} value={length.id}>
                  {length.label}
                </option>
              ))}
            </select>
          </FilterField>
        ) : null}
        {levelChoices.length > 1 ? (
          <FilterField label="Difficulty">
            <select aria-label="Difficulty" value={filters.difficulty ?? ""} onChange={(event) => update({ difficulty: event.target.value as Difficulty | "" })} className={fieldClass}>
              <option value="">Any level</option>
              {levelChoices.map((level) => (
                <option key={level} value={level}>
                  {difficultyLabel[level]}
                </option>
              ))}
            </select>
          </FilterField>
        ) : null}
        {gradeChoices.length > 1 ? (
          <FilterField label="Entering grade">
            <select aria-label="Entering grade" value={filters.grade ?? ""} onChange={(event) => update({ grade: event.target.value as Filters["grade"] })} className={fieldClass}>
              <option value="">Any grade</option>
              {gradeChoices.map((grade) => (
                <option key={grade} value={grade}>
                  {enteringGradeLabel(grade)}
                </option>
              ))}
            </select>
          </FilterField>
        ) : null}
        <FilterField label="Sort">
          <select aria-label="Sort" value={filters.sort ?? "recommended"} onChange={(event) => update({ sort: event.target.value as Filters["sort"] })} className={fieldClass}>
            <option value="recommended">Recommended</option>
            <option value="days-asc">Shortest first</option>
            <option value="price-asc">Price, low to high</option>
            <option value="price-desc">Price, high to low</option>
          </select>
        </FilterField>
      </div>
      {halfDome && !lock.halfDome ? (
        <label className="mt-3 flex w-fit items-center gap-2 text-sm text-ink">
          <input type="checkbox" checked={Boolean(filters.halfDome)} onChange={(event) => update({ halfDome: event.target.checked })} className="h-4 w-4 accent-ink" />
          Half Dome only
        </label>
      ) : null}
    </div>
      ) : null}
    </div>
  );
}

const fieldClass = "mt-1.5 w-full rounded-xl border border-line bg-paper px-3 py-2.5 text-sm text-ink";

function FilterField({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block min-w-0">
      <span className="text-sm font-semibold text-ink">{label}</span>
      {children}
    </label>
  );
}

function tripHasLength(trip: Trip, id: NonNullable<Filters["length"]>) {
  const days = trip.durationDays;
  const max = trip.durationMax ?? days;
  if (id === "6" || id === "8" || id === "13" || id === "20") return days === Number(id) || max === Number(id);
  if (id === "1") return days === 1;
  if (id === "2-4") return days >= 2 && days <= 4;
  if (id === "5-7") return days >= 5 && days <= 7;
  if (id === "8+") return days >= 8;
  return false;
}

function MatchCount({ count, live = true }: { count: number; live?: boolean }) {
  return (
    <span className="flex shrink-0 flex-col items-center leading-none" aria-live={live ? "polite" : undefined}>
      <span className="font-serif text-3xl tracking-tight text-forest">{count}</span>
      <span className="mt-0.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-moss">{count === 1 ? "trip" : "trips"}</span>
    </span>
  );
}

function Advanced({
  trips,
  filters,
  count,
  update,
  onClear,
  onGuide,
  titled,
}: {
  trips: Trip[];
  filters: Filters;
  count: number;
  update: (patch: Partial<Filters>) => void;
  onClear: () => void;
  onGuide?: () => void;
  titled: boolean;
}) {
  const active = countActive(filters);
  const parkCount = (destination: Filters["destination"]) => filterTrips(trips, { ...filters, destination }).length;
  const typeCount = (type: Filters["type"]) => filterTrips(trips, { ...filters, type }).length;
  return (
    <div className="rounded-3xl border border-line bg-card p-4 sm:p-5">
      {titled ? (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-serif text-2xl tracking-tight text-forest">Advanced search</h2>
          {onGuide ? (
            <button type="button" className="text-sm font-semibold text-forest underline" onClick={onGuide}>
              Help me find my next adventure
            </button>
          ) : null}
        </div>
      ) : null}
      <label className="block">
        <span className="sr-only">Search trips</span>
        <span className="search-field flex items-center gap-3 rounded-2xl bg-paper px-4 py-2">
          <input
            value={filters.q ?? ""}
            onChange={(event) => update({ q: event.target.value })}
            placeholder="Search Half Dome, teens, Ozette, sequoias…"
            className="min-w-0 flex-1 bg-transparent py-2 text-base"
          />
          <MatchCount count={count} />
        </span>
      </label>

      <div className="mt-4">
        <p className="text-xs uppercase tracking-[0.14em] text-muted">Park</p>
        <div className="mt-2 flex flex-wrap gap-2">
          <Pill pressed={!filters.destination} onClick={() => update({ destination: "" })} count={parkCount("")}>
            All parks
          </Pill>
          {destinations.map((park) => (
            <Pill
              key={park.id}
              pressed={filters.destination === park.id}
              count={parkCount(park.id)}
              onClick={() => update({ destination: filters.destination === park.id ? "" : park.id })}
            >
              {park.short}
            </Pill>
          ))}
        </div>
      </div>

      <div className="mt-4">
        <p className="text-xs uppercase tracking-[0.14em] text-muted">Type</p>
        <div className="mt-2 flex flex-wrap gap-2">
          <Pill pressed={!filters.type} onClick={() => update({ type: "" })} count={typeCount("")}>
            All types
          </Pill>
          {types.map((id) => (
            <Pill
              key={id}
              pressed={filters.type === id}
              count={typeCount(id)}
              onClick={() => update({ type: filters.type === id ? "" : id })}
            >
              {typeLabel[id]}
            </Pill>
          ))}
        </div>
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Select label="Length" value={filters.length ?? ""} onChange={(length) => update({ length: length as Filters["length"] })}>
          <option value="">Any length</option>
          {lengths.map((length) => (
            <option key={length.id} value={length.id}>
              {length.label}
            </option>
          ))}
        </Select>
        <Select
          label="Difficulty"
          value={filters.difficulty ?? ""}
          onChange={(difficulty) => update({ difficulty: difficulty as Difficulty | "" })}
        >
          <option value="">Any level</option>
          {levels.map((level) => (
            <option key={level} value={level}>
              {difficultyLabel[level]}
            </option>
          ))}
        </Select>
        <Select label="Who it’s for" value={filters.audience ?? ""} onChange={(audience) => update({ audience: audience as Audience | "" })}>
          <option value="">Anyone</option>
          {audiences.map((audience) => (
            <option key={audience} value={audience}>
              {audienceLabel[audience]}
            </option>
          ))}
        </Select>
        {trips.some((trip) => trip.gradeMin || trip.gradeMax) ? (
          <Select label="Entering grade" value={filters.grade ?? ""} onChange={(grade) => update({ grade: grade as Filters["grade"] })}>
            <option value="">Any grade</option>
            {ENTERING_GRADES.map((grade) => (
              <option key={grade} value={grade}>
                {enteringGradeLabel(grade)}
              </option>
            ))}
          </Select>
        ) : null}
        <Select label="Sort" value={filters.sort ?? "recommended"} onChange={(sort) => update({ sort: sort as Filters["sort"] })}>
          <option value="recommended">Recommended</option>
          <option value="days-asc">Shortest first</option>
          <option value="price-asc">Price, low to high</option>
          <option value="price-desc">Price, high to low</option>
        </Select>
      </div>

      {active > 0 ? (
        <div className="mt-4">
          <button type="button" className="text-sm text-moss underline" onClick={onClear}>
            Clear filters
          </button>
        </div>
      ) : null}
    </div>
  );
}

function Results({
  trips,
  heading,
  listTitle,
  filters,
  summarized,
  answered,
  showGuideActions,
  quiet = false,
  noun = "trip",
  seller,
  onEdit,
  onStartOver,
  onClear,
}: {
  trips: Trip[];
  heading: string;
  listTitle?: string;
  filters: Filters;
  summarized: boolean;
  answered: string[];
  showGuideActions: boolean;
  quiet?: boolean;
  noun?: "camp" | "trip" | "hike";
  seller?: string;
  onEdit: (step: number) => void;
  onStartOver: () => void;
  onClear: () => void;
}) {
  const chips = summarized ? summaryChips(filters, answered) : [];
  const countLabel = trips.length === 1 ? noun : `${noun}s`;
  const frame = useRef<HTMLDivElement>(null);
  const across = useTileColumns(frame);
  const [cards, setCards] = useState<TripCardStyle>("wide");
  const wide = cards === "wide";
  const layoutToggle = trips.length > 0 ? <CardLayoutToggle value={cards} onChange={setCards} across={across} /> : null;
  return (
    <div id={summarized ? "finder-results" : undefined} ref={frame} className={`@container mt-6 ${summarized ? "finder-rise scroll-mt-28" : ""}`}>
      {chips.length > 0 || showGuideActions ? (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-white px-4 py-3">
          <div className="flex flex-wrap items-center gap-2">
            {chips.map((chip) => (
              <button
                key={chip.label}
                type="button"
                className="rounded-full bg-sage px-3 py-1.5 text-sm font-semibold text-forest"
                onClick={() => onEdit(chip.step)}
              >
                {chip.label}
              </button>
            ))}
          </div>
          {showGuideActions ? (
            <button type="button" className="shrink-0 rounded-full border border-line bg-card px-4 py-2 text-sm font-semibold text-forest hover:border-moss" onClick={onStartOver}>
              Start over
            </button>
          ) : null}
        </div>
      ) : null}
      {quiet ? (
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.16em] text-moss">{heading}</p>
            <h2 className="mt-1 font-serif text-4xl tracking-tight text-forest">{sentenceHeading(listTitle ?? heading)}</h2>
          </div>
          <div className="flex items-center gap-4">
            {layoutToggle}
            <p className="sr-only" aria-live="polite">
              {trips.length} {countLabel}
            </p>
          </div>
        </div>
      ) : (
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 className="font-serif text-3xl tracking-tight text-forest">{sentenceHeading(heading)}</h2>
          <div className="flex items-center gap-4">
            {layoutToggle}
            <p className="text-sm text-muted" aria-live="polite">
              {trips.length} {trips.length === 1 ? "trip" : "trips"}
            </p>
          </div>
        </div>
      )}
      {trips.length === 0 ? (
        <div className="mt-4 rounded-3xl border border-dashed border-line bg-card px-6 py-10">
          <p className="font-serif text-2xl text-forest">Nothing matches yet.</p>
          <p className="mt-2 max-w-xl text-muted">
            Broaden the park, the kind of trip, or the length. If a private group or a custom route would fit better, ask the office.
          </p>
          <div className="mt-4 flex flex-wrap gap-4">
            <button type="button" className="text-sm font-semibold text-forest underline" onClick={onClear}>
              Broaden the search
            </button>
            <Link href="/trip-request-form/" className="text-sm font-semibold text-forest underline">
              Ask about a private trip
            </Link>
          </div>
        </div>
      ) : (
        <div className={wide ? "mt-4 grid gap-4" : `mt-4 ${tileGridClass}`}>
          {trips.map((trip) => (
            <PackageCard key={trip.id} trip={trip} seller={seller} layout={wide ? "wide" : "tile"} />
          ))}
        </div>
      )}
    </div>
  );
}

type ChoiceOption = {
  label: string;
  note: string;
  detail?: string;
  count?: number;
  selected: boolean;
  disabled?: boolean;
  href?: string;
  patch: Partial<Filters>;
};

function optionsFor(key: StepKey, trips: Trip[], filters: Filters, picked: boolean): ChoiceOption[] {
  const count = (patch: Partial<Filters>) => filterTrips(trips, { ...filters, ...patch }).length;
  if (key === "where") {
    const any = count({ destination: "" });
    return [
      ...destinations.map((park) => {
        const matches = count({ destination: park.id });
        return {
          label: park.short,
          note: park.summary,
          detail: matches === 0 ? "By request" : undefined,
          count: matches,
          selected: picked && filters.destination === park.id,
          href: matches === 0 ? `${park.path}/` : undefined,
          patch: { destination: park.id },
        };
      }),
      {
        label: "Any park",
        note: "Look across all five parks",
        count: any,
        selected: picked && !filters.destination,
        patch: { destination: "" },
      },
    ];
  }
  if (key === "type") {
    const femaleOnly = count({ type: "", audience: "women" });
    return [
      { label: "Any kind", note: "Backpacking, day hikes, camps, and the rest", count: count({ type: "", audience: "" }), selected: picked && !filters.type && filters.audience !== "women", patch: { type: "", audience: "" } },
      ...types.map((id): ChoiceOption => {
        const matches = count({ type: id, audience: "" });
        return {
          label: id === "youth-camp" ? "Youth backpacking camps" : typeLabel[id],
          note: id === "youth-camp" ? "Our youth-only adventure camps, including winter and spring" : typeNote[id],
          detail: matches === 0 ? "None with these answers" : undefined,
          count: matches,
          selected: picked && filters.type === id,
          disabled: matches === 0,
          patch: { type: id, audience: "" },
        };
      }),
      {
        label: "Female-only adventures",
        note: "All-female backpacking, hiking, and camping",
        detail: femaleOnly === 0 ? "None with these answers" : undefined,
        count: femaleOnly,
        selected: picked && filters.audience === "women" && !filters.type,
        disabled: femaleOnly === 0,
        patch: { type: "", audience: "women" },
      },
    ];
  }
  if (key === "length") {
    const choices = filters.type === "youth-camp" ? youthLengths : lengths;
    return [
      {
        label: "Any length",
        note: filters.type === "youth-camp" ? "Show every camp length" : "A day, a weekend, or longer",
        count: count({ length: "" }),
        selected: picked && !filters.length,
        patch: { length: "" },
      },
      ...choices.map((length) => {
        const matches = count({ length: length.id });
        return {
          label: length.label,
          note: length.note,
          detail: matches === 0 ? "None with these answers" : undefined,
          count: matches,
          selected: picked && filters.length === length.id,
          disabled: matches === 0,
          patch: { length: length.id },
        };
      }),
    ];
  }
  if (key === "grade") {
    const grades: { id: NonNullable<Filters["grade"]>; label: string; note: string }[] = ENTERING_GRADES.map((grade) => ({
      id: grade,
      label: enteringGradeLabel(grade),
      note: "Grade they will enter in the fall",
    }));
    return [
      { label: "Any grade", note: "Show every camp", count: count({ grade: "" }), selected: picked && !filters.grade, patch: { grade: "" } },
      ...grades.map((grade) => {
        const matches = count({ grade: grade.id });
        return {
          label: grade.label,
          note: grade.note,
          detail: matches === 0 ? "None in this set" : undefined,
          count: matches,
          selected: picked && filters.grade === grade.id,
          patch: { grade: grade.id },
        };
      }),
    ];
  }
  return [
    { label: "Any experience", note: "Show every camp", count: count({ experience: "" }), selected: picked && !filters.experience, patch: { experience: "" } },
    {
      label: "First backpacking camp",
      note: "Leaves out the strenuous routes",
      count: count({ experience: "first" }),
      selected: picked && filters.experience === "first",
      patch: { experience: "first" },
    },
    {
      label: "Prior backpacking experience",
      note: "Opens the longer, harder camps",
      count: count({ experience: "prior" }),
      selected: picked && filters.experience === "prior",
      patch: { experience: "prior" },
    },
  ];
}

function choiceLabel(key: StepKey, filters: Filters) {
  if (key === "where") return filters.destination ? destinationShort[filters.destination] : "Any park";
  if (key === "type") {
    if (filters.audience === "women" && !filters.type) return "Female-only adventures";
    return filters.type === "youth-camp" ? "Youth backpacking camps" : filters.type ? typeLabel[filters.type] : "Any kind";
  }
  if (key === "length") {
    const found = [...lengths, ...youthLengths].find((length) => length.id === filters.length);
    return found?.label ?? "Any length";
  }
  if (key === "grade") return filters.grade ? enteringGradeLabel(filters.grade) : "Any grade";
  return filters.experience === "first" ? "First camp" : filters.experience === "prior" ? "Prior experience" : "Any experience";
}

function summaryChips(filters: Filters, answered: string[]) {
  const flow = wizardSteps(filters);
  return flow
    .map((step, index) => ({ label: choiceLabel(step.key, filters), step: index }))
    .filter((chip) => answered.includes(flow[chip.step].key));
}

function extraFilters(filters: Filters) {
  const extras: string[] = [];
  if (filters.q) extras.push(`“${filters.q}”`);
  if (filters.difficulty) extras.push(difficultyLabel[filters.difficulty]);
  if (filters.halfDome) extras.push("Half Dome only");
  return extras;
}

function clearExtras(): Partial<Filters> {
  return { q: "", difficulty: "", halfDome: false };
}

function emptyAnswer(key: StepKey): Partial<Filters> {
  if (key === "where") return { destination: "" };
  if (key === "type") return { type: "", audience: "" };
  if (key === "length") return { length: "" };
  if (key === "grade") return { grade: "" };
  return { experience: "" };
}

function scopeSteps(filters: Filters) {
  const keys: string[] = [];
  if (filters.destination) keys.push("where");
  if (filters.type || filters.audience === "women") keys.push("type");
  if (filters.length) keys.push("length");
  return keys;
}

function hasSearch(filters?: Filters) {
  if (!filters) return false;
  return Boolean(filters.q || filters.destination || filters.type || filters.difficulty || filters.length || filters.audience || filters.grade || filters.halfDome);
}

function countActive(filters: Filters) {
  return [filters.q, filters.destination, filters.type, filters.difficulty, filters.length, filters.audience, filters.grade, filters.halfDome].filter(Boolean).length;
}

function Pill({
  pressed,
  onClick,
  count,
  children,
}: {
  pressed: boolean;
  onClick: () => void;
  count?: number;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={onClick}
      className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-sm ${pressed ? "border-forest bg-forest text-paper" : "border-line bg-white text-ink hover:border-moss"}`}
    >
      {children}
      {count === undefined ? null : <span className="rounded-full bg-sage px-2 py-0.5 text-xs font-semibold text-forest">{count}</span>}
    </button>
  );
}

function Select({
  label,
  value,
  onChange,
  children,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  children: ReactNode;
}) {
  return (
    <label className="block text-sm">
      <span className="text-xs uppercase tracking-[0.14em] text-muted">{label}</span>
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="mt-1 w-full rounded-xl border border-line bg-paper px-3 py-2"
      >
        {children}
      </select>
    </label>
  );
}
