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
import { bookingPolicies } from "@/content/org";
import { getOrg, getPageLayout, getTrips } from "@/lib/cms";
import { placedAlertIds } from "@/lib/alerts";
import { sentenceHeading } from "@/lib/heading";
import { getLongformHtml } from "@/lib/longform";
import {
  GROUP_INQUIRY_HREF,
  outdoorEdFacts,
  parseOutdoorEdStory,
  type OutdoorEdSection,
} from "@/lib/outdoor-ed-page";
import { collectionScope } from "@/lib/query";
import { itemListJsonLd } from "@/lib/seo";
import { layoutHasSections } from "@/lib/trip-layout";
import type { CollectionDef, Trip } from "@/lib/types";
import Link from "next/link";

const relatedPages = [
  { href: "/outdoor-education-programs/backpacking-trips/", label: "Backpacking for groups" },
  { href: "/outdoor-education-programs/camping-and-lodging-trips/", label: "Camping and lodging for groups" },
];

function sectionIcon(title: string): IconName {
  const text = title.toLowerCase();
  if (/photo/.test(text)) return "photo";
  if (/location/.test(text)) return "pin";
  if (/objective|design/.test(text)) return "list";
  if (/camp|lodg/.test(text)) return "people";
  if (/backpack/.test(text)) return "route";
  if (/hybrid/.test(text)) return "compass";
  return "compass";
}

function shortNav(title: string) {
  if (/location/i.test(title)) return "Locations";
  if (/option/i.test(title)) return "Options";
  if (/hybrid/i.test(title)) return "Hybrid";
  if (/backpack/i.test(title)) return "Backpacking";
  if (/camp|lodg/i.test(title)) return "Camping";
  if (/objective/i.test(title)) return "Objectives";
  if (/design/i.test(title)) return "Design";
  return title.replace(/\s+/g, " ").trim().slice(0, 18);
}

function isNavSection(section: OutdoorEdSection) {
  return section.level === 2 || /camp|lodg|backpack|hybrid|objective|design/i.test(section.title);
}

function OutdoorEdStoryBody({
  dek,
  featured,
  overviewHtml,
  quote,
  sections,
  photos,
  hasTrips,
}: {
  dek: string | null;
  featured: string | null;
  overviewHtml: string;
  quote: { text: string; who: string } | null;
  sections: OutdoorEdSection[];
  photos: { src: string; alt: string }[];
  hasTrips: boolean;
}) {
  const usedLabels = new Set<string>(["Overview"]);
  const jumps = sections.flatMap((section) => {
    if (!isNavSection(section)) return [];
    const label = shortNav(section.title);
    if (usedLabels.has(label)) return [];
    usedLabels.add(label);
    return [{ href: `#${section.id}`, label, icon: sectionIcon(section.title) }];
  });
  const nav = [
    { href: "#outdoor-ed-overview", label: "Overview", icon: "compass" as const },
    ...jumps,
    ...(photos.length > 0 ? [{ href: "#outdoor-ed-photos", label: "Photos", icon: "photo" as const }] : []),
    ...(hasTrips ? [{ href: "#collection-trips", label: "Trips", icon: "list" as const }] : []),
  ];

  return (
    <div>
      <SectionNav items={nav} />
      <section id="outdoor-ed-overview" className="scroll-mt-[calc(var(--site-header,6.5rem)+4.5rem)]">
        {dek ? <p className="font-serif text-3xl leading-tight tracking-tight text-ink">{dek}</p> : null}
        {featured ? <p className="mt-3 text-sm font-semibold uppercase tracking-[0.12em] text-moss">{featured}</p> : null}
        {overviewHtml ? <Longform className={dek || featured ? "mt-4" : ""} html={overviewHtml} /> : null}
        {quote ? (
          <blockquote className="mt-8 border-l-2 border-gold pl-4">
            <p className="text-xs uppercase tracking-[0.14em] text-moss">An educator&apos;s take</p>
            <p className="mt-3 text-lg leading-relaxed text-ink">{quote.text}</p>
            {quote.who ? <p className="mt-3 text-sm text-muted">{quote.who}</p> : null}
          </blockquote>
        ) : null}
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
          {section.locations.length > 0 ? (
            <div className="mt-6 grid gap-4">
              {section.locations.map((location) => (
                <article key={location.id} className="rounded-2xl border border-line bg-card p-5">
                  <p className="text-xs uppercase tracking-[0.14em] text-moss">Program location</p>
                  <h3 className="mt-2 font-serif text-2xl tracking-tight text-forest">{location.name}</h3>
                  <p className="mt-3 leading-relaxed text-ink">{location.text}</p>
                  <Link href={location.href} className="mt-4 inline-flex text-sm font-semibold text-forest underline-offset-2 hover:underline">
                    {location.name} trips
                  </Link>
                </article>
              ))}
            </div>
          ) : null}
          {section.html ? <Longform className="mt-4" html={section.html} /> : null}
        </section>
      ))}
      {photos.length > 0 ? (
        <section>
          <SectionHeading id="outdoor-ed-photos" icon="photo">
            Photos
          </SectionHeading>
          <PhotoGallery photos={photos} />
        </section>
      ) : null}
    </div>
  );
}

