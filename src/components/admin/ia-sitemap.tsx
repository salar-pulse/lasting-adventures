"use client";

import { saveIaAssignAction } from "@/app/admin/actions";
import type { IaNodePages, IaPageRef, IaResolved, IaResolvedSection } from "@/lib/ia-types";
import Link from "next/link";
import { useMemo, useState } from "react";

const KIND_ORDER = ["home", "hub", "collection", "landmark", "trip", "page", "article", "search"] as const;
const KIND_LABEL: Record<string, string> = {
  home: "Home",
  hub: "Hub pages",
  collection: "Category pages",
  landmark: "Landmark pages",
  trip: "Trip pages",
  page: "Pages",
  article: "Articles",
  search: "Search",
};

function kindsSummary(list: IaPageRef[]) {
  const counts: Record<string, number> = {};
  for (const page of list) counts[page.kind] = (counts[page.kind] ?? 0) + 1;
  return KIND_ORDER.filter((kind) => counts[kind])
    .map((kind) => {
      const n = counts[kind];
      const label = KIND_LABEL[kind] ?? kind;
      return `${n} ${label.replace(/ pages?$/i, n === 1 ? " page" : " pages").replace(/s$/, n === 1 ? "" : "s")}`;
    })
    .join(" · ");
}

function groupByKind(list: IaPageRef[]) {
  const groups: { kind: string; label: string; pages: IaPageRef[] }[] = [];
  for (const kind of KIND_ORDER) {
    const pages = list.filter((page) => page.kind === kind);
    if (pages.length) groups.push({ kind, label: KIND_LABEL[kind] ?? kind, pages });
  }
  return groups;
}

