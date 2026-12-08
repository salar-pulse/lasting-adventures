"use client";

import { LevelDots, PackageCard } from "@/components/package-card";
import type { Trip } from "@/lib/types";
import { useState } from "react";

export type DifficultyGroup = {
  id: string;
  label: string;
  rank?: number;
  text: string;
  trips: Trip[];
};

export function DifficultyTabs({ groups, seller }: { groups: DifficultyGroup[]; seller?: string }) {
  const [active, setActive] = useState(groups[0]?.id ?? "");
  const current = groups.find((group) => group.id === active) ?? groups[0];
  if (!current) return null;

  return (
    <div className="mt-10">
      <div className="-mx-4 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:px-0" role="tablist" aria-label="Trips by difficulty">
        {groups.map((group) => {
          const selected = group.id === current.id;
          return (
            <button
              key={group.id}
              type="button"
              role="tab"
              id={`difficulty-tab-${group.id}`}
              aria-selected={selected}
              aria-controls={`difficulty-panel-${group.id}`}
              onClick={() => setActive(group.id)}
              className={`inline-flex shrink-0 items-center gap-2 rounded-full border px-3 py-1.5 text-sm font-semibold ${
                selected ? "border-forest bg-forest text-paper" : "border-line bg-card text-ink hover:bg-paper"
              }`}
            >
              {group.label}
              <span className={selected ? "font-medium text-paper/70" : "font-medium text-muted"}>{group.trips.length}</span>
            </button>
          );
        })}
      </div>
      <div role="tabpanel" id={`difficulty-panel-${current.id}`} aria-labelledby={`difficulty-tab-${current.id}`} className="mt-5">
        <div className="flex items-center gap-3">
          {current.rank ? <LevelDots rank={current.rank} /> : null}
          <h2 className="font-serif text-2xl text-forest">{current.label}</h2>
        </div>
        <p className="prose-measure mt-2 text-muted">{current.text}</p>
        <div className="mt-4 grid gap-4">
          {current.trips.map((trip) => (
            <PackageCard key={trip.id} trip={trip} seller={seller} />
          ))}
        </div>
      </div>
    </div>
  );
}
