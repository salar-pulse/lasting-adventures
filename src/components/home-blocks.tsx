import { PlacedAlert } from "@/components/page-alerts";
import { HeroRotator } from "@/components/hero-rotator";
import { HeroSearch } from "@/components/hero-search";
import { HomeReviews } from "@/components/home-reviews";
import { TripadvisorReviews } from "@/components/tripadvisor-reviews";
import { OpenGuide } from "@/components/open-guide";
import { Photo } from "@/components/photo";
import { TripCardList } from "@/components/trip-card-list";
import { destinations } from "@/content/site";
import { sentenceHeading } from "@/lib/heading";
import type { HomeSection } from "@/lib/home-sections";
import type { HomeReviewBlock } from "@/lib/google-review-types";
import type { TripadvisorHomeBlock } from "@/lib/tripadvisor-review-types";
import type { Trip } from "@/lib/types";
import Link from "next/link";
import type { ReactNode } from "react";

function TextLink({ href, className, children }: { href: string; className: string; children: ReactNode }) {
  if (href.startsWith("/")) {
    return (
      <Link href={href} className={className}>
        {children}
      </Link>
    );
  }
  return (
    <a href={href} className={className} target="_blank" rel="noreferrer">
      {children}
    </a>
  );
}

export function HomeBlocks({
  sections,
  trips,
  org,
  reviews,
  tripadvisor,
}: {
  sections: HomeSection[];
  trips: Trip[];
  org: { heroImage: string; xolaSeller: string };
  reviews: HomeReviewBlock | null;
  tripadvisor: TripadvisorHomeBlock | null;
}) {
  const byId = new Map(trips.map((trip) => [trip.id, trip]));
  const visible = sections.filter((section) => !section.hidden);
  return (
    <>
      {visible.map((section, index) => {
        const previous = visible[index - 1];
        if (section.type === "alert") {
          return (
            <div key={section.id} className="mx-auto max-w-6xl px-4 pt-6 lg:px-6">
              <PlacedAlert alertId={section.alertId} />
            </div>
          );
        }
        if (section.type === "hero") {
          return (
            <HeroRotator
              key={section.id}
              slides={section.slides}
              pace={section.pace}
              poster={org.heroImage}
              overlayColor={section.overlayColor}
              overlayOpacity={section.overlayOpacity}
            />
          );
        }
        if (section.type === "search") {
          const overlap = previous?.type === "hero";
          return (
            <div key={section.id} className={overlap ? "relative z-10 mx-auto -mt-4 max-w-6xl px-4 sm:-mt-20 lg:px-6" : "relative z-10 mx-auto max-w-6xl px-4 pt-10 lg:px-6"}>
              <HeroSearch trips={trips} />
            </div>
          );
        }
        if (section.type === "trips") {
          const chosen = section.tripIds.map((id) => byId.get(id)).filter((trip): trip is Trip => Boolean(trip));
          return (
            <section key={section.id} className="mx-auto max-w-6xl px-4 py-14 lg:px-6">
              <TripCardList
                trips={chosen}
                seller={org.xolaSeller}
                initial={section.cards}
                eyebrow={section.eyebrow}
                title={sentenceHeading(section.title)}
                linkLabel={section.linkLabel}
                linkHref={section.linkHref}
              />
            </section>
          );
        }
        if (section.type === "tiles") {
          return (
            <section key={section.id} className={`mx-auto grid max-w-6xl gap-4 px-4 sm:grid-cols-3 lg:px-6 ${previous?.type === "search" ? "mt-10 sm:mt-14" : "mt-10"}`}>
              {section.tiles.map((tile) => (
                <TextLink key={tile.href + tile.title} href={tile.href} className="flex h-full flex-col overflow-hidden rounded-3xl border border-line bg-card hover:border-moss">
                  {tile.image ? <Photo src={tile.image} alt="" className="h-44 w-full object-cover" /> : null}
                  <div className="p-5">
                    <p className="text-xs uppercase tracking-[0.16em] text-moss">{tile.eyebrow}</p>
                    <h2 className="mt-2 font-serif text-3xl tracking-tight text-forest">{sentenceHeading(tile.title)}</h2>
                    <p className="mt-2 text-sm leading-relaxed text-muted">{tile.text}</p>
                  </div>
                </TextLink>
              ))}
            </section>
          );
        }
        if (section.type === "feature") {
          return (
            <section key={section.id} className="mx-auto mt-14 max-w-6xl px-4 lg:px-6">
              <div className="grid overflow-hidden rounded-3xl border border-line bg-card md:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
                <Photo src={section.feature.image} alt={section.feature.imageAlt} className="h-64 w-full object-cover md:h-full" />
                <div className="flex flex-col justify-center p-6 sm:p-8">
                  <p className="text-xs uppercase tracking-[0.16em] text-moss">{section.feature.eyebrow}</p>
                  <h2 className="mt-2 font-serif text-4xl tracking-tight text-forest">{sentenceHeading(section.feature.title)}</h2>
                  <p className="mt-3 text-sm leading-relaxed text-muted">{section.feature.text}</p>
                  <div className="mt-5 flex flex-wrap gap-3">
                    {section.feature.links.map((link, linkIndex) => (
                      <TextLink
                        key={link.href}
                        href={link.href}
                        className={linkIndex === 0 ? "rounded-full bg-forest px-4 py-2 text-sm font-semibold text-paper" : "rounded-full border border-line px-4 py-2 text-sm font-semibold text-forest"}
                      >
                        {link.label}
                      </TextLink>
                    ))}
                  </div>
                </div>
              </div>
            </section>
          );
        }
        if (section.type === "parks") {
          return (
            <section key={section.id} className="mx-auto max-w-6xl px-4 py-16 lg:px-6">
              <h2 className="font-serif text-4xl tracking-tight text-forest">{sentenceHeading(section.title)}</h2>
              {section.text ? <p className="mt-2 max-w-2xl text-muted">{section.text}</p> : null}
              <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
                {destinations.map((destination) => {
                  const count = trips.filter((trip) => trip.destination === destination.id).length;
                  return (
                    <li key={destination.id}>
                      <Link href={`${destination.path}/`} className="block h-full rounded-2xl border border-line bg-card p-4 hover:border-pine">
                        <h3 className="font-serif text-2xl tracking-tight text-forest">{destination.short}</h3>
                        <p className="mt-1 text-sm text-muted">{count === 0 ? "By request" : count === 1 ? "1 trip" : `${count} trips`}</p>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </section>
          );
        }
        if (section.type === "wizard") {
          return (
            <section key={section.id} className="mx-auto max-w-6xl px-4 pb-4 lg:px-6">
              <div className="rounded-3xl border border-line bg-card px-6 py-8 sm:px-10">
                <h2 className="font-serif text-4xl tracking-tight text-forest">{sentenceHeading(section.title)}</h2>
                {section.text ? <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted">{section.text}</p> : null}
                <div className="mt-5 flex flex-wrap gap-3">
                  <TextLink href={section.primaryHref} className="rounded-full bg-forest px-4 py-2 text-sm font-semibold text-paper">
                    {section.primaryLabel}
                  </TextLink>
                  {section.secondaryLabel ? <OpenGuide className="rounded-full border border-line px-4 py-2 text-sm font-semibold text-forest">{section.secondaryLabel}</OpenGuide> : null}
                </div>
              </div>
            </section>
          );
        }
        if (section.type === "reviews") {
          if (!reviews && !tripadvisor) return null;
          return (
            <div key={section.id}>
              {reviews ? <HomeReviews block={reviews} /> : null}
              {tripadvisor ? <TripadvisorReviews block={tripadvisor} /> : null}
            </div>
          );
        }
        if (section.type === "story") {
          const closing = index === visible.length - 1;
          return (
            <section key={section.id} className={`home-story-band grid w-full sm:grid-cols-2 ${closing ? "home-secondary-footer" : "my-16"}`}>
              <div className="relative min-h-72 overflow-hidden sm:min-h-96">
                <Photo src={section.story.image} alt="" className="absolute inset-0 h-full w-full object-cover object-[center_20%]" />
              </div>
              <div className="flex items-center px-6 py-12 sm:px-10 lg:px-16">
                <div className="max-w-xl">
                  <p className="text-xs uppercase tracking-[0.16em] text-gold-deep">{section.story.kicker}</p>
                  <h2 className="mt-2 font-serif text-4xl tracking-tight">{sentenceHeading(section.story.title)}</h2>
                  <p className="mt-4 leading-relaxed text-ink">{section.story.text}</p>
                  <TextLink href={section.story.href} className="mt-6 inline-flex w-fit rounded-full bg-forest px-4 py-2 text-sm font-semibold text-paper">
                    {section.story.linkLabel}
                  </TextLink>
                </div>
              </div>
            </section>
          );
        }
        return (
          <section key={section.id} className="mx-auto max-w-6xl px-4 py-10 lg:px-6">
            {section.eyebrow ? <p className="text-xs uppercase tracking-[0.16em] text-moss">{section.eyebrow}</p> : null}
            {section.title ? <h2 className="mt-1 font-serif text-4xl tracking-tight text-forest">{sentenceHeading(section.title)}</h2> : null}
            {section.text ? <p className="mt-3 max-w-2xl leading-relaxed text-muted">{section.text}</p> : null}
            {section.linkLabel && section.linkHref ? (
              <TextLink href={section.linkHref} className="mt-5 inline-flex rounded-full bg-forest px-4 py-2 text-sm font-semibold text-paper">
                {section.linkLabel}
              </TextLink>
            ) : null}
          </section>
        );
      })}
    </>
  );
}
