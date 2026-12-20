import { Breadcrumbs } from "@/components/breadcrumbs";
import { JsonLd } from "@/components/json-ld";
import { Longform } from "@/components/longform";
import { PageAlerts } from "@/components/page-alerts";
import { PageBanner } from "@/components/page-banner";
import { Photo } from "@/components/photo";
import { PhotoGallery } from "@/components/photo-gallery";
import { TripFacts } from "@/components/package-card";
import { TripFinder } from "@/components/trip-finder";
import { TripStory } from "@/components/trip-story";
import { SectionHeading, SectionNav } from "@/components/controls";
import { Icon, type IconName } from "@/components/icon";
import { destinations } from "@/content/site";
import { bookingPolicies } from "@/content/org";
import { getOrg, getPageLayout, getTrips } from "@/lib/cms";
import { placedAlertIds } from "@/lib/alerts";
import { destinationShort, requestHref } from "@/lib/format";
import { getLongformHtml } from "@/lib/longform";
import { sentenceHeading } from "@/lib/heading";
import { parkFacts, parkHeroFallback, parseParkStory, PARKS_PATH, type ParkSection } from "@/lib/park-page";
import { collectionScope } from "@/lib/query";
import { itemListJsonLd } from "@/lib/seo";
import { layoutHasSections } from "@/lib/trip-layout";
import type { CollectionDef, DestinationId, Trip } from "@/lib/types";
import Link from "next/link";

function sectionIcon(title: string): IconName {
  const text = title.toLowerCase();
  if (/photo/.test(text)) return "photo";
  if (/camp|youth|teen/.test(text)) return "people";
  if (/day hike|hiking tour/.test(text)) return "mountain";
  if (/winter|snow/.test(text)) return "mountain";
  if (/lodg/.test(text)) return "pin";
  if (/backpak|backpack/.test(text)) return "route";
  if (/half dome/.test(text)) return "mountain";
  return "compass";
}

function ParkStoryBody({
  dek,
  overviewHtml,
  sections,
  photos,
  hasTrips,
}: {
  dek: string | null;
  overviewHtml: string;
  sections: ParkSection[];
  photos: { src: string; alt: string }[];
  hasTrips: boolean;
}) {
  const usedLabels = new Set<string>(["Overview"]);
  const jumps = sections.flatMap((section) => {
    if (section.level !== 2 && !isProgramHeading(section.title)) return [];
    const label = shortNav(section.title);
    if (usedLabels.has(label)) return [];
    usedLabels.add(label);
    return [{ href: `#${section.id}`, label, icon: sectionIcon(section.title) }];
  });
  const nav = [
    { href: "#park-overview", label: "Overview", icon: "compass" as const },
    ...jumps,
    ...(photos.length > 0 ? [{ href: "#park-photos", label: "Photos", icon: "photo" as const }] : []),
    ...(hasTrips ? [{ href: "#collection-trips", label: "Trips", icon: "list" as const }] : []),
  ];

  return (
    <div>
      <SectionNav items={nav} />
      <section id="park-overview" className="scroll-mt-[calc(var(--site-header,6.5rem)+4.5rem)]">
        {dek ? <p className="font-serif text-3xl leading-tight tracking-tight text-ink">{dek}</p> : null}
        {overviewHtml ? <Longform className={dek ? "mt-4" : ""} html={overviewHtml} /> : null}
      </section>
      {sections.map((section) => (
        <section key={section.id} className="scroll-mt-[calc(var(--site-header,6.5rem)+4.5rem)]">
          {section.level === 2 ? (
            <SectionHeading id={section.id} icon={sectionIcon(section.title)}>
              {section.title}
            </SectionHeading>
          ) : (
            <h3 id={section.id} className="trip-rule mt-10 scroll-mt-[calc(var(--site-header,6.5rem)+4.5rem)] pt-8 font-serif text-2xl tracking-tight text-ink">
              {section.title}
            </h3>
          )}
          {section.photos[0] ? (
            <Photo src={section.photos[0].src} alt={section.photos[0].alt} className="mt-5 aspect-[16/8] w-full rounded-2xl object-cover" />
          ) : null}
          {section.html ? <Longform className="mt-4" html={section.html} /> : null}
        </section>
      ))}
      {photos.length > 0 ? (
        <section>
          <SectionHeading id="park-photos" icon="photo">
            Photos
          </SectionHeading>
          <PhotoGallery photos={photos} />
        </section>
      ) : null}
    </div>
  );
}

