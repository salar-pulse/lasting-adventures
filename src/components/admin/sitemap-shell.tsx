"use client";

import { IaSitemapMap } from "@/components/admin/ia-sitemap";
import { MenuEditor } from "@/components/admin/menu-editor";
import { SitemapEditor } from "@/components/admin/sitemap-editor";
import type { IaResolved } from "@/lib/ia-types";
import type { MenuPageChoice, SiteMenus } from "@/lib/menu-types";
import type { SitemapRow } from "@/lib/studio-pages";
import Link from "next/link";

const tabs = [
  { id: "header", label: "Header" },
  { id: "footer", label: "Footer" },
  { id: "map", label: "Map" },
  { id: "tree", label: "Tree" },
] as const;

export function SitemapShell({
  tab,
  rows,
  model,
  showMap,
  initialSection,
  initialSub,
  menus,
  defaults,
  pages,
  showNotes,
}: {
  tab: "header" | "footer" | "map" | "tree";
  rows: SitemapRow[];
  model: IaResolved | null;
  showMap: boolean;
  initialSection?: string;
  initialSub?: string;
  menus: SiteMenus;
  defaults: SiteMenus;
  pages: MenuPageChoice[];
  showNotes: boolean;
}) {
  return (
    <div>
      {showMap ? (
        <div className="mb-5 inline-flex rounded-full border border-line bg-card p-1 text-sm">
          {tabs.map((item) => (
            <Link
              key={item.id}
              href={`/admin/sitemap/?tab=${item.id}`}
              className={`rounded-full px-3 py-1.5 ${tab === item.id ? "bg-forest font-medium text-paper" : "text-muted hover:text-ink"}`}
            >
              {item.label}
            </Link>
          ))}
        </div>
      ) : null}
      {tab === "header" || tab === "footer" ? (
        <MenuEditor kind={tab} menus={menus} defaults={defaults} pages={pages} showNotes={showNotes} />
      ) : tab === "map" && model ? (
        <IaSitemapMap model={model} initialSection={initialSection} initialSub={initialSub} />
      ) : (
        <SitemapEditor rows={rows} />
      )}
    </div>
  );
}
