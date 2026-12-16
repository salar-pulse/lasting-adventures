"use client";

import { Tip } from "@/components/admin/tip";
import { primaryButton, searchField } from "@/components/admin/ui";
import type { ReviewPageChoice } from "@/lib/review-page-choices";
import { useState } from "react";

export function ReviewPages({
  id,
  selected,
  pages,
  action,
  note,
}: {
  id: string;
  selected: string[];
  pages: ReviewPageChoice[];
  action: (formData: FormData) => void;
  note: string;
}) {
  const [query, setQuery] = useState("");
  const chosen = new Set(selected);
  const needle = query.trim().toLowerCase();
  const visible = pages.filter((page) => {
    if (chosen.has(page.path)) return true;
    if (!needle) return true;
    return `${page.title} ${page.path} ${page.kind}`.toLowerCase().includes(needle);
  });
  return (
    <form action={action} className="mt-3 grid gap-3 rounded-2xl border border-line bg-paper p-3">
      <input type="hidden" name="id" value={id} />
      <div className="flex flex-wrap items-end justify-between gap-2">
        <p className="text-sm font-medium text-forest">
          Also show on
          <Tip text={note} />
        </p>
        <p className="text-xs text-muted">{selected.length === 0 ? "Homepage only, unless you pick pages" : selected.length === 1 ? "1 other page" : `${selected.length} other pages`}</p>
      </div>
      <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search pages" aria-label="Search pages" className={searchField} />
      <div className="grid max-h-64 gap-1 overflow-auto pr-1">
        {visible.length === 0 ? <p className="text-sm text-muted">No pages match.</p> : null}
        {visible.map((page) => (
          <label key={page.path} className="flex items-start gap-2 rounded-xl px-2 py-1.5 text-sm hover:bg-card">
            <input type="checkbox" name="page" value={page.path} defaultChecked={chosen.has(page.path)} className="mt-1 h-4 w-4 accent-forest" />
            <span className="min-w-0">
              <span className="block text-forest">{page.title}</span>
              <span className="block text-xs text-muted">
                {page.kind} · {page.path}
              </span>
            </span>
          </label>
        ))}
      </div>
      <button type="submit" className={primaryButton}>
        Save pages
      </button>
    </form>
  );
}