function isProgramHeading(title: string) {
  return /half dome|backpack|day hike|classic camping|summer camp|youth adventure|lodg|winter|yoga|wilderness adventure/i.test(title);
}

function shortNav(title: string) {
  if (/half dome/i.test(title)) return "Half Dome";
  if (/day hike/i.test(title)) return "Day hikes";
  if (/lodg/i.test(title)) return "Lodging";
  if (/classic camping/i.test(title)) return "Camping";
  if (/yoga/i.test(title)) return "Yoga";
  if (/camp|youth adventure/i.test(title)) return "Camps";
  if (/backpack/i.test(title)) return "Backpacking";
  if (/wilderness adventure/i.test(title)) return "Package";
  if (/winter/i.test(title)) return "Winter";
  if (/guide/i.test(title)) return "Guides";
  return title
    .replace(/National Park/gi, "")
    .replace(/Guided /gi, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 18);
}

export function ParkView({
  collection,
  trips,
  destination,
}: {
  collection: CollectionDef;
  trips: Trip[];
  destination: DestinationId;
}) {
  const org = getOrg();
  const park = destinations.find((item) => item.id === destination);
  const body = getLongformHtml(collection.path);
  const story = body ? parseParkStory(body, collection.title) : null;
  const layout = getPageLayout(collection.path);
  const structured = Boolean(layout && layoutHasSections(layout));
  const hero = story?.hero ?? parkHeroFallback(trips);
  const crumbs = [
    { href: "/", label: "Home" },
    { href: `${PARKS_PATH}/`, label: "Parks" },
    { href: `${collection.path}/`, label: collection.title },
  ];
  const facts = parkFacts(trips, org.founded);
  const catalog = getTrips();
  const scope = collectionScope(trips, catalog);
  const others = destinations.filter((item) => item.id !== destination);

  return (
    <article className="pb-28 lg:pb-0">
      <JsonLd data={itemListJsonLd(trips.map((trip) => ({ name: trip.name, path: trip.path })))} />
      <PageBanner variant="cover" src={hero?.src ?? null} alt={hero?.alt || collection.title}>
        <Breadcrumbs crumbs={crumbs} tone="light" />
        <div className="mt-auto">
          <p className="text-[11px] uppercase leading-snug tracking-[0.12em] text-gold sm:text-xs sm:tracking-[0.16em]">National park</p>
          <h1 className="mt-2 max-w-3xl text-balance font-serif text-4xl leading-[1.05] tracking-tight text-paper sm:text-6xl">{sentenceHeading(collection.title)}</h1>
          {park?.summary ? <p className="mt-3 max-w-2xl text-lg text-paper/90">{park.summary}</p> : null}
        </div>
      </PageBanner>

      <div className="mx-auto max-w-6xl px-4 pt-8 lg:px-6 lg:pt-10">
        <TripFacts facts={facts} cards />
      </div>
      <PageAlerts path={collection.path} skip={structured && layout ? placedAlertIds(layout.modules) : []} className="mx-auto max-w-6xl px-4 pt-6 lg:px-6" />

      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-8 px-4 py-8 lg:grid-cols-[minmax(0,1fr)_320px] lg:px-6 lg:pb-10 lg:pt-8">
        <div className="contents lg:block">
          <div className="order-2 min-w-0 lg:order-none">
            {structured && layout ? (
              <TripStory layout={layout} tripName={collection.title} seller={org.xolaSeller} />
            ) : story ? (
              <ParkStoryBody dek={story.dek} overviewHtml={story.overviewHtml} sections={story.sections} photos={story.photos} hasTrips={trips.length > 0} />
            ) : (
              <div className="max-w-3xl space-y-3 text-lg leading-relaxed text-ink">
                {collection.paragraphs.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </div>
            )}
          </div>
        </div>

        <aside className="order-1 flex h-fit min-w-0 flex-col gap-3 lg:sticky lg:top-[calc(var(--site-header,6.5rem)+2rem)] lg:order-none">
          <div className="overflow-hidden rounded-2xl border border-line bg-card">
            <div className="h-1 bg-gold" />
            <div className="p-4">
              <p className="text-xs uppercase tracking-[0.14em] text-muted">{trips.length === 0 ? "Dates on request" : trips.length === 1 ? "1 trip in this park" : `${trips.length} trips in this park`}</p>
              <p className="mt-2 font-serif text-4xl tracking-tight text-ink">{org.phoneDisplay}</p>
              <p className="text-sm text-muted">The office confirms the date before any payment.</p>
              <Link href={requestHref()} className="mt-4 flex w-full items-center justify-center rounded-full bg-gold px-4 py-3 text-sm font-semibold text-ink hover:bg-[#efb43a]">
                Request dates
              </Link>
              <a href={`tel:${org.phoneTel}`} className="mt-2 block text-center text-sm font-semibold text-ink underline-offset-2 hover:underline">
                Call {org.phoneDisplay}
              </a>
              <div className="mt-4 border-t border-line">
                {bookingPolicies
                  .filter((policy) => policy.title !== "Dates firm up in advance")
                  .map((policy) => (
                    <details key={policy.title} className="border-b border-line last:border-b-0">
                      <summary className="flex cursor-pointer list-none items-center justify-between gap-3 py-2.5 text-sm font-semibold text-ink [&::-webkit-details-marker]:hidden">
                        {policy.title}
                        <Icon name="chevron" className="chevron h-4 w-4 shrink-0 text-muted" />
                      </summary>
                      <p className="pb-3 text-sm leading-relaxed text-muted">{policy.text}</p>
                    </details>
                  ))}
              </div>
              {trips.length === 0 && collection.empty ? <p className="mt-4 text-sm leading-relaxed text-muted">{collection.empty}</p> : null}
              {trips.length > 0 ? (
                <a href="#collection-trips" className="mt-3 block text-center text-sm font-semibold text-forest underline">
                  See the trips
                </a>
              ) : null}
            </div>
          </div>
        </aside>
      </div>

      {trips.length > 0 ? (
        <section id="collection-trips" className="mx-auto max-w-6xl scroll-mt-28 px-4 pb-4 lg:px-6">
          <h2 className="trip-rule pt-8 font-serif text-2xl tracking-tight text-ink">Trips in {destinationShort[destination]}</h2>
          <div className="mt-6">
            <TripFinder trips={trips} pinned={trips} scope={scope} heading={collection.title} experience="filters" showResults landing seller={org.xolaSeller} />
          </div>
        </section>
      ) : null}

      <section className="mx-auto max-w-6xl px-4 pb-10 lg:px-6">
        <h2 className="trip-rule pt-8 font-serif text-2xl tracking-tight text-ink">Other parks</h2>
        <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {others.map((item) => {
            const count = catalog.filter((trip) => trip.destination === item.id).length;
            return (
              <li key={item.id}>
                <Link href={`${item.path}/`} className="block h-full rounded-2xl border border-line bg-card p-4 hover:border-pine">
                  <p className="font-serif text-2xl tracking-tight text-forest">{item.short}</p>
                  <p className="mt-1 text-sm text-muted">{count === 0 ? "By request" : count === 1 ? "1 trip" : `${count} trips`}</p>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-paper/95 px-4 py-3 backdrop-blur-md lg:hidden">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="font-serif text-2xl leading-none tracking-tight text-ink">{org.phoneDisplay}</p>
            <p className="mt-1 text-xs text-muted">Request dates with the office</p>
          </div>
          <Link href={requestHref()} className="inline-flex shrink-0 items-center justify-center rounded-full bg-gold px-4 py-2.5 text-sm font-semibold text-ink">
            Request dates
          </Link>
        </div>
      </div>
    </article>
  );
}
