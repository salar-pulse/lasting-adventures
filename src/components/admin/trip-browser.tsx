"use client";

import { Status } from "@/components/admin/page-browser";
import { choiceClass, filterLabel, panelClass, searchField } from "@/components/admin/ui";
import Link from "next/link";
import { useMemo, useState, type ReactNode } from "react";

export type TripRow = {
  id: string;
  name: string;
  park: string;
  type: string;
  price: string;
  status: "published" | "draft";
};

export function TripBrowser({ trips }: { trips: TripRow[] }) {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<"all" | "published" | "draft">("all");
  const [park, setPark] = useState("all");
  const parks = useMemo(() => [...new Set(trips.map((trip) => trip.park))].sort(), [trips]);
  const needle = query.trim().toLowerCase();
  const visible = trips.filter((trip) => {
    if (status !== "all" && trip.status !== status) return false;
    if (park !== "all" && trip.park !== park) return false;
    if (!needle) return true;
    return `${trip.name} ${trip.park} ${trip.type}`.toLowerCase().includes(needle);
  });
  const published = trips.filter((trip) => trip.status === "published").length;

  return (
    <div className="grid items-start gap-5 md:grid-cols-[16rem_minmax(0,1fr)]">
      <aside className={`${panelClass} md:sticky md:top-4 lg:top-16`}>
        <section className="border-b border-line p-4">
          <h2 className={filterLabel}>Find</h2>
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search trips" className={searchField} />
        </section>
        <section className="border-b border-line p-4">
          <h2 className={filterLabel}>Status</h2>
          <Choice active={status === "all"} onClick={() => setStatus("all")}>
            All trips ({trips.length})
          </Choice>
          <Choice active={status === "published"} onClick={() => setStatus("published")}>
            Published ({published})
          </Choice>
          <Choice active={status === "draft"} onClick={() => setStatus("draft")}>
            Drafts ({trips.length - published})
          </Choice>
        </section>
        <section className="p-4">
          <h2 className={filterLabel}>Park</h2>
          <Choice active={park === "all"} onClick={() => setPark("all")}>
            Every park
          </Choice>
          {parks.map((name) => (
            <Choice key={name} active={park === name} onClick={() => setPark(name)}>
              {name}
            </Choice>
          ))}
        </section>
      </aside>
      <div>
        <p className="mb-3 text-sm text-muted">
          {visible.length} {visible.length === 1 ? "trip" : "trips"}
        </p>
        {visible.length === 0 ? (
          <p className={`${panelClass} px-5 py-8 text-sm text-muted`}>Nothing matches. Try another park or a shorter search.</p>
        ) : (
          <ul className={`${panelClass} divide-y divide-line`}>
            {visible.map((trip) => (
              <li key={trip.id}>
                <Link href={`/admin/trips/${trip.id}/`} className="flex items-start justify-between gap-4 px-5 py-4 hover:bg-paper">
                  <span>
                    <span className="block font-serif text-xl tracking-tight text-forest">{trip.name}</span>
                    <span className="mt-1 block text-sm text-muted">
                      {trip.park} · {trip.type} · {trip.price}
                    </span>
                  </span>
                  <Status on={trip.status === "published"} onLabel="Published" offLabel="Draft" />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

function Choice({ active, onClick, children }: { active: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button type="button" onClick={onClick} className={choiceClass(active)}>
      {children}
    </button>
  );
}
