import { createXolaListingAction } from "@/app/admin/actions";
import { Tip } from "@/components/admin/tip";
import { Notice, secondaryButton } from "@/components/admin/ui";
import { TripForm } from "@/components/admin/forms";
import { alertOptions } from "@/lib/alert-pages";
import { requireAdmin } from "@/lib/admin-auth";
import { getAllTrips, getTripLayout } from "@/lib/cms";
import { readStore } from "@/lib/content-store";
import { formatTripBody } from "@/lib/format-body";
import { getLongformHtml } from "@/lib/longform";
import { listLibrary } from "@/lib/media";
import { layoutFromFormatted } from "@/lib/trip-layout";
import { isOrgSite } from "@/lib/site-mode";
import { xolaKey } from "@/lib/xola";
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
  searchParams: Promise<{ saved?: string; xola?: string; added?: string; detail?: string }>;
}) {
  if (isOrgSite()) redirect("/admin/");
  await requireAdmin();
  const { id } = await params;
  const { saved, xola, added, detail } = await searchParams;
  const trip = getAllTrips().find((item) => item.id === id);
  if (!trip) notFound();
  const html = getLongformHtml(trip.path);
  const formatted = html ? formatTripBody(html, trip.name) : null;
  const layout = getTripLayout(trip.id) ?? (formatted ? layoutFromFormatted(formatted) : { meeting: "", mapHref: "", mapLabel: "", modules: [{ id: "story", hidden: false, type: "html" as const, html: "<p></p>" }] });
  const connected = Boolean(xolaKey());
  return (
    <div>
      {saved ? <Notice tone={xola === "error" || xola === "created-error" ? "warn" : "ok"}>{savedCopy(xola, added, detail)}</Notice> : null}
      {connected || (!trip.xolaId && trip.booking !== "scheduled") ? null : (
        <Notice tone="warn">
          Open seats on the public page come from Xola. Add XOLA_API_KEY on the server to send departures and bring new dates back. Notes on each date stay here.
        </Notice>
      )}
      {trip.xolaId || trip.booking !== "scheduled" ? null : (
        <form action={createXolaListingAction} className="mb-4 flex flex-wrap items-center gap-3 rounded-3xl border border-line bg-card px-4 py-4">
          <input type="hidden" name="id" value={trip.id} />
          <span className="inline-flex items-center">
            <button type="submit" className={secondaryButton}>
              Create the Xola listing
            </button>
            <Tip text="Uses the last saved trip. Xola starts it as a draft. Set the taxes, waiver, and group size there, then publish it. The note on a date stays here." />
          </span>
        </form>
      )}
      <TripForm trip={trip} media={listLibrary()} layout={layout} indexed={readStore().placement[trip.path]?.sitemap !== false} canSyncXola={connected} alerts={alertOptions(trip.path)} />
    </div>
  );
}

function savedCopy(xola?: string, added?: string, detail?: string) {
  const count = Number(added) || 0;
  const dates = `${count} ${count === 1 ? "departure" : "departures"}`;
  const notes = "Notes already on a date were left as they are.";
  if (xola === "both") return `Xola added ${dates} here, with no note yet. This page's departures were sent to Xola. ${notes}`;
  if (xola === "added") return `Xola added ${dates} here, with no note yet. ${notes}`;
  if (xola === "sent") return `Departures were sent to Xola. ${notes}`;
  if (xola === "created") return `Xola draft created. Set the taxes, waiver, and group size in Xola, then publish it. ${notes}`;
  if (xola === "created-error" || xola === "error") return detail?.slice(0, 240) || "Xola did not update. Notes were left as they are.";
  return "Trip updated.";
}
