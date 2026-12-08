"use client";

import { PageActions } from "@/components/admin/page-actions";
import { choiceClass, filterLabel, panelClass, searchField } from "@/components/admin/ui";
import { publicPath, studioEditHref } from "@/lib/studio-nav";
import Link from "next/link";
import { useMemo, useState, type ReactNode } from "react";

type Row = {
  path: string;
  title: string;
  kind: string;
  parent: string;
  removed: boolean;
  created: boolean;
  inSitemap: boolean;
};

type SectionItem = {
  path: string;
  title: string;
  kind: string;
  depth: number;
  removed: boolean;
  created: boolean;
};

type Section = {
  id: string;
  label: string;
  items: SectionItem[];
};

export function PageBrowser({ rows, sections }: { rows: Row[]; sections: Section[] }) {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<"published" | "removed" | "all">("published");
  const [section, setSection] = useState<"site" | "journal" | "all">("site");
  const [view, setView] = useState<"sections" | "list">("sections");
  const needle = query.trim().toLowerCase();
  const journalCount = rows.filter((row) => isJournal(row.path)).length;
  const siteCount = rows.length - journalCount;

  const matches = useMemo(() => {
    return (item: { path: string; title: string; kind: string; removed: boolean; parent?: string }) => {
      const journal = isJournal(item.path);
      if (section === "journal" && !journal) return false;
      if (section === "site" && journal) return false;
      if (status === "published" && item.removed) return false;
      if (status === "removed" && !item.removed) return false;
      if (!needle) return true;
      return `${item.title} ${item.path} ${item.kind} ${item.parent ?? ""}`.toLowerCase().includes(needle);
    };
  }, [needle, section, status]);

  const visible = rows.filter((row) => matches(row));
  const visibleSections = sections
    .map((group) => ({ ...group, items: group.items.filter((item) => matches(item)) }))
    .filter((group) => group.items.length > 0);
  const shown = view === "sections" ? visibleSections.reduce((count, group) => count + group.items.length, 0) : visible.length;

  return (
    <div className="grid items-start gap-5 md:grid-cols-[16rem_minmax(0,1fr)]">
      <aside className={`${panelClass} md:sticky md:top-4 lg:top-16`}>
        <section className="border-b border-line p-4">
          <h2 className={filterLabel}>Find</h2>
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search by name or address"
            className={searchField}
          />
        </section>
        <section className="border-b border-line p-4">
          <h2 className={filterLabel}>Show</h2>
          <Choice active={section === "site"} onClick={() => setSection("site")}>
            Site pages ({siteCount})
          </Choice>
          <Choice active={section === "journal"} onClick={() => setSection("journal")}>
            Blog ({journalCount})
          </Choice>
          <Choice active={section === "all"} onClick={() => setSection("all")}>
            Everything ({rows.length})
          </Choice>
        </section>
        <section className="p-4">
          <h2 className={filterLabel}>Status</h2>
          <Choice active={status === "published"} onClick={() => setStatus("published")}>
            On the site
          </Choice>
          <Choice active={status === "removed"} onClick={() => setStatus("removed")}>
            Hidden
          </Choice>
          <Choice active={status === "all"} onClick={() => setStatus("all")}>
            Both
          </Choice>
        </section>
      </aside>
      <div>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-muted">
            {shown} {shown === 1 ? "page" : "pages"}
          </p>
          <div className="inline-flex rounded-full border border-line bg-card p-1 text-sm">
            <button type="button" onClick={() => setView("sections")} className={viewTab(view === "sections")}>
              By section
            </button>
            <button type="button" onClick={() => setView("list")} className={viewTab(view === "list")}>
              A to Z
            </button>
          </div>
        </div>
        {shown === 0 ? (
          <p className={`${panelClass} px-5 py-8 text-sm text-muted`}>Nothing matches. Try another filter or a shorter search.</p>
        ) : view === "sections" ? (
          <div className="grid gap-4">
            {visibleSections.map((group) => (
              <section key={group.id} className={panelClass}>
                <h2 className="px-5 pt-4 font-serif text-2xl tracking-tight text-forest">{group.label}</h2>
                <ul className="divide-y divide-line">
                  {group.items.map((item) => (
                    <PageLine key={item.path} item={item} depth={item.depth} />
                  ))}
                </ul>
              </section>
            ))}
          </div>
        ) : (
          <ul className={`${panelClass} divide-y divide-line`}>
            {visible.map((row) => (
              <PageLine key={row.path} item={row} parent={row.parent && row.parent !== "—" ? row.parent : ""} />
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

function PageLine({
  item,
  depth = 0,
  parent = "",
}: {
  item: { path: string; title: string; kind: string; removed: boolean; created: boolean };
  depth?: number;
  parent?: string;
}) {
  const editHref = studioEditHref(item.path);
  const viewHref = publicPath(item.path);
  return (
    <li className="flex items-start justify-between gap-4 py-4 pr-5" style={{ paddingLeft: `${1.25 + depth}rem` }}>
      <div className="min-w-0">
        <Link href={editHref} className="font-serif text-xl tracking-tight text-forest hover:underline">
          {item.title}
        </Link>
        <p className="mt-1 text-sm text-muted">
          {item.kind} · {viewHref}
          {parent ? ` · ${parent}` : ""}
        </p>
        <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
          <Link href={viewHref} className="text-pine underline-offset-2 hover:underline">
            View on site
          </Link>
          {item.path === "/" ? null : <PageActions path={item.path} created={item.created} removed={item.removed} returnTo="/admin/pages/" link />}
        </div>
      </div>
      <Status on={!item.removed} onLabel="On the site" offLabel="Hidden" />
    </li>
  );
}

function viewTab(active: boolean) {
  return `rounded-full px-3 py-1 ${active ? "bg-forest font-medium text-paper" : "text-muted hover:text-ink"}`;
}

function isJournal(path: string) {
  return path === "/blog" || path.startsWith("/blog/");
}

function Choice({ active, onClick, children }: { active: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button type="button" onClick={onClick} className={choiceClass(active)}>
      {children}
    </button>
  );
}

export function Status({ on, onLabel, offLabel }: { on: boolean; onLabel: string; offLabel: string }) {
  return (
    <span className={`mt-1 inline-flex shrink-0 rounded-full px-2.5 py-1 text-xs ${on ? "bg-sage text-pine" : "bg-paper text-muted"}`}>
      {on ? onLabel : offLabel}
    </span>
  );
}
