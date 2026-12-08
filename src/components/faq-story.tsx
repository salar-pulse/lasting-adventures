"use client";

import { Accordion, SectionHeading, SectionNav } from "@/components/controls";
import { Icon } from "@/components/icon";
import { Longform } from "@/components/longform";
import { formatFaqBody } from "@/lib/format-body";
import { formatHubBody } from "@/lib/format-hub";
import { useEffect, useMemo, useRef, useState } from "react";

const beforeYouBook: { test: RegExp; group: RegExp; lane: string; label: string; note: string }[] = [
  { test: /who can go/i, group: /youth/i, lane: "Youth camps", label: "Grade fit", note: "Ages 11–18, grouped by age" },
  { test: /what gear/i, group: /youth/i, lane: "Youth camps", label: "Camp gear", note: "What to pack, and what we lend" },
  { test: /what time and where do we meet/i, group: /youth/i, lane: "Youth camps", label: "Drop-off and pickup", note: "Where to meet, and Friday pickup" },
  { test: /transportation provided/i, group: /youth/i, lane: "Youth camps", label: "Shuttles", note: "Airport rides into the parks" },
  { test: /updates during/i, group: /youth/i, lane: "Youth camps", label: "Updates during camp", note: "Nightly check-ins from the trail" },
  { test: /physically prepared/i, group: /guide/i, lane: "Guide trips", label: "Difficulty", note: "How fit the trip needs you to be" },
  { test: /cancellation/i, group: /guide/i, lane: "Guide trips", label: "Cancellations and date changes", note: "Credit if plans change" },
];

