import { OfficeForm } from "@/components/admin/forms";
import { AdminHeading, Notice } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/admin-auth";
import { getOrg } from "@/lib/cms";
export const metadata = { title: "Contact · Studio" };

export default async function OfficePage({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  await requireAdmin();
  const { saved } = await searchParams;
  const office = getOrg();
  return (
    <div>
      <AdminHeading title="Contact" />
      <p className="mb-5 max-w-2xl text-sm leading-relaxed text-muted">Phone, email, address, the line in the header, and the photo behind the homepage. The homepage words are edited under Homepage.</p>
      {saved ? <Notice>Contact details updated.</Notice> : null}
      <OfficeForm office={office} />
    </div>
  );
}
