"use client";

import { ControlButton } from "@/components/admin/control-icons";
import { useEffect, useRef, useState, type ReactNode } from "react";

export function SectionDesk<T extends { id: string; hidden: boolean; type: string }>({
  sections,
  onChange,
  nameFor,
  blurbFor,
  catalog,
  children,
}: {
  sections: T[];
  onChange: (next: T[]) => void;
  nameFor: (section: T) => string;
  blurbFor: (section: T) => string;
  catalog: { type: T["type"]; label: string; once?: boolean; key?: string; taken?: (section: T) => boolean; create: () => T }[];
  children: (section: T, update: (next: T) => void) => ReactNode;
}) {
  function updateAt(id: string, next: T) {
    onChange(sections.map((section) => (section.id === id ? next : section)));
  }

  function move(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= sections.length) return;
    const next = [...sections];
    const current = next[index];
    const other = next[target];
    if (!current || !other) return;
    next[index] = other;
    next[target] = current;
    onChange(next);
  }

  return (
    <div className="grid gap-3">
      {sections.map((section, index) => (
        <details key={section.id} className="rounded-3xl border border-line bg-card" open={index === 0}>
          <summary className="flex cursor-pointer list-none items-center gap-3 px-4 py-3 [&::-webkit-details-marker]:hidden">
            <span className="min-w-0 flex-1">
              <span className="block font-serif text-xl tracking-tight text-forest">{nameFor(section)}</span>
              <span className="block truncate text-xs text-muted">{section.hidden ? "Hidden" : blurbFor(section)}</span>
            </span>
            <span className="flex shrink-0 items-center gap-0.5">
              <ControlButton label="Move up" name="up" disabled={index === 0} onClick={() => move(index, -1)} />
              <ControlButton label="Move down" name="down" disabled={index === sections.length - 1} onClick={() => move(index, 1)} />
              <ControlButton
                label={section.hidden ? "Show" : "Hide"}
                name={section.hidden ? "show" : "hide"}
                onClick={() => updateAt(section.id, { ...section, hidden: !section.hidden })}
              />
              <ControlButton label="Remove" name="remove" onClick={() => onChange(sections.filter((item) => item.id !== section.id))} />
            </span>
          </summary>
          <div className="grid gap-3 border-t border-line px-4 py-4">{children(section, (next) => updateAt(section.id, next))}</div>
        </details>
      ))}
      <AddMenu catalog={catalog} sections={sections} onChange={onChange} />
    </div>
  );
}

function menuLabel(label: string) {
  return label.charAt(0).toUpperCase() + label.slice(1);
}

function AddMenu<T extends { type: string }>({
  catalog,
  sections,
  onChange,
}: {
  catalog: { type: T["type"]; label: string; once?: boolean; key?: string; taken?: (section: T) => boolean; create: () => T }[];
  sections: T[];
  onChange: (next: T[]) => void;
}) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const full = sections.length >= 24;
  const items = [...catalog].sort((a, b) => menuLabel(a.label).localeCompare(menuLabel(b.label), undefined, { sensitivity: "base" }));

  useEffect(() => {
    if (!open) return;
    function away(event: PointerEvent) {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    }
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    document.addEventListener("pointerdown", away);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", away);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={root} className="relative">
      <button
        type="button"
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label="Add a section"
        disabled={full}
        className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-forest text-paper disabled:opacity-40"
        onClick={() => setOpen((value) => !value)}
      >
        <svg viewBox="0 0 24 24" className={`h-5 w-5 ${open ? "rotate-45" : ""}`} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" aria-hidden>
          <path d="M12 5v14M5 12h14" />
        </svg>
      </button>
      {open ? (
        <div role="menu" aria-label="Add a section" className="absolute bottom-12 left-0 z-10 max-h-80 min-w-52 overflow-auto rounded-2xl border border-line bg-card py-1 shadow-lg">
          {items.map((item) => {
            const taken = Boolean(item.once && sections.some((section) => (item.taken ? item.taken(section) : section.type === item.type)));
            const label = menuLabel(item.label);
            return (
              <button
                key={item.key ?? String(item.type)}
                type="button"
                role="menuitem"
                disabled={taken}
                className="block w-full px-3 py-2 text-left text-sm text-forest hover:bg-paper disabled:text-muted"
                onClick={() => {
                  onChange([...sections, item.create()]);
                  setOpen(false);
                }}
              >
                {label}
              </button>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}
