"use client";

import { useState, type ReactNode } from "react";

export type ReviewSource = "google" | "tripadvisor";
export type ReviewView = "all" | "showing" | "hidden";

export function ReviewsDesk({
  initial,
  google,
  tripadvisor,
}: {
  initial: ReviewSource;
  google: ReactNode;
  tripadvisor: ReactNode;
}) {
  const [source, setSource] = useState<ReviewSource>(initial);
  return (
    <div>
      <div role="tablist" aria-label="Review source" className="mb-5 inline-flex rounded-full border border-line bg-card p-1">
        <SourceTab selected={source === "google"} onSelect={() => setSource("google")}>
          Google
        </SourceTab>
        <SourceTab selected={source === "tripadvisor"} onSelect={() => setSource("tripadvisor")}>
          Tripadvisor
        </SourceTab>
      </div>
      <div hidden={source !== "google"}>{google}</div>
      <div hidden={source !== "tripadvisor"}>{tripadvisor}</div>
    </div>
  );
}

function SourceTab({ selected, onSelect, children }: { selected: boolean; onSelect: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={selected}
      className={`rounded-full px-4 py-1.5 text-sm font-semibold ${selected ? "bg-forest text-paper" : "text-forest hover:bg-sage"}`}
      onClick={onSelect}
    >
      {children}
    </button>
  );
}

export function ReviewStatus({
  score,
  count,
  showing,
  sectionOn,
  ready,
}: {
  score: string | null;
  count: string | null;
  showing: number;
  sectionOn: boolean;
  ready: ReactNode;
}) {
  const summary = [score, count].filter(Boolean).join(" · ");
  return (
    <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
      <div>
        <p className="font-serif text-2xl tracking-tight text-forest">{summary || "No score yet"}</p>
        <p className="mt-1 text-sm text-muted">
          {showing === 0 ? "None in the homepage rotation" : showing === 1 ? "1 review in the homepage rotation" : `${showing} reviews in the homepage rotation`}
          {sectionOn ? "" : " · the homepage section is off"}
        </p>
      </div>
      <div className="max-w-xs text-sm leading-relaxed text-muted">{ready}</div>
    </div>
  );
}

export function ReviewViewPicker({
  value,
  counts,
  onChange,
}: {
  value: ReviewView;
  counts: Record<ReviewView, number>;
  onChange: (value: ReviewView) => void;
}) {
  const views: { id: ReviewView; label: string }[] = [
    { id: "all", label: "All" },
    { id: "showing", label: "On the homepage" },
    { id: "hidden", label: "Hidden" },
  ];
  return (
    <div className="flex flex-wrap gap-2" role="group" aria-label="Which reviews to show">
      {views.map((view) => (
        <button
          key={view.id}
          type="button"
          aria-pressed={value === view.id}
          className={`rounded-full px-3 py-1.5 text-sm ${value === view.id ? "bg-sage font-medium text-forest" : "text-ink hover:bg-paper"}`}
          onClick={() => onChange(view.id)}
        >
          {view.label} <span className="text-muted">{counts[view.id]}</span>
        </button>
      ))}
    </div>
  );
}

export function matchesView(view: ReviewView, showing: boolean, query: string, text: string) {
  if (view === "showing" && !showing) return false;
  if (view === "hidden" && showing) return false;
  const needle = query.trim().toLowerCase();
  if (!needle) return true;
  return text.toLowerCase().includes(needle);
}

export const disclosureClass = "overflow-hidden rounded-3xl border border-line bg-card";
export const summaryClass = "flex cursor-pointer list-none items-center justify-between gap-3 px-5 py-4 [&::-webkit-details-marker]:hidden";
