"use client";

import type { StudioCommand, StudioCommandGroup } from "@/lib/studio-nav";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";

const order: StudioCommandGroup[] = ["Places", "Pages", "Trips", "Posts"];
const cap = 8;

export function openStudioCommand() {
  window.dispatchEvent(new Event("studio-command"));
}

export function useModKey() {
  const [mod, setMod] = useState("Ctrl");
  useEffect(() => {
    setMod(/Mac|iPhone|iPad/.test(navigator.platform) || navigator.userAgent.includes("Mac") ? "⌘" : "Ctrl");
  }, []);
  return mod;
}

export function CommandButton({ compact = false }: { compact?: boolean }) {
  const mod = useModKey();
  if (compact) {
    return (
      <button
        type="button"
        onClick={openStudioCommand}
        className="ml-auto flex min-w-0 flex-1 items-center gap-3 rounded-full border border-line bg-card px-3 py-1.5 text-left text-sm text-muted hover:border-pine"
      >
        <span className="min-w-0 flex-1 truncate">Jump to a page, trip, or post</span>
        <kbd className="shrink-0 rounded-full border border-line bg-paper px-2 py-0.5 text-[11px] text-forest">
          {mod}K
        </kbd>
      </button>
    );
  }
  return (
    <button
      type="button"
      onClick={openStudioCommand}
      className="mt-6 flex w-full max-w-2xl items-center gap-3 rounded-full border border-line bg-card px-4 py-3 text-left text-sm text-muted shadow-[0_1px_0_rgba(23,53,42,0.04)] hover:border-pine"
    >
      <span className="flex-1">Jump to a page, trip, or post</span>
      <kbd className="rounded-full border border-line bg-paper px-2 py-0.5 text-xs text-forest">{mod}K</kbd>
    </button>
  );
}

function rank(item: StudioCommand, needle: string) {
  const label = item.label.toLowerCase();
  const detail = item.detail.toLowerCase();
  if (label.startsWith(needle)) return 0;
  if (label.includes(needle)) return 1;
  if (detail.includes(needle)) return 2;
  return 3;
}

export function CommandPalette({ open, commands, onClose }: { open: boolean; commands: StudioCommand[]; onClose: () => void }) {
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const needle = query.trim().toLowerCase();

  const results = useMemo(() => {
    const source = needle ? commands.filter((item) => rank(item, needle) < 3).sort((a, b) => rank(a, needle) - rank(b, needle) || a.label.localeCompare(b.label)) : commands.filter((item) => item.group === "Places");
    const grouped = order
      .map((group) => {
        const items = source.filter((item) => item.group === group);
        return { group, items: items.slice(0, cap), more: Math.max(0, items.length - cap) };
      })
      .filter((group) => group.items.length > 0);
    return { grouped, flat: grouped.flatMap((group) => group.items) };
  }, [commands, needle]);

  useEffect(() => {
    if (!open) return;
    setQuery("");
    setActive(0);
    const frame = window.requestAnimationFrame(() => input.current?.focus());
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.cancelAnimationFrame(frame);
      document.body.style.overflow = previous;
    };
  }, [open]);

  useEffect(() => {
    setActive(0);
  }, [needle]);

  useEffect(() => {
    const node = list.current?.querySelector<HTMLElement>("[data-active='true']");
    node?.scrollIntoView({ block: "nearest" });
  }, [active, results.flat.length]);

  if (!open) return null;

  function go(href: string) {
    onClose();
    router.push(href);
  }

  function onKeyDown(event: KeyboardEvent) {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActive((index) => Math.min(index + 1, Math.max(results.flat.length - 1, 0)));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActive((index) => Math.max(index - 1, 0));
    } else if (event.key === "Enter" && results.flat[active]) {
      event.preventDefault();
      go(results.flat[active].href);
    } else if (event.key === "Escape") {
      event.preventDefault();
      onClose();
    }
  }

  let cursor = 0;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center px-4 pt-[12vh]">
      <button type="button" aria-label="Close jump" className="absolute inset-0 bg-forest/40" onClick={onClose} />
      <div role="dialog" aria-modal="true" aria-label="Jump" className="relative w-full max-w-xl overflow-hidden rounded-3xl border border-line bg-card shadow-[0_24px_60px_-28px_rgba(23,53,42,0.55)]" onKeyDown={onKeyDown}>
        <div className="border-b border-line p-3">
          <input
            ref={input}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Pages, trips, posts, pictures…"
            className="w-full bg-transparent px-2 py-2 font-serif text-2xl tracking-tight text-forest outline-none placeholder:text-muted/60"
            aria-autocomplete="list"
            aria-controls="studio-command-list"
          />
        </div>
        <div ref={list} id="studio-command-list" role="listbox" className="max-h-[min(24rem,50vh)] overflow-y-auto p-2">
          {results.flat.length === 0 ? (
            <p className="px-3 py-6 text-sm text-muted">Nothing matches. Try a shorter name or an address, such as /yosemite.</p>
          ) : (
            results.grouped.map((group) => (
              <div key={group.group} className="mb-2">
                <p className="px-3 pb-1 pt-2 text-[11px] font-medium uppercase tracking-[0.16em] text-moss">{group.group}</p>
                {group.items.map((item) => {
                  const index = cursor;
                  cursor += 1;
                  const selected = index === active;
                  return (
                    <button
                      key={item.href}
                      type="button"
                      role="option"
                      aria-selected={selected}
                      data-active={selected ? "true" : "false"}
                      onMouseEnter={() => setActive(index)}
                      onClick={() => go(item.href)}
                      className={`flex w-full items-baseline justify-between gap-4 rounded-2xl px-3 py-2 text-left ${selected ? "bg-sage" : "hover:bg-paper"}`}
                    >
                      <span className="min-w-0">
                        <span className="block truncate font-medium text-forest">{item.label}</span>
                        <span className="block truncate text-xs text-muted">{item.detail}</span>
                      </span>
                    </button>
                  );
                })}
                {group.more > 0 ? <p className="px-3 py-1 text-xs text-muted">Keep typing to narrow {group.more} more.</p> : null}
              </div>
            ))
          )}
        </div>
        <p className="border-t border-line px-4 py-2 text-xs text-muted">↑↓ to move · Enter to open · Esc to close</p>
      </div>
    </div>
  );
}
