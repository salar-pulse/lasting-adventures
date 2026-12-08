"use client";

import { saveNoteAction } from "@/app/design-review/actions";
import type { ReviewComment, ReviewItem, ReviewKind } from "@/lib/design-review-types";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";

const groups: { kind: ReviewKind; title: string }[] = [
  { kind: "template", title: "Pages" },
  { kind: "component", title: "Pieces" },
];

export function DesignReviewBoard({ siteLabel, items }: { siteLabel: string; items: ReviewItem[] }) {
  const router = useRouter();
  const params = useSearchParams();
  const requested = params.get("page");
  const selected = items.find((item) => item.id === requested) ?? items[0];
  const index = selected ? items.findIndex((item) => item.id === selected.id) : 0;

  function open(id: string) {
    router.replace(`/design-review/?page=${id}`, { scroll: false });
  }

  if (!selected) return null;
  const previous = index > 0 ? items[index - 1] : null;
  const next = index < items.length - 1 ? items[index + 1] : null;

  return (
    <div className="min-h-screen bg-paper text-ink">
      <div className="border-b border-line bg-card px-4 py-5 lg:px-6">
        <p className="text-sm text-moss">{siteLabel}</p>
        <h1 className="mt-1 font-serif text-3xl tracking-tight text-forest sm:text-4xl">Design review</h1>
        <p className="mt-2 max-w-2xl text-muted">Choose a page, look at it in the window, then write what you would change.</p>
      </div>

      <div className="lg:grid lg:grid-cols-[240px_minmax(0,1fr)]">
        <nav className="border-b border-line bg-card px-4 py-4 lg:sticky lg:top-0 lg:h-screen lg:overflow-auto lg:border-b-0 lg:border-r lg:px-3 lg:py-6" aria-label="Pages">
          <label className="block text-sm font-semibold text-forest lg:hidden">
            Page
            <select
              value={selected.id}
              onChange={(event) => open(event.target.value)}
              className="mt-1 w-full rounded-xl border border-line bg-paper px-3 py-2 text-sm outline-none focus:border-pine"
            >
              {groups.map((group) => {
                const rows = items.filter((item) => item.kind === group.kind);
                if (rows.length === 0) return null;
                return (
                  <optgroup key={group.kind} label={group.title}>
                    {rows.map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.name}
                      </option>
                    ))}
                  </optgroup>
                );
              })}
            </select>
          </label>
          <div className="hidden lg:block">
            {groups.map((group) => {
              const rows = items.filter((item) => item.kind === group.kind);
              if (rows.length === 0) return null;
              return (
                <div key={group.kind} className="mb-6">
                  <p className="px-3 text-xs font-semibold uppercase tracking-[0.14em] text-moss">{group.title}</p>
                  <ul className="mt-2 grid gap-1">
                    {rows.map((item) => {
                      const current = item.id === selected.id;
                      const noted = item.client.some((note) => note.body.trim()) || item.team.some((note) => note.body.trim());
                      return (
                        <li key={item.id}>
                          <button
                            type="button"
                            onClick={() => open(item.id)}
                            aria-current={current ? "page" : undefined}
                            className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-sm ${current ? "bg-forest text-paper" : "text-forest hover:bg-sage"}`}
                          >
                            <span>{item.name}</span>
                            {noted ? <span className={`h-2 w-2 rounded-full ${current ? "bg-gold" : "bg-pine"}`} aria-label="Has notes" /> : null}
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              );
            })}
          </div>
        </nav>

        <main className="px-4 py-6 lg:px-8 lg:py-8">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="font-serif text-3xl tracking-tight text-forest">{selected.name}</h2>
              <p className="mt-1 text-muted">{selected.summary}</p>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                disabled={!previous}
                onClick={() => previous && open(previous.id)}
                className="rounded-full border border-line px-4 py-2 text-sm font-semibold text-forest disabled:opacity-40"
              >
                Previous
              </button>
              <button
                type="button"
                disabled={!next}
                onClick={() => next && open(next.id)}
                className="rounded-full border border-line px-4 py-2 text-sm font-semibold text-forest disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </div>

          <div className="mt-5 grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_300px] lg:items-stretch">
            <div className="overflow-hidden rounded-2xl border border-line bg-card shadow-[0_16px_40px_-28px_rgba(23,53,42,0.7)]">
              <div className="flex items-center justify-between gap-3 border-b border-line bg-paper px-4 py-2">
                <p className="truncate text-sm text-muted">{selected.href}</p>
                <a
                  href={selected.href}
                  rel="nofollow noopener noreferrer"
                  target="_blank"
                  className="shrink-0 text-sm font-semibold text-forest underline decoration-gold underline-offset-4"
                >
                  Full screen
                </a>
              </div>
              <iframe key={selected.href} title={selected.name} src={selected.href} className="h-[68vh] w-full bg-white" />
            </div>

            <div className="flex flex-col gap-4 lg:h-full">
              <NoteBox key={`${selected.id}-client`} itemId={selected.id} column="client" label="Your feedback" initial={textOf(selected.client)} />
              <NoteBox key={`${selected.id}-team`} itemId={selected.id} column="team" label="Our reply" initial={textOf(selected.team)} />
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}

function textOf(notes: ReviewComment[]) {
  return notes.map((note) => note.body).join("\n\n");
}

function NoteBox({
  itemId,
  column,
  label,
  initial,
}: {
  itemId: string;
  column: "client" | "team";
  label: string;
  initial: string;
}) {
  const [value, setValue] = useState(initial);
  const [status, setStatus] = useState("");
  const saved = useRef(initial);
  const field = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (document.activeElement === field.current) return;
    if (value !== saved.current) return;
    setValue(initial);
    saved.current = initial;
  }, [initial, value]);

  async function commit() {
    const next = field.current?.value ?? value;
    if (next.trim() === saved.current.trim()) return;
    setValue(next);
    setStatus("Saving…");
    const result = await saveNoteAction(itemId, column, next);
    if (result.error) {
      setStatus(result.error);
      return;
    }
    saved.current = next.trim();
    setStatus("Saved");
  }

  return (
    <div className={`flex min-h-0 flex-1 flex-col rounded-2xl border border-line p-4 ${column === "team" ? "bg-sage/50" : "bg-card"}`}>
      <label className="flex min-h-0 flex-1 flex-col">
        <span className="text-sm font-semibold text-forest">{label}</span>
        <textarea
          ref={field}
          value={value}
          rows={6}
          onChange={(event) => {
            setValue(event.target.value);
            setStatus("");
          }}
          onBlur={() => void commit()}
          className="mt-2 min-h-28 w-full flex-1 resize-none rounded-xl border border-line bg-paper px-3 py-2 text-sm leading-relaxed outline-none focus:border-pine"
        />
      </label>
      <button type="button" onClick={() => void commit()} className="mt-2 text-sm font-semibold text-forest underline decoration-gold underline-offset-4">
        Save
      </button>
      <span className="ml-3 text-xs text-muted">{status}</span>
    </div>
  );
}
