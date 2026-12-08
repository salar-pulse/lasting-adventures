"use client";

import { IaSitemapMap } from "@/components/admin/ia-sitemap";
import { SitemapEditor } from "@/components/admin/sitemap-editor";
import type { IaResolved } from "@/lib/ia-types";
import type { SitemapRow } from "@/lib/studio-pages";
import Link from "next/link";

export function SitemapShell({
  tab,
  rows,
  model,
  showMap,
  initialSection,
  initialSub,
}: {
  tab: "map" | "tree";
  rows: SitemapRow[];
  model: IaResolved | null;
  showMap: boolean;
  initialSection?: string;
  initialSub?: string;
}) {
  const mapHref = "/admin/sitemap/?tab=map";
  const treeHref = "/admin/sitemap/?tab=tree";
  return (
    <div>
      {showMap ? (
        <div className="mb-5 inline-flex rounded-full border border-line bg-card p-1 text-sm">
          <Link
            href={mapHref}
            className={`rounded-full px-3 py-1.5 ${tab === "map" ? "bg-forest font-medium text-paper" : "text-muted hover:text-ink"}`}
          >
            Map
          </Link>
          <Link
            href={treeHref}
            className={`rounded-full px-3 py-1.5 ${tab === "tree" ? "bg-forest font-medium text-paper" : "text-muted hover:text-ink"}`}
          >
            Tree
          </Link>
        </div>
      ) : null}
      {tab === "map" && model ? (
        <IaSitemapMap model={model} initialSection={initialSection} initialSub={initialSub} />
      ) : (
        <SitemapEditor rows={rows} />
      )}
    </div>
  );
}
