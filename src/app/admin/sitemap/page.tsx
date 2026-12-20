import { SitemapShell } from "@/components/admin/sitemap-shell";
import { AdminHeading, ErrorNote, Notice } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/admin-auth";
import { resolveIa } from "@/lib/ia";
import { defaultSiteMenus, getSiteMenus, menuPageChoices } from "@/lib/menus";
import { isOrgSite } from "@/lib/site-mode";
import { sitemapCatalog } from "@/lib/studio-pages";

export const metadata = { title: "Menus · Studio" };

const tabs = new Set(["header", "footer", "map", "tree"]);

export default async function SitemapPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string; error?: string; tab?: string; section?: string; sub?: string }>;
}) {
  await requireAdmin();
  const { saved, error, tab: rawTab, section, sub } = await searchParams;
  const tab = rawTab && tabs.has(rawTab) ? (rawTab as "header" | "footer" | "map" | "tree") : "header";
  const model = resolveIa();
  const menus = getSiteMenus();
  return (
    <div>
      <AdminHeading title="Menus" tip="Header and Footer are the menus visitors use. Map groups pages under those topics. Tree is the order search engines see." />
      {saved === "header" ? <Notice>Header menu updated.</Notice> : null}
      {saved === "footer" ? <Notice>Footer menu updated.</Notice> : null}
      {saved === "1" ? <Notice>Menu updated.</Notice> : null}
      {error ? <ErrorNote>Every menu link needs the words visitors see and a real address.</ErrorNote> : null}
      <SitemapShell
        tab={tab}
        rows={sitemapCatalog()}
        model={model}
        showMap
        initialSection={section}
        initialSub={sub}
        menus={menus}
        defaults={defaultSiteMenus()}
        pages={menuPageChoices()}
        showNotes={isOrgSite()}
      />
    </div>
  );
}