function slug(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

function plain(html: string) {
  return html
    .replace(/<[^>]+>/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&nbsp;/g, " ")
    .replace(/&#8217;|&rsquo;/g, "'")
    .replace(/\s+/g, " ")
    .trim();
}

function escapeRegExp(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function marked(text: string, query: string) {
  const needle = query.trim();
  if (needle.length < 2) return text;
  const parts = text.split(new RegExp(`(${escapeRegExp(needle)})`, "ig"));
  return parts.map((part, index) =>
    part.toLowerCase() === needle.toLowerCase() ? (
      <mark key={index} className="faq-mark">
        {part}
      </mark>
    ) : (
      part
    ),
  );
}

function markedHtml(html: string, query: string) {
  const needle = query.trim();
  if (needle.length < 2) return html;
  const re = new RegExp(escapeRegExp(needle), "ig");
  return html.replace(/>([^<]+)</g, (_, text: string) => `>${text.replace(re, (match) => `<mark class="faq-mark">${match}</mark>`)}<`);
}

function snippet(html: string, query: string) {
  const text = plain(html);
  const at = text.toLowerCase().indexOf(query.trim().toLowerCase());
  if (at < 0) return "";
  const start = Math.max(0, at - 42);
  const end = Math.min(text.length, at + query.trim().length + 72);
  return `${start > 0 ? "…" : ""}${text.slice(start, end)}${end < text.length ? "…" : ""}`;
}

export function FaqStory({ html }: { html: string }) {
  const formatted = useMemo(() => formatFaqBody(html), [html]);
  const [query, setQuery] = useState("");
  const [openIds, setOpenIds] = useState<Set<string>>(() => new Set());
  const [highlightId, setHighlightId] = useState("");
  const [jumpToken, setJumpToken] = useState(0);
  const jump = useRef("");
  const needle = query.trim();

  const pins = beforeYouBook.flatMap((pin) => {
    const group = formatted.groups.find((item) => pin.group.test(item.title));
    const question = group?.items.find((item) => pin.test.test(item.question));
    if (!group || !question) return [];
    return [{ id: `${group.id}-${slug(question.question)}`, lane: pin.lane, label: pin.label, note: pin.note }];
  });

  const groups = formatted.groups
    .map((group) => ({
      ...group,
      items: group.items.filter((item) => {
        if (needle.length < 2) return true;
        const haystack = `${item.question} ${plain(item.answer)}`.toLowerCase();
        return haystack.includes(needle.toLowerCase());
      }),
    }))
    .filter((group) => group.items.length > 0);

  const matchCount = groups.reduce((sum, group) => sum + group.items.length, 0);

  function reveal(id: string, keepQuery = false) {
    jump.current = id;
    setJumpToken((value) => value + 1);
    if (!keepQuery) setQuery("");
    setHighlightId(id);
    setOpenIds((prev) => {
      const next = new Set(prev);
      next.add(id);
      return next;
    });
    const url = `${window.location.pathname}${window.location.search}#${id}`;
    window.history.replaceState(null, "", url);
  }

  function toggle(id: string, open: boolean) {
    setOpenIds((prev) => {
      if (prev.has(id) === open) return prev;
      const next = new Set(prev);
      if (open) next.add(id);
      else next.delete(id);
      return next;
    });
    setHighlightId((current) => (open ? id : current === id ? "" : current));
  }

  useEffect(() => {
    const id = window.location.hash.replace(/^#/, "");
    if (!id) return;
    jump.current = id;
    setJumpToken((value) => value + 1);
    setHighlightId(id);
    setOpenIds((prev) => {
      const next = new Set(prev);
      next.add(id);
      return next;
    });
  }, []);

  useEffect(() => {
    const id = jump.current;
    if (!id) return;
    const el = document.getElementById(id);
    if (!el) return;
    jump.current = "";
    el.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [jumpToken, needle]);

  return (
    <div>
      <div
        onClick={(event) => {
          const link = (event.target as HTMLElement).closest("a[href^='#']");
          if (link && needle.length >= 2) setQuery("");
        }}
      >
        <SectionNav
          items={formatted.groups.map((group) => ({ href: `#${group.id}`, label: group.title, icon: "question" as const }))}
        />
      </div>
      <form
        role="search"
        className="mt-6"
        onSubmit={(event) => {
          event.preventDefault();
          const first = groups[0]?.items[0];
          const group = groups[0];
          if (group && first) reveal(`${group.id}-${slug(first.question)}`, true);
        }}
      >
        <label className="block">
          <span className="sr-only">Search questions</span>
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search questions"
            className="w-full rounded-full border border-line bg-card px-4 py-2.5 text-sm text-ink outline-none placeholder:text-muted focus:border-pine"
          />
        </label>
        {needle.length >= 2 ? (
          <p className="mt-2 text-sm text-muted" aria-live="polite">
            {matchCount === 0 ? `No questions match “${needle}”.` : `${matchCount} question${matchCount === 1 ? "" : "s"}`}
          </p>
        ) : null}
      </form>
      {pins.length > 0 && needle.length < 2 ? (
        <section className="mt-6 overflow-hidden rounded-3xl border border-line bg-card" aria-labelledby="before-you-book">
          <div className="px-5 pb-4 pt-5">
            <h2 id="before-you-book" className="font-serif text-2xl tracking-tight text-forest">
              Before you book
            </h2>
            <p className="mt-1 max-w-xl text-sm leading-relaxed text-muted">The answers families and guests open first. Each one jumps straight to that question.</p>
          </div>
          <div className="grid border-t border-line md:grid-cols-2">
            {["Youth camps", "Guide trips"].map((lane) => (
              <div key={lane} className={`px-3 py-3 md:border-r md:border-line md:last:border-r-0 ${lane === "Guide trips" ? "bg-sage/40" : ""}`}>
                <p className="px-2 pb-1 text-xs font-semibold uppercase tracking-[0.14em] text-moss">{lane}</p>
                <div className="grid">
                  {pins
                    .filter((pin) => pin.lane === lane)
                    .map((pin) => {
                      const selected = highlightId === pin.id;
                      return (
                        <button
                          key={pin.id}
                          type="button"
                          onClick={() => reveal(pin.id)}
                          className={`flex items-center justify-between gap-3 rounded-2xl px-3 py-2.5 text-left ${
                            selected ? "bg-gold text-ink" : "text-ink hover:bg-sage"
                          }`}
                        >
                          <span className="min-w-0">
                            <span className="block text-sm font-semibold">{pin.label}</span>
                            <span className={`mt-0.5 block text-xs leading-snug ${selected ? "text-ink/70" : "text-muted"}`}>{pin.note}</span>
                          </span>
                          <Icon name="chevron-right" className={`h-4 w-4 shrink-0 ${selected ? "text-ink" : "text-moss"}`} />
                        </button>
                      );
                    })}
                </div>
              </div>
            ))}
          </div>
        </section>
      ) : null}
      {formatted.intro && needle.length < 2 ? <Longform html={formatHubBody(formatted.intro)} /> : null}
      {groups.map((group) => (
        <div key={group.id}>
          <SectionHeading id={group.id} icon="question" ruled={false}>
            {group.title}
          </SectionHeading>
          <Accordion
            variant="faq"
            openIds={openIds}
            highlightId={highlightId}
            onToggle={toggle}
            items={group.items.map((item) => {
              const id = `${group.id}-${slug(item.question)}`;
              const inQuestion = needle.length >= 2 && item.question.toLowerCase().includes(needle.toLowerCase());
              const answerHit = needle.length >= 2 && !inQuestion ? snippet(item.answer, needle) : "";
              return {
                id,
                title: marked(item.question, needle),
                meta: answerHit ? marked(answerHit, needle) : undefined,
                body: <Longform html={markedHtml(item.answer, needle)} />,
              };
            })}
          />
        </div>
      ))}
    </div>
  );
}
