import { TripBrowser } from "@/components/admin/trip-browser";
import { AdminHeading, primaryButton } from "@/components/admin/ui";
import { getAllTrips } from "@/lib/cms";
import { requireAdmin } from "@/lib/admin-auth";
import { destinationShort, formatPrice, typeLabel } from "@/lib/format";
import { isOrgSite } from "@/lib/site-mode";
import Link from "next/link";
import { redirect } from "next/navigation";

export const metadata = { title: "Trips · Studio" };

export default async function TripListPage() {
  if (isOrgSite()) redirect("/admin/");
  await requireAdmin();
  const trips = getAllTrips().map((trip) => ({
    id: trip.id,
    name: trip.name,
    park: destinationShort[trip.destination],
    type: typeLabel[trip.type],
    price: trip.priceFrom != null ? formatPrice(trip.priceFrom) : "Quoted",
    status: trip.status,
  }));
  return (
    <div>
      <AdminHeading title="Trips">
        <Link href="/admin/trips/new/" className={primaryButton}>
          Add a trip
        </Link>
      </AdminHeading>
      <p className="mb-5 max-w-2xl text-sm leading-relaxed text-muted">Open a trip to edit its story. Price, length, and the booking box stay on the public page.</p>
      <TripBrowser trips={trips} />
    </div>
  );
}
