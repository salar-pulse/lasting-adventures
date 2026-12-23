import { FactTip } from "@/components/fact-tip";
import { Icon, type IconName } from "@/components/icon";
import { Photo } from "@/components/photo";
import { XolaBook } from "@/components/xola-book";
import {
  formatGrades,
  destinationShort,
  difficultyLabel,
  difficultyRank,
  formatDuration,
  bookLabel,
  cardSubtitle,
  formatMiles,
  priceLabel,
  priceNote,
  requestHref,
  tripHref,
  typeLabel,
} from "@/lib/format";
import type { Trip } from "@/lib/types";
import Link from "next/link";

export function PackageCard({ trip, seller, layout = "wide" }: { trip: Trip; seller?: string; layout?: "wide" | "tile" }) {
  const grades = formatGrades(trip);
  const href = tripHref(trip.path);
  const facts: { label: string; value: string; icon: IconName }[] = [
    { label: "Length", value: formatDuration(trip), icon: "calendar" },
    { label: "Distance", value: formatMiles(trip.miles), icon: "route" },
    { label: "Level", value: trip.difficulty ? difficultyLabel[trip.difficulty] : "See details", icon: "mountain" },
    { label: "Price", value: priceLabel(trip), icon: "tag" },
  ];

  const bookClass = `flex items-center justify-center rounded-full bg-gold px-4 py-2.5 text-sm font-semibold text-ink hover:bg-[#efb43a] ${layout === "tile" ? "w-full" : "w-full sm:w-auto"}`;
  const book =
    trip.xolaId && trip.booking === "scheduled" ? (
      <XolaBook experienceId={trip.xolaId} seller={seller} label={bookLabel(trip, "card")} className={bookClass} />
    ) : (
      <Link href={requestHref(trip.id)} className={bookClass}>
        {bookLabel(trip, "card")}
      </Link>
    );

  if (layout === "tile") {
    return (
      <article className="group flex h-full min-w-0 flex-col overflow-hidden rounded-3xl border border-line bg-card shadow-[0_1px_0_rgba(23,53,42,0.04)]">
        <Link href={href} aria-label={trip.name} className="relative block h-48 overflow-hidden">
          <Photo src={trip.image} alt="" className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-[1.04]" />
          <span className="absolute left-3 top-3 rounded-full bg-paper/95 px-3 py-1 text-xs font-medium text-forest">{destinationShort[trip.destination]}</span>
        </Link>
        <div className="flex flex-1 flex-col gap-3 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-medium uppercase tracking-[0.14em] text-moss">
            <span>{typeLabel[trip.type]}</span>
            <span className="flex shrink-0 flex-wrap justify-end gap-1.5 normal-case tracking-normal">
              {trip.halfDome ? <span className="rounded-full border border-clay/30 bg-white px-2 py-0.5 text-[11px] font-medium text-clay">Half Dome</span> : null}
              {grades ? <span className="rounded-full border border-line bg-white px-2 py-0.5 text-[11px] font-medium text-forest">{grades}</span> : null}
            </span>
          </div>
          <div className="min-w-0">
            <h3 className="font-serif text-2xl leading-tight tracking-tight text-forest">
              <Link href={href} title={trip.name} className="block truncate hover:underline">
                {trip.name}
              </Link>
            </h3>
            <p className="mt-1 text-sm font-medium text-gold-deep">{cardSubtitle(trip)}</p>
            <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-muted">{trip.summary}</p>
          </div>
          <TripFacts facts={facts} levelRank={trip.difficulty ? difficultyRank[trip.difficulty] : undefined} priceNote={priceNote(trip)} cards columns={2} />
          <div className="mt-auto grid gap-2">
            {book}
            <Link href={href} className="flex w-full items-center justify-center rounded-full border border-line bg-white px-4 py-2.5 text-sm font-semibold text-forest hover:border-moss">
              Trip details
            </Link>
          </div>
        </div>
      </article>
    );
  }

  return (
    <article className="group grid overflow-hidden rounded-3xl border border-line bg-card shadow-[0_1px_0_rgba(23,53,42,0.04)] md:grid-cols-[45%_55%]">
      <Link href={href} aria-label={trip.name} className="relative min-h-56 overflow-hidden md:min-h-full">
        <Photo
          src={trip.image}
          alt=""
          className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-[1.04]"
        />
        <span className="absolute left-3 top-3 rounded-full bg-paper/95 px-3 py-1 text-xs font-medium text-forest">
          {destinationShort[trip.destination]}
        </span>
      </Link>
      <div className="relative flex flex-col gap-4 p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-medium uppercase tracking-[0.14em] text-moss">
          <span className="flex flex-wrap items-center gap-2">
            <span>{typeLabel[trip.type]}</span>
            {trip.booking === "private" ? <span className="normal-case tracking-normal text-ink/70">Private group</span> : null}
          </span>
          {grades || trip.halfDome ? (
            <span className="flex shrink-0 flex-wrap justify-end gap-1.5 normal-case tracking-normal">
              {trip.halfDome ? <span className="rounded-full border border-clay/30 bg-white px-2.5 py-1 text-xs font-medium text-clay">Half Dome</span> : null}
              {grades ? <span className="rounded-full border border-line bg-white px-2.5 py-1 text-xs font-medium text-forest">{grades}</span> : null}
            </span>
          ) : null}
        </div>
        <div>
          <h3 className="text-balance font-serif text-2xl leading-tight tracking-tight text-forest sm:text-[1.7rem]">
            <Link href={href} className="hover:underline">
              {trip.name}
            </Link>
          </h3>
          <p className="mt-1 text-sm font-medium text-gold-deep">{cardSubtitle(trip)}</p>
          <p className="mt-2 text-[15px] leading-relaxed text-muted">{trip.summary}</p>
        </div>
        <TripFacts
          facts={facts}
          levelRank={trip.difficulty ? difficultyRank[trip.difficulty] : undefined}
          priceNote={priceNote(trip)}
          cards
          columns={2}
        />
        <div className="mt-auto flex flex-col gap-2 sm:flex-row">
          {book}
          <Link href={href} className="flex w-full items-center justify-center rounded-full border border-line bg-white px-4 py-2.5 text-sm font-semibold text-forest hover:border-moss sm:w-auto">
            Trip details
          </Link>
        </div>
      </div>
    </article>
  );
}

