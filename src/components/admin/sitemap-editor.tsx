"use client";

import { saveSitemapAction } from "@/app/admin/actions";
import { Tip } from "@/components/admin/tip";
import { DockSave, primaryButton } from "@/components/admin/ui";
import Link from "next/link";
import { useMemo, useRef, useState } from "react";

type Row = {
  path: string;
  title: string;
  kind: string;
  parentPath: string;
  depth: number;
  included: boolean;
  hidden: boolean;
  locked: boolean;
  href: string | null;
  section?: string;
  sub?: string;
};

type Place = "before" | "after" | "child";

function subtreeEnd(items: Row[], index: number) {
  const depth = items[index].depth;
  let end = index + 1;
  while (end < items.length && items[end].depth > depth) end += 1;
  return end;
}

function moveRow(items: Row[], fromPath: string, targetPath: string, place: Place) {
  if (fromPath === targetPath) return items;
  const from = items.findIndex((row) => row.path === fromPath);
  const target = items.findIndex((row) => row.path === targetPath);
  if (from < 0 || target < 0) return items;
  const fromEnd = subtreeEnd(items, from);
  if (target >= from && target < fromEnd) return items;
  const moving = items[from];
  if (moving.locked) return items;
  const block = items.slice(from, fromEnd);
  const rest = [...items.slice(0, from), ...items.slice(fromEnd)];
  const targetIndex = rest.findIndex((row) => row.path === targetPath);
  if (targetIndex < 0) return items;
  const targetRow = rest[targetIndex];
  const nextPlace = place === "child" && targetRow.locked ? "after" : place;
  let insertAt = targetIndex;
  let parentPath = targetRow.parentPath;
  let depth = targetRow.depth;
  if (nextPlace === "child") {
    insertAt = subtreeEnd(rest, targetIndex);
    parentPath = targetRow.path;
    depth = Math.min(targetRow.depth + 1, 8);
  } else if (nextPlace === "after") {
    insertAt = subtreeEnd(rest, targetIndex);
  }
  const delta = depth - moving.depth;
  const moved = block.map((row, index) => ({
    ...row,
    depth: Math.max(0, row.depth + delta),
    parentPath: index === 0 ? parentPath : row.parentPath,
  }));
  return [...rest.slice(0, insertAt), ...moved, ...rest.slice(insertAt)];
}