export function IaSitemapMap({
  model,
  initialSection,
  initialSub,
}: {
  model: IaResolved;
  initialSection?: string;
  initialSub?: string;
}) {
  const [section, setSection] = useState(initialSection || "home");
  const [sub, setSub] = useState(initialSub || "Home");
  const [movePath, setMovePath] = useState<string | null>(null);

  const selectedNode: IaNodePages | null = useMemo(() => {
    if (section === "home") return null;
    const bucket = section === "util" ? model.util : model.main.find((item) => item.id === section);
    return bucket?.nodes.find((node) => node.sub === sub) ?? null;
  }, [model, section, sub]);

  const selectedPages = section === "home" ? (model.home ? [model.home] : []) : selectedNode?.pages ?? [];

  function select(nextSection: string, nextSub: string) {
    setSection(nextSection);
    setSub(nextSub);
    setMovePath(null);
  }

  const totals = model.totals;
  const barParts = model.main.map((col) => ({ id: col.id, count: col.count, name: col.name }));

  return (
    <div className="ia-map space-y-6">
      <style>{`
        .ia-map { --ia-trips:#1d6b52; --ia-dest:#27608f; --ia-youth:#a35c12; --ia-plan:#66498f; --ia-about:#933f3f; --ia-util:#586461; --ia-programs:#1d6b52; --ia-support:#a35c12; --ia-journal:#27608f; --ia-contact:#66498f; --ia-warn:#9a5a00; --ia-warn-bg:#fbefd6; }
        .ia-bar { display:flex; height:22px; border-radius:4px; overflow:hidden; background:#e7eae6; }
        .ia-bar i { display:block; height:100%; min-width:3px; border-right:2px solid #f1f3f0; }
        .ia-grid { display:grid; grid-template-columns:repeat(5,minmax(0,1fr)); gap:12px; border-top:1px solid #d5dad5; padding-top:14px; }
        .ia-col { background:#fff; border:1px solid #d5dad5; border-top:4px solid var(--c); border-radius:6px; display:flex; flex-direction:column; min-width:0; }
        .ia-sub { all:unset; box-sizing:border-box; cursor:pointer; display:grid; grid-template-columns:minmax(0,1fr) auto; gap:2px 8px; padding:8px; border-radius:5px; border:1px solid transparent; width:100%; }
        .ia-sub:hover { background:#e7eae6; }
        .ia-sub[aria-pressed="true"] { background:#e7eae6; border-color:var(--c); }
        .ia-sub.filter { border:1px dashed #d5dad5; }
        .ia-chip { display:inline-block; font-size:11.5px; font-weight:600; padding:1px 6px; border-radius:3px; background:var(--ia-warn-bg); color:var(--ia-warn); }
        .ia-panel { background:#fff; border:1px solid #d5dad5; border-left:4px solid var(--c,#d5dad5); border-radius:6px; padding:18px; }
        @media (max-width:1020px){ .ia-grid{grid-template-columns:repeat(2,minmax(0,1fr));} }
        @media (max-width:600px){ .ia-grid{grid-template-columns:1fr;} }
      `}</style>

      <div className="flex flex-wrap gap-x-7 gap-y-2 text-sm text-muted">
        <div className="flex items-baseline gap-2">
          <b className="font-serif text-2xl text-ink">{totals.pages}</b>
          <span>live pages in the IA</span>
        </div>
        {model.main.map((col) => (
          <div key={col.id} className="flex items-baseline gap-2">
            <b className="font-serif text-xl text-ink">{col.count}</b>
            <span>{col.name}</span>
          </div>
        ))}
      </div>

      <div>
        <div className="ia-bar" role="img" aria-label="Share of pages by section">
          {barParts.map((part) => (
            <i
              key={part.id}
              title={`${part.name}: ${part.count}`}
              style={{
                width: `${Math.max(3, (part.count / Math.max(1, totals.pages)) * 100)}%`,
                background: `var(--ia-${part.id})`,
              }}
            />
          ))}
        </div>
        <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted">
          {barParts.map((part) => (
            <span key={part.id} className="inline-flex items-center gap-1.5">
              <i className="inline-block h-2.5 w-2.5 rounded-sm" style={{ background: `var(--ia-${part.id})` }} />
              <b className="font-medium text-ink">{part.count}</b> {part.name}
            </span>
          ))}
        </div>
      </div>

      <div className="flex flex-col gap-0">
        <div className="flex justify-center">
          <button
            type="button"
            className="flex items-baseline gap-3 rounded-md bg-ink px-4 py-2 text-sm font-semibold text-paper"
            onClick={() => select("home", "Home")}
            aria-pressed={section === "home"}
          >
            Home <span className="num opacity-75 font-medium">{model.home ? "1 page" : "0 pages"}</span>
          </button>
        </div>
        <div className="mx-auto h-3.5 w-0 border-l border-line" />
        <div className="ia-grid">
          {model.main.map((col) => (
            <SectionColumn key={col.id} section={col} activeSection={section} activeSub={sub} onSelect={select} />
          ))}
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <SectionColumn section={model.util} activeSection={section} activeSub={sub} onSelect={select} wide />
      </div>

      <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted">
        <span>Solid border: menu item</span>
        <span>Dashed: filter bucket (no menu label)</span>
        <span>
          <span className="ia-chip">new page</span> planned, no URL yet
        </span>
      </div>

      <div className="ia-panel space-y-3" style={{ ["--c" as string]: section === "home" ? "var(--ink, #1b2321)" : `var(--ia-${section})` }}>
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h3 className="font-serif text-xl text-ink">
              {section === "home" ? "Home" : `${selectedNode ? (section === "util" ? model.util.name : model.main.find((c) => c.id === section)?.name) : ""} · ${sub}`}
            </h3>
            <p className="text-sm text-muted">
              {section === "home"
                ? "Site homepage"
                : selectedNode?.planned && !selectedPages.length
                  ? "No existing URL maps here. This is new content for the build."
                  : kindsSummary(selectedPages) || "No pages"}
            </p>
          </div>
          <span className="font-serif text-2xl font-bold text-ink">{selectedPages.length}</span>
        </div>

        {movePath ? (
          <MoveForm
            path={movePath}
            defaultTarget={`${section === "home" ? "trips" : section}::${sub === "Home" ? "Backpacking" : sub}`}
            options={[...model.main, model.util].flatMap((col) =>
              col.nodes.map((node) => ({
                value: `${col.id}::${node.sub}`,
                label: `${col.name} · ${node.label}`,
              })),
            )}
            onCancel={() => setMovePath(null)}
          />
        ) : null}

        {selectedNode?.planned && !selectedPages.length ? (
          <p className="text-sm text-muted">
            <span className="ia-chip">new page</span> Planned for the build — create it under Pages when ready.
          </p>
        ) : null}

        {groupByKind(selectedPages).map((group) => (
          <div key={group.kind}>
            <h4 className="text-[11px] font-semibold uppercase tracking-[0.07em] text-muted">
              {group.label} · {group.pages.length}
            </h4>
            <ul className="mt-1">
              {group.pages.map((page) => (
                <li key={page.path} className="grid gap-0.5 border-t border-line py-2 first:border-0">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <span className="font-medium text-ink">{page.title}</span>
                    <span className="flex gap-2 text-xs">
                      {page.href ? (
                        <Link href={page.href} className="text-forest underline-offset-2 hover:underline">
                          Edit
                        </Link>
                      ) : null}
                      {page.path !== "/" && page.path !== "/trip-finder" ? (
                        <button type="button" className="text-muted hover:text-ink" onClick={() => setMovePath(page.path)}>
                          Move
                        </button>
                      ) : null}
                    </span>
                  </div>
                  <a href={page.path === "/" ? "/" : `${page.path}/`} className="font-mono text-xs text-muted hover:underline" target="_blank" rel="noreferrer">
                    {page.path === "/" ? "/" : `${page.path}/`}
                  </a>
                  {!page.included ? <span className="text-xs text-amber-800">Off the XML sitemap</span> : null}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}

function SectionColumn({
  section,
  activeSection,
  activeSub,
  onSelect,
  wide,
}: {
  section: IaResolvedSection;
  activeSection: string;
  activeSub: string;
  onSelect: (section: string, sub: string) => void;
  wide?: boolean;
}) {
  const menu = section.nodes.filter((node) => !node.filter);
  const filters = section.nodes.filter((node) => node.filter);
  return (
    <div className={`ia-col ${wide ? "" : ""}`} style={{ ["--c" as string]: `var(--ia-${section.id})` }}>
      <div className="flex items-start justify-between gap-2 border-b border-line px-3 py-3">
        <div>
          <h3 className="font-serif text-base font-bold" style={{ color: `var(--ia-${section.id})` }}>
            {section.name}
          </h3>
          {section.tag ? <small className="mt-0.5 block text-xs text-muted">{section.tag}</small> : null}
        </div>
        <span className="font-serif text-2xl font-bold leading-none">{section.count}</span>
      </div>
      <div className={`flex flex-col p-1.5 ${wide ? "sm:flex-row sm:flex-wrap" : ""}`}>
        {menu.map((node) => (
          <NodeButton key={node.sub} node={node} active={activeSection === section.id && activeSub === node.sub} onSelect={() => onSelect(section.id, node.sub)} wide={wide} />
        ))}
        {filters.length ? <p className="px-2 pb-1 pt-2.5 text-[11px] font-semibold uppercase tracking-[0.07em] text-muted">Also by filter</p> : null}
        {filters.map((node) => (
          <NodeButton key={node.sub} node={node} active={activeSection === section.id && activeSub === node.sub} onSelect={() => onSelect(section.id, node.sub)} filter wide={wide} />
        ))}
      </div>
    </div>
  );
}

function NodeButton({
  node,
  active,
  onSelect,
  filter,
  wide,
}: {
  node: IaNodePages;
  active: boolean;
  onSelect: () => void;
  filter?: boolean;
  wide?: boolean;
}) {
  return (
    <button
      type="button"
      className={`ia-sub ${filter ? "filter" : ""} ${wide ? "sm:flex-1 sm:basis-44" : ""}`}
      style={{ ["--c" as string]: `var(--ia-${node.section})` }}
      aria-pressed={active}
      onClick={onSelect}
    >
      <span className={`n overflow-wrap-anywhere ${filter ? "font-medium" : "font-semibold"}`}>{node.label}</span>
      <span className={`ct text-right font-serif text-[17px] font-bold ${node.planned && !node.count ? "text-amber-800" : ""}`}>
        {node.planned && !node.count ? "—" : node.count}
      </span>
      <span className="meta col-span-full text-[12.5px] text-muted">
        {node.planned && !node.count ? <span className="ia-chip">new page</span> : kindsSummary(node.pages) || "Empty"}
      </span>
    </button>
  );
}

function MoveForm({
  path,
  defaultTarget,
  options,
  onCancel,
}: {
  path: string;
  defaultTarget: string;
  options: { value: string; label: string }[];
  onCancel: () => void;
}) {
  const fallback = options.some((option) => option.value === defaultTarget) ? defaultTarget : options[0]?.value ?? "trips::Backpacking";
  return (
    <form action={saveIaAssignAction} className="rounded-md border border-line bg-sage/40 p-3 text-sm">
      <input type="hidden" name="path" value={path} />
      <p className="mb-2 font-medium text-ink">
        Move <code className="text-xs">{path}/</code> to:
      </p>
      <label className="mb-2 flex flex-wrap items-center gap-2">
        Destination
        <select name="target" defaultValue={fallback} className="min-w-0 flex-1 rounded border border-line bg-paper px-2 py-1">
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </label>
      <p className="mb-2 text-xs text-muted">Saves to the shared placement store — the tree tab updates with the same section and parent.</p>
      <div className="flex gap-2">
        <button type="submit" className="rounded-full bg-forest px-3 py-1.5 text-sm font-semibold text-paper">
          Save placement
        </button>
        <button type="button" className="rounded-full border border-line px-3 py-1.5 text-sm" onClick={onCancel}>
          Cancel
        </button>
      </div>
    </form>
  );
}