export function TripFacts({
  facts,
  levelRank,
  priceNote,
  cards = false,
  columns,
  className = "",
}: {
  facts: { label: string; value: string; icon: IconName; wide?: boolean; hint?: string }[];
  levelRank?: number;
  priceNote?: string;
  cards?: boolean;
  columns?: 2 | 4;
  className?: string;
}) {
  const compact = facts.filter((fact) => !fact.wide);
  const roomy = facts.filter((fact) => fact.wide);
  const cardColumns =
    columns === 2
      ? "grid-cols-2"
      : compact.length >= 6
        ? "grid-cols-2 sm:grid-cols-3"
        : compact.length > 4
          ? "grid-cols-2 sm:grid-cols-5"
          : "grid-cols-2 sm:grid-cols-4";
  const factCard = (fact: (typeof facts)[number]) => (
    <div
      key={fact.label}
      className={
        cards
          ? `grid min-w-0 grid-cols-[2.25rem_1fr] items-center gap-3 rounded-2xl border border-line px-3.5 py-3.5 ${columns === 2 ? "bg-paper" : "bg-card"}`
          : `flex min-w-0 items-start gap-3 ${fact.wide ? "col-span-2" : ""}`
      }
    >
      <FactIcon name={fact.icon} large={cards} />
      <div className="min-w-0">
        <dt className="text-xs font-medium text-muted">
          {fact.label}
          {fact.hint ? <FactTip text={fact.hint} label={fact.label} /> : null}
        </dt>
        <dd className={`mt-0.5 flex flex-col gap-1 text-ink ${cards ? "font-serif text-lg leading-snug tracking-tight" : "text-[15px] font-semibold leading-snug"}`}>
          {fact.label === "Level" && levelRank != null ? (
            <LevelDots rank={levelRank} large />
          ) : (
            <span>{fact.value}</span>
          )}
          {fact.label === "Level" && levelRank != null ? (
            <span className="font-sans text-xs font-normal leading-snug tracking-normal text-muted">{fact.value}</span>
          ) : null}
          {fact.label === "Price" && priceNote ? (
            <span className="font-sans text-xs font-normal leading-snug tracking-normal text-muted">{priceNote}</span>
          ) : null}
        </dd>
      </div>
    </div>
  );
  return (
    <div className={`grid gap-3 ${className}`}>
      <dl className={`grid ${cards ? `gap-3 ${cardColumns}` : "grid-cols-2 gap-x-6 gap-y-5"}`}>
        {compact.map(factCard)}
      </dl>
      {roomy.length > 0 ? <dl className="grid gap-3">{roomy.map(factCard)}</dl> : null}
    </div>
  );
}

function FactIcon({ name, large = false }: { name: IconName; large?: boolean }) {
  if (large) return <Icon name={name} className="h-8 w-8 text-pine" />;
  return (
    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-line bg-white text-pine">
      <Icon name={name} className="h-5 w-5" />
    </span>
  );
}

export function LevelDots({ rank, large = false, className = "" }: { rank: number; large?: boolean; className?: string }) {
  return (
    <span className={`inline-flex ${large ? "h-[1.125rem] items-end gap-1.5 pb-px" : "items-center gap-1"} ${className}`} aria-hidden>
      {[1, 2, 3, 4, 5].map((step) => (
        <span key={step} className={`rounded-full ${large ? "h-2.5 w-2.5" : "h-1.5 w-1.5"} ${step <= rank ? "bg-clay" : "bg-line"}`} />
      ))}
    </span>
  );
}
