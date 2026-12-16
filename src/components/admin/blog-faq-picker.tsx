"use client";

import { fieldClass, secondaryButton } from "@/components/admin/ui";
import { resolveSiteFaq, type ChosenFaq, type SiteFaq } from "@/lib/site-faqs";
import { useMemo, useState, type ReactNode } from "react";

export function BlogFaqPicker({
  catalog,
  items,
  onChange,
  answerEditor,
}: {
  catalog: SiteFaq[];
  items: ChosenFaq[];
  onChange: (items: ChosenFaq[]) => void;
  answerEditor?: (item: ChosenFaq, index: number, update: (answer: string) => void) => ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const taken = new Set(items.map((item) => item.catalogId).filter(Boolean));
  const needle = query.trim().toLowerCase();
  const groups = useMemo(() => {
    const order: string[] = [];
    const byGroup = new Map<string, SiteFaq[]>();
    for (const entry of catalog) {
      if (needle && !`${entry.group} ${entry.question}`.toLowerCase().includes(needle)) continue;
      const list = byGroup.get(entry.group);
      if (list) list.push(entry);
      else {
        order.push(entry.group);
        byGroup.set(entry.group, [entry]);
      }
    }
    return order.map((group) => ({ group, items: byGroup.get(group) ?? [] }));
  }, [catalog, needle]);

  function updateAt(index: number, patch: Partial<ChosenFaq>) {
    onChange(items.map((item, itemIndex) => (itemIndex === index ? { ...item, ...patch } : item)));
  }

  return (
    <div className="grid gap-3">
      {items.map((item, index) => {
        const shown = resolveSiteFaq(item, catalog);
        const preview = shown.answer.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
        return (
        <div key={`${item.catalogId ?? "custom"}-${index}`} className="grid gap-2 rounded-2xl border border-line p-3">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-sm font-medium text-forest">{shown.question || "New question"}</p>
              <p className="text-xs text-muted">{item.catalogId ? "From the FAQ list" : "Only on this post"}</p>
              {item.catalogId && preview ? <p className="mt-1 line-clamp-2 text-xs text-muted">{preview}</p> : null}
            </div>
            <button type="button" className="shrink-0 text-sm text-clay" onClick={() => onChange(items.filter((_, itemIndex) => itemIndex !== index))}>
              Remove
            </button>
          </div>
          {item.catalogId ? null : (
            <>
              <input value={item.question} onChange={(event) => updateAt(index, { question: event.target.value })} placeholder="Question" className={fieldClass} />
              {answerEditor ? (
                answerEditor(item, index, (answer) => updateAt(index, { answer }))
              ) : (
                <textarea value={item.answer} onChange={(event) => updateAt(index, { answer: event.target.value })} rows={3} placeholder="Answer" className={fieldClass} />
              )}
            </>
          )}
        </div>
        );
      })}
      <div className="flex flex-wrap gap-2">
        <button type="button" className={secondaryButton} onClick={() => setOpen((value) => !value)}>
          {open ? "Close the list" : "Add from the FAQ list"}
        </button>
        <button type="button" className={secondaryButton} onClick={() => onChange([...items, { question: "", answer: "" }])}>
          New question for this post
        </button>
      </div>
      {open ? (
        <div className="grid max-h-80 gap-3 overflow-y-auto rounded-2xl border border-line bg-paper p-3">
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search questions" className={fieldClass} />
          {groups.length === 0 ? <p className="text-sm text-muted">Nothing in the FAQ list matches.</p> : null}
          {groups.map((group) => (
            <div key={group.group} className="grid gap-1">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-moss">{group.group}</p>
              {group.items.map((entry) => {
                const used = taken.has(entry.id);
                return (
                  <button
                    key={entry.id}
                    type="button"
                    disabled={used}
                    className="rounded-xl px-2 py-1.5 text-left text-sm text-forest hover:bg-card disabled:text-muted"
                    onClick={() => {
                      onChange([...items, { catalogId: entry.id, question: entry.question, answer: entry.answer }]);
                      setOpen(false);
                      setQuery("");
                    }}
                  >
                    {entry.question}
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
}
