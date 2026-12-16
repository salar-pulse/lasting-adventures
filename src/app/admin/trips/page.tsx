import { TripBrowser } from "@/components/admin/trip-browser";
import { AdminHeading, Notice, primaryButton } from "@/components/admin/ui";
import { getAllTrips } from "@/lib/cms";
import { requireAdmin } from "@/lib/admin-auth";
import { destinationShort, formatPrice, typeLabel } from "@/lib/format";
import { isOrgSite } from "@/lib/site-mode";
import { bringNewXolaTrips } from "@/lib/xola-import";
import Link from "next/link";
import { redirect } from "next/navigation";

export const metadata = { title: "Trips · Studio" };

export default async function TripListPage() {
  if (isOrgSite()) redirect("/admin/");
  await requireAdmin();
  const brought = await bringNewXolaTrips();
  const seen = new Set(getAllTrips().map((trip) => trip.id));
  const trips = getAllTrips().map((trip) => ({
    id: trip.id,
    name: trip.name,
    park: destinationShort[trip.destination],
    type: typeLabel[trip.type],
    price: trip.priceFrom != null ? formatPrice(trip.priceFrom) : "Quoted",
    status: trip.status,
  }));
  for (const trip of brought) {
    if (seen.has(trip.id)) continue;
    trips.unshift({ id: trip.id, name: trip.name, park: "Draft", type: "From Xola", price: "Quoted", status: "draft" });
  }
  return (
    <div>
      <AdminHeading title="Trips">
        <Link href="/admin/trips/new/" className={primaryButton}>
          Add a trip
        </Link>
      </AdminHeading>
      {brought.length ? <Notice>{broughtCopy(brought)}</Notice> : null}
      <p className="mb-5 max-w-2xl text-sm leading-relaxed text-muted">Add a trip here. Saving a scheduled trip also creates it in Xola. A trip added in Xola shows up here as a draft.</p>
      <TripBrowser trips={trips} />
    </div>
  );
}

function broughtCopy(trips: { name: string }[]) {
  if (trips.length === 1) return `${trips[0].name} came in from Xola as a draft. Add the story, then publish it when the page is ready.`;
  return `${trips.length} trips came in from Xola as drafts. Add the story on each one, then publish when the page is ready.`;
}
