import { OfficeForm } from "@/components/admin/forms";
import { AdminHeading, Notice } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/admin-auth";
import { getOrg, getSocialLinks } from "@/lib/cms";
export const metadata = { title: "Contact · Studio" };

export default async function OfficePage({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  await requireAdmin();
  const { saved } = await searchParams;
  const office = getOrg();
  return (
    <div>
      <AdminHeading title="Contact" tip="Phone, email, address, social icons, the line in the header, and the photo behind the homepage. The homepage words are edited under Homepage." />
      {saved ? <Notice>Contact details updated.</Notice> : null}
      <OfficeForm office={{ ...office, social: getSocialLinks() }} />
    </div>
  );
}
