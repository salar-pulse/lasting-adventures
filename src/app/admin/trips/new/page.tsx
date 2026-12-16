import { TripForm } from "@/components/admin/forms";
import { AdminHeading } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/admin-auth";
import { listLibrary } from "@/lib/media";
import { emptyTripLayout } from "@/lib/trip-layout";
import { isOrgSite } from "@/lib/site-mode";
import { xolaKey } from "@/lib/xola";
import { redirect } from "next/navigation";

export const metadata = { title: "New trip · Studio" };

export default async function NewTripPage() {
  if (isOrgSite()) redirect("/admin/");
  await requireAdmin();
  return (
    <div>
      <AdminHeading title="New trip" tip="A new trip starts as a draft, so it stays off the public site until you publish it. Use a real price only when that rate is already published. If it is scheduled, saving also creates a draft in Xola." />
      <TripForm media={listLibrary()} layout={emptyTripLayout()} canSyncXola={Boolean(xolaKey())} />
    </div>
  );
}
