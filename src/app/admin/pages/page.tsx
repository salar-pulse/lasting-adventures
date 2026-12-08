import { PageBrowser } from "@/components/admin/page-browser";
import { AdminHeading, Notice, primaryButton } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/admin-auth";
import { isOrgSite } from "@/lib/site-mode";
import { contentSections, pageRows } from "@/lib/studio-pages";
import Link from "next/link";

export const metadata = { title: "Pages · Studio" };

export default async function PagesIndex({ searchParams }: { searchParams: Promise<{ removed?: string }> }) {
  await requireAdmin();
  const { removed } = await searchParams;
  const rows = pageRows();
  return (
    <div>
      <AdminHeading title="Pages">
        <Link href="/admin/pages/new/" className={primaryButton}>
          Add a page
        </Link>
      </AdminHeading>
      <p className="mb-5 max-w-2xl text-sm leading-relaxed text-muted">
        {isOrgSite()
          ? "Browse by section, the way the nonprofit site is organized. Search when you know the name. Hidden pages stay off the public site until you show them again."
          : "Browse by section, the way the site is organized. Search when you know the name or address. Hidden pages stay off the public site until you show them again."}
      </p>
      {removed ? <Notice>That page was deleted.</Notice> : null}
      <PageBrowser rows={rows} sections={contentSections()} />
    </div>
  );
}