export function OutdoorEdView({ collection, trips }: { collection: CollectionDef; trips: Trip[] }) {
  const org = getOrg();
  const body = getLongformHtml(collection.path);
  const story = body ? parseOutdoorEdStory(body) : null;
  const layout = getPageLayout(collection.path);
  const structured = Boolean(layout && layoutHasSections(layout));
  const tripPhoto = trips.find((trip) => trip.featured && trip.image) ?? trips.find((trip) => trip.image);
  const hero = story?.hero ?? (tripPhoto?.image ? { src: tripPhoto.image, alt: tripPhoto.imageAlt || collection.title } : null);
  const crumbs = [
    { href: "/", label: "Home" },
    { href: "/outdoor-summer-camps/", label: "Youth & Groups" },
    { href: `${collection.path}/`, label: collection.title },
  ];
  const catalog = getTrips();
  const scope = collectionScope(trips, catalog);

  return (
    <article className="pb-28 lg:pb-0">
      <JsonLd data={itemListJsonLd(trips.map((trip) => ({ name: trip.name, path: trip.path })))} />
      <PageBanner variant="cover" src={hero?.src ?? null} alt={hero?.alt || collection.title}>
        <Breadcrumbs crumbs={crumbs} tone="light" />
        <div className="mt-auto">
          <p className="text-[11px] uppercase leading-snug tracking-[0.12em] text-gold sm:text-xs sm:tracking-[0.16em]">Outdoor education</p>
          <h1 className="mt-2 max-w-3xl text-balance font-serif text-4xl leading-[1.05] tracking-tight text-paper sm:text-6xl">{sentenceHeading(collection.title)}</h1>
          <p className="mt-3 max-w-2xl text-lg text-paper/90">{collection.description}</p>
        </div>
      </PageBanner>

      <div className="mx-auto max-w-6xl px-4 pt-8 lg:px-6 lg:pt-10">
        <TripFacts facts={outdoorEdFacts(org.founded)} cards />
      </div>
      <PageAlerts path={collection.path} skip={structured && layout ? placedAlertIds(layout.modules) : []} className="mx-auto max-w-6xl px-4 pt-6 lg:px-6" />

      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-8 px-4 py-8 lg:grid-cols-[minmax(0,1fr)_320px] lg:px-6 lg:pb-10 lg:pt-8">
        <div className="contents lg:block">
          <div className="order-2 min-w-0 lg:order-none">
            {structured && layout ? (
              <TripStory layout={layout} tripName={collection.title} seller={org.xolaSeller} />
            ) : story ? (
              <OutdoorEdStoryBody
                dek={story.dek}
                featured={story.featured}
                overviewHtml={story.overviewHtml}
                quote={story.quote}
                sections={story.sections}
                photos={story.photos}
                hasTrips={trips.length > 0}
              />
            ) : (
              <div className="max-w-3xl space-y-3 text-lg leading-relaxed text-ink">
                {collection.paragraphs.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </div>
            )}
            <div className="mt-10 grid gap-3 sm:grid-cols-2">
              {relatedPages.map((page) => (
                <Link key={page.href} href={page.href} className="rounded-2xl border border-line bg-card p-4 hover:border-pine">
                  <p className="font-serif text-2xl tracking-tight text-forest">{page.label}</p>
                  <p className="mt-1 text-sm text-muted">Open the group program page</p>
                </Link>
              ))}
            </div>
          </div>
        </div>

        <aside className="order-1 flex h-fit min-w-0 flex-col gap-3 lg:sticky lg:top-[calc(var(--site-header,6.5rem)+2rem)] lg:order-none">
          <div className="overflow-hidden rounded-2xl border border-line bg-card">
            <div className="h-1 bg-gold" />
            <div className="p-4">
              <p className="text-xs uppercase tracking-[0.14em] text-muted">{trips.length === 1 ? "1 youth camp" : `${trips.length} youth camps`}</p>
              <p className="mt-2 font-serif text-4xl tracking-tight text-ink">{org.phoneDisplay}</p>
              <p className="text-sm text-muted">The office reviews group inquiries within three business days.</p>
              <a
                href={GROUP_INQUIRY_HREF}
                className="mt-4 flex w-full items-center justify-center rounded-full bg-gold px-4 py-3 text-sm font-semibold text-ink hover:bg-[#efb43a]"
              >
                Request a trip
              </a>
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
          <h2 className="trip-rule pt-8 font-serif text-2xl tracking-tight text-ink">Youth camps for groups</h2>
          <div className="mt-6">
            <TripFinder trips={trips} pinned={trips} scope={scope} heading={collection.title} experience="filters" showResults landing seller={org.xolaSeller} />
          </div>
        </section>
      ) : null}

      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-paper/95 px-4 py-3 backdrop-blur-md lg:hidden">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="font-serif text-2xl leading-none tracking-tight text-ink">{org.phoneDisplay}</p>
            <p className="mt-1 text-xs text-muted">Group inquiry with the office</p>
          </div>
          <a href={GROUP_INQUIRY_HREF} className="inline-flex shrink-0 items-center justify-center rounded-full bg-gold px-4 py-2.5 text-sm font-semibold text-ink">
            Request a trip
          </a>
        </div>
      </div>
    </article>
  );
}
