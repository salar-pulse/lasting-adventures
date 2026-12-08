import { SitemapShell } from "@/components/admin/sitemap-shell";
import { AdminHeading, Notice } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/admin-auth";
import { resolveIa } from "@/lib/ia";
import { sitemapCatalog } from "@/lib/studio-pages";

export const metadata = { title: "Menus · Studio" };

export default async function SitemapPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string; tab?: string; section?: string; sub?: string }>;
}) {
  await requireAdmin();
  const { saved, tab: rawTab, section, sub } = await searchParams;
  const tab = rawTab === "tree" ? "tree" : "map";
  const model = resolveIa();
  return (
    <div>
      <AdminHeading title="Menus" />
      <p className="mb-5 max-w-2xl text-sm leading-relaxed text-muted">The map is the site menu. The tree is the same pages in the order search engines see. Change either one and the other follows.</p>
      {saved ? <Notice>Menu updated.</Notice> : null}
      <SitemapShell tab={tab} rows={sitemapCatalog()} model={model} showMap initialSection={section} initialSub={sub} />
    </div>
  );
}
