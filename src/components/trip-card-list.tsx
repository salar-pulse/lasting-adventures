"use client";

import { PackageCard } from "@/components/package-card";
import type { TripCardStyle } from "@/lib/home-sections";
import type { Trip } from "@/lib/types";
import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode, type RefObject } from "react";

export const tileGridClass = "grid gap-4 @min-[40rem]:grid-cols-2 @min-[64rem]:grid-cols-3";

export function useTileColumns(ref: RefObject<HTMLElement | null>) {
  const [across, setAcross] = useState<2 | 3>(3);
  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const measure = () => setAcross(node.getBoundingClientRect().width >= 1024 ? 3 : 2);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, [ref]);
  return across;
}

function GridIcon() {
  return (
    <svg viewBox="0 0 448 512" className="h-4 w-4" fill="currentColor" aria-hidden>
      <path d="M128 136c0-22.1-17.9-40-40-40H40C17.9 96 0 113.9 0 136v48c0 22.1 17.9 40 40 40h48c22.1 0 40-17.9 40-40v-48zm0 192c0-22.1-17.9-40-40-40H40c-22.1 0-40 17.9-40 40v48c0 22.1 17.9 40 40 40h48c22.1 0 40-17.9 40-40v-48zM288 136c0-22.1-17.9-40-40-40h-48c-22.1 0-40 17.9-40 40v48c0 22.1 17.9 40 40 40h48c22.1 0 40-17.9 40-40v-48zm0 192c0-22.1-17.9-40-40-40h-48c-22.1 0-40 17.9-40 40v48c0 22.1 17.9 40 40 40h48c22.1 0 40-17.9 40-40v-48zM448 136c0-22.1-17.9-40-40-40h-48c-22.1 0-40 17.9-40 40v48c0 22.1 17.9 40 40 40h48c22.1 0 40-17.9 40-40v-48zm0 192c0-22.1-17.9-40-40-40h-48c-22.1 0-40 17.9-40 40v48c0 22.1 17.9 40 40 40h48c22.1 0 40-17.9 40-40v-48z" />
    </svg>
  );
}

function PairIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor" aria-hidden>
      <rect x="2" y="3" width="8" height="7" rx="1.5" />
      <rect x="14" y="3" width="8" height="7" rx="1.5" />
      <rect x="2" y="14" width="8" height="7" rx="1.5" />
      <rect x="14" y="14" width="8" height="7" rx="1.5" />
    </svg>
  );
}

function RowIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={1.7} aria-hidden>
      <rect x="3" y="6.5" width="18" height="11" rx="1.5" />
    </svg>
  );
}

export function CardLayoutToggle({ value, onChange, across = 3 }: { value: TripCardStyle; onChange: (value: TripCardStyle) => void; across?: 2 | 3 }) {
  const layouts = [
    ["tiles", across === 2 ? "2 across" : "3 across", across === 2 ? PairIcon : GridIcon],
    ["wide", "1 per row", RowIcon],
  ] as const;
  return (
    <div className="flex rounded-full border border-line bg-card p-1" role="group" aria-label="Trip card layout">
      {layouts.map(([layout, label, Icon]) => (
        <button
          key={layout}
          type="button"
          aria-label={label}
          title={label}
          aria-pressed={value === layout}
          onClick={() => onChange(layout)}
          className={`grid h-8 w-8 place-items-center rounded-full ${value === layout ? "bg-forest text-paper" : "text-forest hover:bg-paper"}`}
        >
          <Icon />
        </button>
      ))}
    </div>
  );
}

export function TripCardList({
  trips,
  seller,
  initial,
  eyebrow,
  title,
  linkLabel,
  linkHref,
}: {
  trips: Trip[];
  seller: string;
  initial: TripCardStyle;
  eyebrow: string;
  title: string;
  linkLabel: string;
  linkHref: string;
}) {
  const frame = useRef<HTMLDivElement>(null);
  const across = useTileColumns(frame);
  const [cards, setCards] = useState<TripCardStyle>(initial);
  const wide = cards === "wide";
  return (
    <div ref={frame} className="@container">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          {eyebrow ? <p className="text-xs uppercase tracking-[0.16em] text-moss">{eyebrow}</p> : null}
          <h2 className="mt-1 font-serif text-4xl tracking-tight text-forest">{title}</h2>
        </div>
        <div className="flex flex-wrap items-center gap-4">
          <CardLayoutToggle value={cards} onChange={setCards} across={across} />
          {linkHref.startsWith("/") ? (
            <Link href={linkHref} className="text-sm font-semibold text-forest underline">
              {linkLabel}
            </Link>
          ) : (
            <a href={linkHref} className="text-sm font-semibold text-forest underline" target="_blank" rel="noreferrer">
              {linkLabel}
            </a>
          )}
        </div>
      </div>
      <div className={wide ? "mt-6 grid gap-4" : `mt-6 ${tileGridClass}`}>
        {trips.map((trip) => (
          <PackageCard key={trip.id} trip={trip} seller={seller} layout={wide ? "wide" : "tile"} />
        ))}
      </div>
    </div>
  );
}

export function TripCardGrid({
  trips,
  seller,
  initial = "wide",
  heading,
  className = "",
}: {
  trips: Trip[];
  seller?: string;
  initial?: TripCardStyle;
  heading?: ReactNode;
  className?: string;
}) {
  const frame = useRef<HTMLDivElement>(null);
  const across = useTileColumns(frame);
  const [cards, setCards] = useState<TripCardStyle>(initial);
  const wide = cards === "wide";
  if (trips.length === 0) return null;
  return (
    <div ref={frame} className={`@container ${className}`.trim()}>
      <div className={`flex flex-wrap items-end gap-3 ${heading ? "justify-between" : "justify-end"}`}>
        {heading ? <div className="min-w-0">{heading}</div> : null}
        <CardLayoutToggle value={cards} onChange={setCards} across={across} />
      </div>
      <div className={wide ? "mt-4 grid gap-4" : `mt-4 ${tileGridClass}`}>
        {trips.map((trip) => (
          <PackageCard key={trip.id} trip={trip} seller={seller} layout={wide ? "wide" : "tile"} />
        ))}
      </div>
    </div>
  );
}