export function SitemapEditor({ rows }: { rows: Row[] }) {
  const [items, setItems] = useState(rows);
  const [query, setQuery] = useState("");
  const [kind, setKind] = useState("All");
  const [dragPath, setDragPath] = useState<string | null>(null);
  const dragging = useRef<string | null>(null);
  const [drop, setDrop] = useState<{ path: string; place: Place } | null>(null);
  const dropRef = useRef<{ path: string; place: Place } | null>(null);
  const kinds = ["All", ...Array.from(new Set(rows.map((row) => row.kind))).sort()];
  const needle = query.trim().toLowerCase();
  const filtering = kind !== "All" || needle.length > 0;
  const titles = useMemo(() => new Map(items.map((row) => [row.path, row.title])), [items]);
  const visible = useMemo(
    () =>
      items.filter((row) => {
        if (kind !== "All" && row.kind !== kind) return false;
        if (!needle) return true;
        return `${row.title} ${row.path}`.toLowerCase().includes(needle);
      }),
    [items, kind, needle],
  );

  function toggle(path: string) {
    setItems((current) => current.map((row) => (row.path === path && !row.locked ? { ...row, included: !row.included, hidden: row.included ? row.hidden : false } : row)));
  }

  function finishDrop(targetPath: string) {
    const from = dragging.current;
    const target = dropRef.current;
    if (!from || !target || target.path !== targetPath) return;
    setItems((current) => moveRow(current, from, targetPath, target.place));
    dragging.current = null;
    dropRef.current = null;
    setDragPath(null);
    setDrop(null);
  }

  return (
    <form action={saveSitemapAction} className="pb-24">
      {items.map((row, index) => (
        <span key={row.path}>
          <input type="hidden" name="path" value={row.path} />
          <input type="hidden" name="parent" value={row.parentPath} />
          <input type="hidden" name="order" value={String(index)} />
          {row.locked || row.included ? <input type="hidden" name="include" value={row.path} /> : null}
        </span>
      ))}
      <div className="mb-3 flex flex-wrap items-center gap-2 text-sm">
        <select value={kind} onChange={(event) => setKind(event.target.value)} className="rounded-full border border-line bg-paper px-2 py-1">
          {kinds.map((item) => (
            <option key={item}>{item}</option>
          ))}
        </select>
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search the sitemap"
          className="w-full rounded-full border border-line bg-paper px-2 py-1 sm:w-64"
        />
        <span className="text-muted">
          {items.filter((row) => row.included).length} in the sitemap
          <Tip
            text={
              filtering
                ? "Clear the search to drag pages. Drop on the top or bottom of a row to reorder. Drop in the middle to nest a page underneath."
                : "Drag the handle to move a page. Drop on the top or bottom edge to reorder. Drop in the middle of a row to nest it underneath. Page addresses stay the same."
            }
          />
        </span>
      </div>
      <ul className="overflow-hidden rounded-3xl border border-line bg-card">
        {visible.map((row) => {
          const marker = drop?.path === row.path ? drop.place : null;
          const parentTitle = row.parentPath ? titles.get(row.parentPath) : "";
          return (
            <li
              key={row.path}
              onDragEnd={() => {
                dragging.current = null;
                dropRef.current = null;
                setDragPath(null);
                setDrop(null);
              }}
              onDragOver={(event) => {
                const from = dragging.current;
                if (filtering || !from || from === row.path) return;
                event.preventDefault();
                const rect = event.currentTarget.getBoundingClientRect();
                const offset = event.clientY - rect.top;
                const place: Place = offset < rect.height * 0.28 ? "before" : offset > rect.height * 0.72 ? "after" : "child";
                dropRef.current = { path: row.path, place };
                if (drop?.path !== row.path || drop.place !== place) setDrop({ path: row.path, place });
              }}
              onDrop={(event) => {
                event.preventDefault();
                finishDrop(row.path);
              }}
              className={`border-b border-line last:border-0 ${dragPath === row.path ? "opacity-40" : ""} ${marker === "child" ? "bg-sage" : ""} ${marker === "before" ? "shadow-[inset_0_3px_0_#24543f]" : ""} ${marker === "after" ? "shadow-[inset_0_-3px_0_#24543f]" : ""}`}
            >
              <div className="flex items-center gap-3 px-3 py-2" style={{ paddingLeft: 12 + row.depth * 28 }}>
                <span
                  draggable={!filtering && !row.locked}
                  role="button"
                  aria-label={`Drag ${row.title}`}
                  onDragStart={(event) => {
                    event.dataTransfer.setData("text/plain", row.path);
                    event.dataTransfer.effectAllowed = "move";
                    dragging.current = row.path;
                    setDragPath(row.path);
                  }}
                  className={`select-none text-muted ${row.locked || filtering ? "cursor-default" : "cursor-grab active:cursor-grabbing"}`}
                >
                  ⋮⋮
                </span>
                <input type="checkbox" checked={row.included} disabled={row.locked} onChange={() => toggle(row.path)} aria-label={`Include ${row.title} in the sitemap`} />
                <span className="min-w-0 flex-1">
                  {row.href ? (
                    <Link href={row.href} className="font-serif text-lg text-forest hover:underline" draggable={false}>
                      {row.title}
                    </Link>
                  ) : (
                    <span className="font-serif text-lg text-forest">{row.title}</span>
                  )}
                  <span className="mt-0.5 block text-xs text-muted">
                    {row.path === "/" ? "/" : `${row.path}/`}
                    {row.section && row.sub ? ` · ${row.sub}` : ""}
                    {parentTitle ? ` · Under ${parentTitle}` : ""}
                    {row.hidden ? " · Off the site" : ""}
                    {marker === "child" ? " · Nest under this page" : ""}
                  </span>
                </span>
                <span className="hidden text-xs text-muted sm:inline">{row.kind}</span>
              </div>
            </li>
          );
        })}
      </ul>
      <DockSave always>
        <button type="submit" className={primaryButton}>
          Save sitemap
        </button>
      </DockSave>
    </form>
  );
}
