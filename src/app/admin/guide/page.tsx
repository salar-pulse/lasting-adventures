import { GuideKnowledge } from "@/components/admin/guide-knowledge";
import { AdminHeading, Notice } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/admin-auth";
import { readStore } from "@/lib/content-store";
import { knowledgeCatalog } from "@/lib/knowledge";
import { isOrgSite } from "@/lib/site-mode";
import { redirect } from "next/navigation";

export const metadata = { title: "Guide · Studio" };

export default async function GuideAdminPage({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  if (isOrgSite()) redirect("/admin/");
  await requireAdmin();
  const { saved } = await searchParams;
  return (
    <div>
      <AdminHeading title="Guide" />
      <p className="mb-5 max-w-2xl text-sm leading-relaxed text-muted">
        Check the pages and trips the guide is allowed to use. Add a document or a link when it needs something that is not already on the site. Save before you leave.
      </p>
      {saved ? <Notice>Guide knowledge updated.</Notice> : null}
      <GuideKnowledge rows={knowledgeCatalog()} sources={readStore().knowledge.sources} />
    </div>
  );
}
