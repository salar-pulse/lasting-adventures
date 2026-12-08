import { Notice } from "@/components/admin/ui";
import { TripForm } from "@/components/admin/forms";
import { requireAdmin } from "@/lib/admin-auth";
import { getAllTrips, getTripLayout } from "@/lib/cms";
import { readStore } from "@/lib/content-store";
import { formatTripBody } from "@/lib/format-body";
import { getLongformHtml } from "@/lib/longform";
import { listLibrary } from "@/lib/media";
import { layoutFromFormatted } from "@/lib/trip-layout";
import { isOrgSite } from "@/lib/site-mode";
import { notFound, redirect } from "next/navigation";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const trip = getAllTrips().find((item) => item.id === id);
  return { title: trip ? `${trip.name} · Studio` : "Trip · Studio" };
}

export default async function EditTripPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ saved?: string }>;
}) {
  if (isOrgSite()) redirect("/admin/");
  await requireAdmin();
  const { id } = await params;
  const { saved } = await searchParams;
  const trip = getAllTrips().find((item) => item.id === id);
  if (!trip) notFound();
  const html = getLongformHtml(trip.path);
  const formatted = html ? formatTripBody(html, trip.name) : null;
  const layout = getTripLayout(trip.id) ?? (formatted ? layoutFromFormatted(formatted) : { meeting: "", mapHref: "", mapLabel: "", modules: [{ id: "story", hidden: false, type: "html" as const, html: "<p></p>" }] });
  return (
    <div>
      {saved ? <Notice>Trip updated.</Notice> : null}
      <TripForm trip={trip} media={listLibrary()} layout={layout} indexed={readStore().placement[trip.path]?.sitemap !== false} />
    </div>
  );
}
