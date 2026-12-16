import { JsonLd } from "@/components/json-ld";
import { Longform } from "@/components/longform";
import { PageAlerts } from "@/components/page-alerts";
import { OverviewPage } from "@/components/overview-page";
import { TripFinder } from "@/components/trip-finder";
import { TripStory } from "@/components/trip-story";
import { getOrg, getPageLayout, getTrips } from "@/lib/cms";
import { placedAlertIds } from "@/lib/alerts";
import { layoutHasSections } from "@/lib/trip-layout";
import { formatHubPage, fullSizeSrc } from "@/lib/format-hub";
import { getLongformHtml } from "@/lib/longform";
import { collectionScope } from "@/lib/query";
import { itemListJsonLd } from "@/lib/seo";
import type { CollectionDef, Trip } from "@/lib/types";

export function CollectionView({ collection, trips }: { collection: CollectionDef; trips: Trip[] }) {
  const crumbs = [
    { href: "/", label: "Home" },
    { href: "/trip-finder/", label: "Find a trip" },
    { href: `${collection.path}/`, label: collection.title },
  ];
  const body = getLongformHtml(collection.path);
  const formatted = body ? formatHubPage(body, collection.title) : { html: "", image: null };
  const layout = getPageLayout(collection.path);
  const structured = Boolean(layout && layoutHasSections(layout));
  const catalog = getTrips();
  const scope = collectionScope(trips, catalog);
  const tripPhoto = trips.find((trip) => trip.featured && trip.image) ?? trips.find((trip) => trip.image);

  return (
    <>
      <JsonLd data={itemListJsonLd(trips.map((trip) => ({ name: trip.name, path: trip.path })))} />
      <OverviewPage
        crumbs={crumbs}
        image={formatted.image?.src ?? (tripPhoto?.image ? fullSizeSrc(tripPhoto.image) : null)}
        imageAlt={formatted.image?.alt || ""}
        kicker={collection.kicker}
        title={collection.title}
        tripCount={trips.length}
        emptyNote={collection.empty}
        notice={<PageAlerts path={collection.path} skip={structured && layout ? placedAlertIds(layout.modules) : []} className="mb-8" />}
      >
        {structured && layout ? (
          <TripStory layout={layout} tripName={collection.title} seller={getOrg().xolaSeller} />
        ) : formatted.html ? (
          <Longform html={formatted.html} />
        ) : (
          <div className="max-w-3xl space-y-3 text-lg leading-relaxed text-ink">
            {collection.paragraphs.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
        )}
        {trips.length > 0 ? (
          <div id="collection-trips" className="mt-10 scroll-mt-28">
            <TripFinder trips={trips} pinned={trips} scope={scope} heading={collection.title} experience="filters" showResults landing seller={getOrg().xolaSeller} />
          </div>
        ) : null}
      </OverviewPage>
    </>
  );
}
