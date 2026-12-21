import { Breadcrumbs } from "@/components/breadcrumbs";
import { LandingCatalog, LandingCatalogResults, LandingCatalogSearch } from "@/components/landing-catalog";
import { PageAlerts, PageCallouts, PlacedPageAlerts } from "@/components/page-alerts";
import { Photo } from "@/components/photo";
import { getOrg, getTrips } from "@/lib/cms";
import { destinationShort } from "@/lib/format";
import { sentenceHeading } from "@/lib/heading";
import { landingLook, landingWash } from "@/lib/landing-look";
import type { LandingDef } from "@/lib/landing-types";
import { collectionScope } from "@/lib/query";
import { itemListJsonLd } from "@/lib/seo";
import { JsonLd } from "@/components/json-ld";
import type { Trip } from "@/lib/types";
import Link from "next/link";

function countLabel(landing: LandingDef, count: number) {
  const camp = landing.catalog?.type === "youth-camp";
  const hike = landing.catalog?.type === "day-hike";
  if (count === 1) return camp ? "1 camp" : hike ? "1 hike" : "1 trip";
  return camp ? `${count} camps` : hike ? `${count} hikes` : `${count} trips`;
}

function withEmail(text: string) {
  const email = "Staff@LastingAdventures.org";
  const parts = text.split(new RegExp(`(${email})`, "i"));
  return parts.map((part, index) =>
    part.toLowerCase() === email.toLowerCase() ? (
      <a key={`${part}-${index}`} href={`mailto:${email}`} className="font-semibold text-forest underline">
        {part}
      </a>
    ) : (
      <span key={`${part}-${index}`}>{part}</span>
    ),
  );
}

function TextLink({ href, className, children }: { href: string; className: string; children: string }) {
  if (href.startsWith("/")) {
    return (
      <Link href={href} className={className}>
        {children}
      </Link>
    );
  }
  if (href.startsWith("#")) {
    return (
      <a href={href} className={className}>
        {children}
      </a>
    );
  }
  return (
    <a href={href} className={className} target="_blank" rel="noreferrer">
      {children}
    </a>
  );
}

