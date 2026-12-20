import { Breadcrumbs } from "@/components/breadcrumbs";
import { JsonLd } from "@/components/json-ld";
import { Longform } from "@/components/longform";
import { PageAlerts } from "@/components/page-alerts";
import { PageBanner } from "@/components/page-banner";
import { Photo } from "@/components/photo";
import { TripFacts } from "@/components/package-card";
import { SectionHeading, SectionNav } from "@/components/controls";
import { destinations } from "@/content/site";
import { getOrg, getPage, getTrips } from "@/lib/cms";
import { destinationName, requestHref } from "@/lib/format";
import { getLongformHtml } from "@/lib/longform";
import { sentenceHeading } from "@/lib/heading";
import { parkHeroFallback, parseParkStory, PARKS_PATH } from "@/lib/park-page";
import { itemListJsonLd } from "@/lib/seo";
import Link from "next/link";

export function ParksView() {
  const org = getOrg();
  const page = getPage(PARKS_PATH);
  const trips = getTrips();
  const parks = destinations.map((destination) => {
    const parkTrips = trips.filter((trip) => trip.destination === destination.id);
    const html = getLongformHtml(destination.path);
    const story = html ? parseParkStory(html, destination.name) : null;
    const hero = story?.hero ?? parkHeroFallback(parkTrips);
    return { ...destination, trips: parkTrips, hero, dek: story?.dek ?? destination.summary };
  });
  const intro = getLongformHtml(PARKS_PATH);
  const hero = parks.find((park) => park.hero)?.hero ?? null;
  const crumbs = [
    { href: "/", label: "Home" },
    { href: `${PARKS_PATH}/`, label: "Parks" },
  ];
  const facts = [
    { label: "Parks", value: `${parks.length} parks`, icon: "pin" as const },
    { label: "Trips", value: `${trips.length} trips`, icon: "list" as const },
    { label: "Guiding since", value: String(org.founded), icon: "mountain" as const },
    { label: "Call", value: org.phoneDisplay, icon: "people" as const },
  ];

  return (
    <article className="pb-16">
      <JsonLd data={itemListJsonLd(parks.map((park) => ({ name: park.name, path: park.path })))} />
      <PageBanner variant="cover" src={hero?.src ?? null} alt={hero?.alt || "National parks"}>
        <Breadcrumbs crumbs={crumbs} tone="light" />
        <div className="mt-auto">
          <p className="text-[11px] uppercase leading-snug tracking-[0.12em] text-gold sm:text-xs sm:tracking-[0.16em]">Guide service</p>
          <h1 className="mt-2 max-w-3xl text-balance font-serif text-4xl leading-[1.05] tracking-tight text-paper sm:text-6xl">{sentenceHeading(page?.title ?? "National parks")}</h1>
          <p className="mt-3 max-w-2xl text-lg text-paper/90">{page?.description ?? "Yosemite, Olympic, Joshua Tree, Sequoia and Kings Canyon, and Lassen Volcanic."}</p>
        </div>
      </PageBanner>

      <div className="mx-auto max-w-6xl px-4 pt-8 lg:px-6 lg:pt-10">
        <TripFacts facts={facts} cards />
      </div>
      <PageAlerts path={PARKS_PATH} className="mx-auto max-w-6xl px-4 pt-6 lg:px-6" />

      <div className="mx-auto max-w-6xl px-4 py-8 lg:px-6">
        <SectionNav
          items={[
            { href: "#parks-overview", label: "Overview", icon: "compass" },
            { href: "#parks-list", label: "The parks", icon: "pin" },
          ]}
        />
        <section id="parks-overview" className="scroll-mt-[calc(var(--site-header,6.5rem)+4.5rem)]">
          <SectionHeading icon="compass" ruled={false}>
            The parks we guide
          </SectionHeading>
          {intro ? (
            <Longform className="mt-4" html={intro} />
          ) : (
            <div className="mt-4 max-w-3xl space-y-3 text-lg leading-relaxed text-ink">
              {(page?.blocks ?? [])
                .filter((block) => block.type === "paragraph")
                .map((block) => (
                  <p key={block.text}>{block.text}</p>
                ))}
            </div>
          )}
        </section>

        <section id="parks-list" className="scroll-mt-[calc(var(--site-header,6.5rem)+4.5rem)]">
          <SectionHeading icon="pin">Each park</SectionHeading>
          <div className="mt-6 grid gap-6">
            {parks.map((park, index) => {
              const photoFirst = index % 2 === 0;
              return (
                <article key={park.id} className="grid overflow-hidden rounded-3xl border border-line bg-card md:grid-cols-2">
                  {park.hero ? (
                    <Photo src={park.hero.src} alt={park.hero.alt || park.name} className={`h-72 w-full object-cover md:h-full md:min-h-[18rem] ${photoFirst ? "" : "md:order-2"}`} />
                  ) : (
                    <div className={`min-h-72 bg-forest ${photoFirst ? "" : "md:order-2"}`} />
                  )}
                  <div className="flex flex-col justify-center p-6 sm:p-8">
                    <p className="text-xs uppercase tracking-[0.16em] text-moss">{park.trips.length === 0 ? "By request" : park.trips.length === 1 ? "1 trip" : `${park.trips.length} trips`}</p>
                    <h3 className="mt-2 font-serif text-3xl tracking-tight text-forest">{destinationName[park.id]}</h3>
                    <p className="mt-3 leading-relaxed text-ink">{park.summary}</p>
                    {park.dek && park.dek !== park.summary ? <p className="mt-3 text-sm leading-relaxed text-muted">{park.dek}</p> : null}
                    <Link href={`${park.path}/`} className="mt-5 inline-flex w-fit rounded-full bg-forest px-4 py-2 text-sm font-semibold text-paper">
                      Read about {park.short}
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        <p className="mt-10">
          <Link href={requestHref()} className="inline-flex rounded-full bg-gold px-5 py-3 text-sm font-semibold text-ink hover:bg-[#efb43a]">
            Request dates
          </Link>
        </p>
      </div>
    </article>
  );
}
