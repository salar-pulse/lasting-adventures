import { TripForm } from "@/components/admin/forms";
import { requireAdmin } from "@/lib/admin-auth";
import { listLibrary } from "@/lib/media";
import { emptyTripLayout } from "@/lib/trip-layout";
import { isOrgSite } from "@/lib/site-mode";
import { redirect } from "next/navigation";

export const metadata = { title: "New trip · Studio" };

export default async function NewTripPage() {
  if (isOrgSite()) redirect("/admin/");
  await requireAdmin();
  return (
    <div>
      <p className="mb-5 max-w-2xl text-sm leading-relaxed text-muted">
        A new trip starts as a draft, so it stays off the public site until you publish it. Use a real price only when that rate is already published.
      </p>
      <TripForm media={listLibrary()} layout={emptyTripLayout()} />
    </div>
  );
}