export function LandingView({
  landing,
  collection,
  trips,
}: {
  landing: LandingDef;
  collection: { path: string; title: string; empty: string };
  trips: Trip[];
}) {
  const org = getOrg();
  const scope = collectionScope(trips, getTrips());
  const hidden = landing.hidden ?? {};
  const parks = landing.parks
    .map((park) => ({ ...park, count: trips.filter((trip) => trip.destination === park.destination).length }))
    .filter((park) => park.count > 0);
  const look = landingLook(collection.path);
  const showIntro = !hidden.intro;
  const showPricing = !hidden.pricing && Boolean(landing.pricing?.title);
  const showSearch = trips.length > 0 && !hidden.search;
  const placed = landing.alerts ?? [];

  return (
    <LandingCatalog
      trips={trips}
      scope={scope}
      heading={collection.title}
      seller={org.xolaSeller}
      noun={landing.catalog?.type === "youth-camp" ? "camp" : landing.catalog?.type === "day-hike" ? "hike" : "trip"}
      searchHint={
        landing.catalog?.type === "youth-camp"
          ? "Try Yosemite, 6 days, teens…"
          : landing.catalog?.type === "day-hike"
            ? "Try Yosemite, Half Dome, easy…"
            : "Try Yosemite, Half Dome, 4 days…"
      }
    >
      <JsonLd data={itemListJsonLd(trips.map((trip) => ({ name: trip.name, path: trip.path })))} />
      <section className="relative min-h-[24rem] bg-forest sm:min-h-[28rem]">
        <Photo src={landing.image} alt={landing.imageAlt} className="absolute inset-0 h-full w-full object-cover object-[center_82%] sm:object-[center_62%]" />
        <div aria-hidden className="pointer-events-none absolute inset-0" style={{ backgroundColor: landingWash(look.overlayColor, look.overlayOpacity) }} />
        <div className="relative mx-auto flex min-h-[24rem] max-w-6xl flex-col justify-between px-4 pb-16 pt-[max(1.25rem,calc(8.6875rem-var(--site-header,6.625rem)))] sm:min-h-[28rem] sm:pb-24 lg:px-6">
          <Breadcrumbs
            crumbs={[
              { href: "/", label: "Home" },
              { href: `${collection.path}/`, label: collection.title },
            ]}
            tone="light"
          />
          <div className="mt-auto">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-paper">{landing.eyebrow}</p>
            <h1 className="mt-3 max-w-3xl text-balance font-serif text-4xl leading-[1.02] tracking-tight text-paper sm:text-6xl">{sentenceHeading(landing.title)}</h1>
            <p className="mt-3 max-w-xl text-base leading-relaxed text-paper/90 sm:text-lg">{landing.text}</p>
            {landing.primary || landing.secondary ? (
              <div className="mt-5 flex flex-wrap gap-3">
                {landing.primary ? (
                  <TextLink href={landing.primary.href} className="rounded-full bg-gold px-5 py-3 text-sm font-semibold text-ink hover:bg-[#efb43a]">
                    {landing.primary.label}
                  </TextLink>
                ) : null}
                {landing.secondary ? (
                  <TextLink href={landing.secondary.href} className="rounded-full border border-paper/50 px-5 py-3 text-sm font-semibold text-paper hover:bg-paper/10">
                    {landing.secondary.label}
                  </TextLink>
                ) : null}
              </div>
            ) : null}
          </div>
        </div>
      </section>

      <div className={showSearch ? "relative z-10 mx-auto -mt-10 max-w-6xl px-4 sm:-mt-16 lg:px-6" : "mx-auto max-w-6xl px-4 lg:px-6"}>
        <PageAlerts path={collection.path} className={showSearch ? "mb-4" : "pt-6"} skip={placed} skipCallouts />
        <PlacedPageAlerts ids={placed} className={showSearch ? "mb-4" : "pt-6"} />
        {showSearch ? <LandingCatalogSearch /> : null}
      </div>

      {showIntro && showPricing && landing.pricing ? (
        <section className="mx-auto mt-14 max-w-6xl px-4 lg:px-6">
          <div className="grid gap-4 lg:grid-cols-[minmax(0,1.45fr)_minmax(0,0.9fr)] lg:items-stretch">
            <div className="rounded-2xl border border-line bg-card px-5 py-5 sm:px-6">
              <p className="text-xs uppercase tracking-[0.16em] text-gold-deep">{landing.intro.kicker}</p>
              <h2 className="mt-1 font-serif text-3xl leading-tight tracking-tight text-forest">{sentenceHeading(landing.intro.title)}</h2>
              <p className="mt-4 leading-relaxed text-ink">{withEmail(landing.intro.text)}</p>
              {landing.intro.highlights?.some((item) => item.trim()) ? (
                <ul className="mt-5 space-y-2 text-sm leading-relaxed text-ink">
                  {landing.intro.highlights.filter((item) => item.trim()).map((item) => (
                    <li key={item} className="flex gap-3">
                      <span aria-hidden className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-gold-deep" />
                      <span>{withEmail(item)}</span>
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>
            <div className="flex h-full flex-col rounded-2xl border border-line bg-card px-5 py-5 text-center sm:px-6">
              <p className="text-xs uppercase tracking-[0.16em] text-gold-deep">{landing.pricing.kicker}</p>
              <h2 className="mt-1 text-lg font-medium leading-snug text-forest">{sentenceHeading(landing.pricing.title)}</h2>
              {landing.pricing.text ? <p className="mt-2 text-sm leading-relaxed text-muted">{landing.pricing.text}</p> : null}
              {landing.pricing.rows.length > 0 ? (
                <dl className="mt-5 divide-y divide-line text-left text-sm">
                  {landing.pricing.rows.map((row) => (
                    <div key={row.label} className="flex items-baseline justify-between gap-6 py-2">
                      <dt className="text-muted">{row.label}</dt>
                      <dd className="text-right text-ink">{row.value}</dd>
                    </div>
                  ))}
                </dl>
              ) : null}
              {landing.pricing.cta ? (
                <div className="mt-auto pt-5">
                  <TextLink href={landing.pricing.cta.href} className="inline-flex rounded-full bg-gold px-5 py-2.5 text-sm font-semibold text-ink hover:bg-[#efb43a]">
                    {landing.pricing.cta.label}
                  </TextLink>
                </div>
              ) : null}
            </div>
          </div>
        </section>
      ) : (
        <>
          {showIntro ? (
            <section className="mx-auto mt-14 max-w-3xl px-4 text-center lg:px-6">
              <p className="text-xs uppercase tracking-[0.16em] text-gold-deep">{landing.intro.kicker}</p>
              <h2 className="mt-1 font-serif text-3xl leading-tight tracking-tight text-forest sm:text-4xl">{sentenceHeading(landing.intro.title)}</h2>
              <p className="mt-4 leading-relaxed text-ink">{withEmail(landing.intro.text)}</p>
              {landing.intro.highlights?.some((item) => item.trim()) ? (
                <ul className="mx-auto mt-5 max-w-2xl space-y-2 text-left text-sm leading-relaxed text-ink">
                  {landing.intro.highlights.filter((item) => item.trim()).map((item) => (
                    <li key={item} className="flex gap-3">
                      <span aria-hidden className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-gold-deep" />
                      <span>{withEmail(item)}</span>
                    </li>
                  ))}
                </ul>
              ) : null}
            </section>
          ) : null}

          {showPricing && landing.pricing ? (
            <section className="mx-auto mt-10 max-w-xl px-4 lg:px-6">
              <div className="rounded-2xl border border-line bg-card px-5 py-5 text-center sm:px-6">
                <p className="text-xs uppercase tracking-[0.16em] text-gold-deep">{landing.pricing.kicker}</p>
                <h2 className="mt-1 text-lg font-medium leading-snug text-forest">{sentenceHeading(landing.pricing.title)}</h2>
                {landing.pricing.text ? <p className="mt-2 text-sm leading-relaxed text-muted">{landing.pricing.text}</p> : null}
                {landing.pricing.rows.length > 0 ? (
                  <dl className="mt-5 divide-y divide-line text-left text-sm">
                    {landing.pricing.rows.map((row) => (
                      <div key={row.label} className="flex items-baseline justify-between gap-6 py-2">
                        <dt className="text-muted">{row.label}</dt>
                        <dd className="text-right text-ink">{row.value}</dd>
                      </div>
                    ))}
                  </dl>
                ) : null}
                {landing.pricing.cta ? (
                  <TextLink href={landing.pricing.cta.href} className="mt-5 inline-flex rounded-full bg-gold px-5 py-2.5 text-sm font-semibold text-ink hover:bg-[#efb43a]">
                    {landing.pricing.cta.label}
                  </TextLink>
                ) : null}
              </div>
            </section>
          ) : null}
        </>
      )}

      {!hidden.parks && parks.length > 0 ? (
        <section className="mx-auto mt-14 max-w-6xl px-4 lg:px-6">
          <div className="rounded-3xl border border-line bg-card px-5 py-6 sm:px-8 sm:py-8">
            <p className="text-xs uppercase tracking-[0.16em] text-gold-deep">{landing.parksKicker}</p>
            <h2 className="mt-2 font-serif text-4xl tracking-tight text-forest">{sentenceHeading(landing.parksTitle)}</h2>
            <p className="mt-4 max-w-3xl leading-relaxed text-ink">{landing.parksText}</p>
            <ul className={`mt-8 grid gap-4 sm:grid-cols-2 ${parks.length >= 4 ? "lg:grid-cols-4" : parks.length === 2 ? "lg:grid-cols-2" : "lg:grid-cols-3"}`}>
              {parks.map((park) => (
                <li key={park.destination}>
                  <Link href={park.href} className="group block h-full overflow-hidden rounded-3xl border border-line bg-paper hover:border-moss">
                    <Photo src={park.image} alt="" className="h-44 w-full object-cover transition duration-500 group-hover:scale-[1.03]" />
                    <div className="p-4">
                      <p className="text-xs uppercase tracking-[0.14em] text-moss">{countLabel(landing, park.count)}</p>
                      <h3 className="mt-1 font-serif text-2xl tracking-tight text-forest">{destinationShort[park.destination]}</h3>
                      <p className="mt-2 text-sm leading-relaxed text-muted">{park.text}</p>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      {!hidden.ways && landing.ways.length > 0 ? (
        <section className="mx-auto mt-14 max-w-6xl px-4 lg:px-6">
          <h2 className="font-serif text-4xl tracking-tight text-forest">{sentenceHeading(landing.waysTitle)}</h2>
          <ul className="mt-6 grid gap-4 md:grid-cols-3">
            {landing.ways.map((way) => (
              <li key={way.title}>
                <Link href={way.href} className="group flex h-full flex-col overflow-hidden rounded-3xl border border-line bg-card hover:border-moss">
                  <Photo src={way.image} alt="" className="h-48 w-full object-cover transition duration-500 group-hover:scale-[1.03]" />
                  <div className="flex flex-1 flex-col p-5">
                    <p className="text-xs uppercase tracking-[0.16em] text-moss">{way.eyebrow}</p>
                    <h3 className="mt-2 font-serif text-3xl tracking-tight text-forest">{sentenceHeading(way.title)}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-muted">{way.text}</p>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {!hidden.feature && landing.feature.title ? (
        <section className="mx-auto mt-14 max-w-6xl px-4 lg:px-6">
          <div className="grid overflow-hidden rounded-3xl border border-line bg-card md:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]">
            <Photo src={landing.feature.image} alt={landing.feature.imageAlt} className="h-72 w-full object-cover md:h-full" />
            <div className="flex flex-col justify-center p-6 sm:p-8">
              <p className="text-xs uppercase tracking-[0.16em] text-moss">{landing.feature.eyebrow}</p>
              <h2 className="mt-2 font-serif text-4xl tracking-tight text-forest">{sentenceHeading(landing.feature.title)}</h2>
              <p className="mt-3 text-sm leading-relaxed text-muted">{landing.feature.text}</p>
              <div className="mt-5 flex flex-wrap gap-3">
                {landing.feature.links.map((link, index) => (
                  <TextLink
                    key={link.href}
                    href={link.href}
                    className={index === 0 ? "rounded-full bg-forest px-4 py-2 text-sm font-semibold text-paper" : "rounded-full border border-line px-4 py-2 text-sm font-semibold text-forest"}
                  >
                    {link.label}
                  </TextLink>
                ))}
              </div>
            </div>
          </div>
        </section>
      ) : null}

      {hidden.trips ? null : (
        <section id="camps" className="mx-auto max-w-6xl scroll-mt-28 px-4 py-14 lg:px-6">
          <PageCallouts path={collection.path} className="mb-8" skip={placed} />
          <PlacedPageAlerts ids={placed} callouts className="mb-8" />
          {trips.length > 0 ? <LandingCatalogResults listTitle={landing.listTitle} /> : <p className="text-muted">{collection.empty}</p>}
        </section>
      )}

      {!hidden.quote && landing.quote.text ? (
        <section className="mx-auto mt-4 max-w-3xl px-4 text-center lg:px-6">
          <blockquote className="font-serif text-3xl leading-snug tracking-tight text-forest sm:text-4xl">“{landing.quote.text}”</blockquote>
          <p className="mt-4 text-sm text-muted">{landing.quote.who}</p>
        </section>
      ) : null}

      {!hidden.story && landing.story.title ? (
        <section className="home-story-band home-secondary-footer mt-14 grid w-full sm:grid-cols-2">
          <div className="relative min-h-72 overflow-hidden sm:min-h-96">
            <Photo src={landing.story.image} alt={landing.story.imageAlt} className="absolute inset-0 h-full w-full object-cover object-[center_20%]" />
          </div>
          <div className="flex items-center px-6 py-12 sm:px-10 lg:px-16">
            <div className="max-w-xl">
              <p className="text-xs uppercase tracking-[0.16em] text-gold-deep">{landing.story.kicker}</p>
              <h2 className="mt-2 font-serif text-4xl tracking-tight">{sentenceHeading(landing.story.title)}</h2>
              <p className="mt-4 leading-relaxed text-ink">{landing.story.text}</p>
              {landing.story.href && landing.story.linkLabel ? (
                <TextLink href={landing.story.href} className="mt-6 inline-flex w-fit rounded-full bg-forest px-4 py-2 text-sm font-semibold text-paper">
                  {landing.story.linkLabel}
                </TextLink>
              ) : null}
            </div>
          </div>
        </section>
      ) : null}
    </LandingCatalog>
  );
}
