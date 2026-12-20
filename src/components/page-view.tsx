import { PageAlerts } from "@/components/page-alerts";
import { Accordion } from "@/components/controls";
import { Icon } from "@/components/icon";
import { FaqStory } from "@/components/faq-story";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { JsonLd } from "@/components/json-ld";
import { Longform } from "@/components/longform";
import { TripStory } from "@/components/trip-story";
import { GearPage } from "@/components/gear-page";
import { MeetingLocations } from "@/components/meeting-locations";
import { PartnersPage } from "@/components/partners-page";
import { TeamPage } from "@/components/team-page";
import { DifficultyTabs } from "@/components/difficulty-tabs";
import { PackageCard } from "@/components/package-card";
import { OrgProgramGrid, OrgProgramPhotos } from "@/components/org-programs";
import { orgProgramByPath } from "@/content/org-site";
import { RequestForm } from "@/components/request-form";
import { difficultyCopy, pages, resourceLinks } from "@/content/site";
import { getJournalPosts, getOrg, getPageLayout, getTrips } from "@/lib/cms";
import { isOrgSite } from "@/lib/site-mode";
import { formatHubBody } from "@/lib/format-hub";
import { sentenceHeading } from "@/lib/heading";
import { getLongformHtml, leadImage } from "@/lib/longform";
import { JournalBrowser } from "@/components/journal-browser";
import { difficultyLabel, difficultyRank } from "@/lib/format";
import { faqJsonLd } from "@/lib/seo";
import { placedAlertIds } from "@/lib/alerts";
import { layoutHasSections } from "@/lib/trip-layout";
import type { PageDef } from "@/lib/types";
import Link from "next/link";

export function PageView({ page, initialTripId }: { page: PageDef; initialTripId?: string }) {
  const org = getOrg();
  const nonprofit = isOrgSite();
  const program = nonprofit ? orgProgramByPath(page.path) : null;
  const programIndex = nonprofit && page.path === "/programs";
  const journalLanding = page.path === "/blog";
  const aboutHome = page.path === "/about-lasting-adventures";
  const meeting = page.path === "/resources/frequent-meeting-locations";
  const wide = journalLanding || aboutHome || meeting;
  const crumbs = [
    { href: "/", label: "Home" },
    { href: `${page.path}/`, label: page.title },
  ];
  const body = getLongformHtml(page.path);
  const story = body && !aboutHome && page.template !== "faq" ? formatHubBody(body, page.title) : body;
  const layout = getPageLayout(page.path);
  const gearPage = page.path === "/resources/equipment-lists" || page.path === "/resources/guide-approved-backpacking-gear";
  const teamPage = page.path === "/about-lasting-adventures/meet-our-team";
  const partnersPage = page.path === "/about-lasting-adventures/partners-in-adventure-sponsors";
  const structured = Boolean(layout && layoutHasSections(layout) && !gearPage && !teamPage && page.template !== "faq" && !meeting && !partnersPage);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 lg:px-6">
      {page.faqs ? <JsonLd data={faqJsonLd(page.faqs)} /> : null}
      <Breadcrumbs crumbs={crumbs} />
      {page.kicker ? <p className="mt-6 text-xs uppercase tracking-[0.16em] text-moss">{page.kicker}</p> : null}
      <h1 className="mt-2 max-w-3xl font-serif text-4xl tracking-tight text-forest sm:text-5xl">{sentenceHeading(page.title)}</h1>
      <PageAlerts path={page.path} skip={structured && layout ? placedAlertIds(layout.modules) : []} />
      {program ? <OrgProgramPhotos program={program} /> : null}
      {programIndex ? (
        <div className="mt-8">
          <OrgProgramGrid />
        </div>
      ) : null}
      <div className={wide ? "mt-8" : "mt-8 grid gap-10 lg:grid-cols-[minmax(0,1fr)_300px]"}>
        <div className={aboutHome ? "about-story" : undefined}>
          {aboutHome ? <AboutIntro /> : null}
          {structured && layout ? (
            <TripStory layout={layout} tripName={page.title} seller={org.xolaSeller} />
          ) : gearPage ? (
            <GearPage initial={page.path.includes("guide-approved") ? "gear" : "lists"} />
          ) : teamPage && body ? (
            <TeamPage html={body} />
          ) : page.template === "faq" && body ? (
            <FaqStory html={body} />
          ) : meeting && body ? (
            <MeetingLocations html={body} />
          ) : partnersPage ? (
            <PartnersPage />
          ) : story ? (
            <Longform html={story} />
          ) : (
            <Blocks page={page} />
          )}
          {page.template === "faq" && page.faqs && !body ? <FaqList faqs={page.faqs} /> : null}
          {page.catalog ? <ProgramCatalog page={page} /> : null}
          {page.template === "difficulty" ? <DifficultyGuide /> : null}
          {page.template === "directory" ? <Directory page={page} /> : null}
          {page.template === "request" || page.template === "contact" ? (
            <div className="mt-8">
              <RequestForm trips={getTrips()} initialTripId={initialTripId} email={org.email} phoneDisplay={org.phoneDisplay} />
            </div>
          ) : null}
          {aboutHome ? <AboutMore org={org} /> : null}
        </div>
        {wide ? null : (
          <aside className="z-10 h-fit rounded-3xl bg-forest p-5 text-paper lg:sticky lg:top-[calc(var(--site-header,6.5rem)+1rem)]">
            <p className="text-xs uppercase tracking-[0.16em] text-gold">Office</p>
            <p className="mt-3 font-serif text-3xl">{org.phoneDisplay}</p>
            <a href={`mailto:${org.email}`} className="mt-2 block text-sm text-paper/80 hover:underline">
              {org.email}
            </a>
            <p className="mt-3 text-sm text-paper/80">
              {org.street}
              <br />
              {org.locality}, {org.region} {org.postalCode}
            </p>
            {nonprofit ? (
              <div className="mt-5 flex flex-col gap-2">
                <Link href="/scholarships/" className="inline-flex justify-center rounded-full bg-gold px-4 py-2 text-sm font-semibold text-ink">
                  Scholarships
                </Link>
                <Link href="/donate/" className="inline-flex justify-center rounded-full border border-paper/30 px-4 py-2 text-sm font-semibold text-paper">
                  Donate
                </Link>
              </div>
            ) : (
              <Link href="/trip-finder/" className="mt-5 inline-flex rounded-full bg-gold px-4 py-2 text-sm font-semibold text-ink">
                Find a trip
              </Link>
            )}
          </aside>
        )}
      </div>
      {page.path === "/blog" ? <JournalIndex /> : null}
    </div>
  );
}

function Blocks({ page }: { page: PageDef }) {
  return (
    <div className="space-y-4">
      {page.blocks.map((block, index) => {
        if (block.type === "paragraph") {
          return (
            <p key={index} className="prose-measure text-lg leading-relaxed">
              {block.text}
            </p>
          );
        }
        if (block.type === "heading") {
          return (
            <h2 key={index} className="pt-4 font-serif text-2xl text-forest">
              {sentenceHeading(block.text)}
            </h2>
          );
        }
        if (block.type === "list") {
          return (
            <ul key={index} className="list-disc space-y-2 pl-5 text-[15px] leading-relaxed">
              {block.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          );
        }
        if (block.type === "links") {
          return (
            <ul key={index} className="grid gap-2 sm:grid-cols-2">
              {block.items.map((item) => {
                const className = "block rounded-2xl border border-line bg-card px-4 py-3 hover:border-moss";
                const body = (
                  <>
                    <span className="font-medium text-forest">{item.label}</span>
                    {item.note ? <span className="mt-1 block text-sm text-muted">{item.note}</span> : null}
                  </>
                );
                return (
                  <li key={item.href}>
                    {item.href.startsWith("http") ? (
                      <a href={item.href} className={className} target="_blank" rel="noreferrer">
                        {body}
                      </a>
                    ) : (
                      <Link href={item.href} className={className}>
                        {body}
                      </Link>
                    )}
                  </li>
                );
              })}
            </ul>
          );
        }
        return (
          <p key={index} className="rounded-2xl bg-sage px-4 py-3 text-sm leading-relaxed text-forest">
            {block.text}
          </p>
        );
      })}
    </div>
  );
}

function ProgramCatalog({ page }: { page: PageDef }) {
  const org = getOrg();
  const trips = getTrips().filter((trip) => {
    if (page.catalog?.destination && trip.destination !== page.catalog.destination) return false;
    if (page.catalog?.type && trip.type !== page.catalog.type) return false;
    if (page.catalog?.audience && !trip.audience.includes(page.catalog.audience)) return false;
    return true;
  });
  if (trips.length === 0) {
    return <p className="mt-8 text-muted">Dates for this program are set with the office.</p>;
  }
  return (
    <div className="mt-8 grid gap-4">
      {trips.map((trip) => (
        <PackageCard key={trip.id} trip={trip} seller={org.xolaSeller} />
      ))}
    </div>
  );
}

function FaqList({ faqs }: { faqs: { question: string; answer: string }[] }) {
  return (
    <Accordion
      variant="faq"
      items={faqs.map((faq) => ({
        title: faq.question,
        body: <p className="max-w-2xl text-sm leading-relaxed text-muted">{faq.answer}</p>,
      }))}
    />
  );
}

function AboutIntro() {
  const facts = [
    ["1997", "Guiding since"],
    ["5", "National parks"],
    ["5,500", "Youth on trail"],
    ["10,700", "Guests guided"],
  ];
  return (
    <div className="mb-8">
      <p className="max-w-2xl text-lg leading-relaxed text-ink">
        Guided trips pay for the youth work. Since 1997 the same nonprofit has taken people into five national parks, and used that work to help more young people get outdoors.
      </p>
      <dl className="mt-8 grid grid-cols-2 gap-x-6 gap-y-5 border-y border-line py-5 sm:grid-cols-4">
        {facts.map(([value, label]) => (
          <div key={label} className="border-t-2 border-gold pt-3">
            <dt className="font-serif text-3xl tracking-tight text-ink">{value}</dt>
            <dd className="mt-1 text-sm text-ink">{label}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

function AboutMore({ org }: { org: ReturnType<typeof getOrg> }) {
  const columns = [
    {
      label: "The organization",
      links: [
        { href: "/about-lasting-adventures/our-mission/", label: "Our mission", note: "Skills, attitudes, and memories that last" },
        { href: "/about-lasting-adventures/meet-our-team/", label: "Our guides", note: "Guides and camp staff" },
        { href: "/about-lasting-adventures/top-rated-backpacking-guide-service-reviews/", label: "Reviews", note: "Travelers’ Choice, 2012–2024" },
        { href: "/about-lasting-adventures/partners-in-adventure-sponsors/", label: "Partners", note: "Sponsors who outfit the trips" },
        { href: "/about-lasting-adventures/lasting-adventures-employment/", label: "Work with us", note: "Seasonal guide jobs" },
        { href: "/blog/", label: "Blogs", note: "Trip reports and park notes" },
      ],
    },
    {
      label: "Programs and support",
      links: [
        { href: "/about-lasting-adventures/adventure-based-programming/", label: "Adventure-based programming", note: "Youth programs in the parks" },
        { href: "/outdoor-education-programs/", label: "School programs", note: "Outdoor education for groups" },
        { href: "/about-lasting-adventures/non-profit-programs-causes-we-support/", label: "Our giving", note: "Programs and causes we support" },
        { href: "https://lastingadventures.org/scholarships/", label: "Scholarships", note: "Help a young person join a camp" },
        { href: "https://lastingadventures.org/donate/", label: "Donate", note: "Gifts to the 501(c)(3)" },
        { href: "https://lastingadventures.org/", label: "The nonprofit", note: "lastingadventures.org" },
        { href: "/about-lasting-adventures/contact/", label: "Contact", note: "The Groveland office" },
      ],
    },
  ];
  return (
    <section className="mt-14 overflow-hidden rounded-3xl border border-line bg-card" aria-labelledby="more-about">
      <div className="px-5 pb-4 pt-5">
        <h2 id="more-about" className="font-serif text-2xl tracking-tight text-forest">
          More about us
        </h2>
        <p className="mt-1 max-w-xl text-sm leading-relaxed text-muted">The organization, the programs, and ways to take part.</p>
      </div>
      <div className="grid border-t border-line md:grid-cols-2">
        {columns.map((column) => (
          <div key={column.label} className="px-3 py-3 md:border-r md:border-line md:last:border-r-0">
            <p className="px-2 pb-1 text-xs font-semibold uppercase tracking-[0.14em] text-moss">{column.label}</p>
            <div className="grid">
              {column.links.map((link) => {
                const className = "flex items-center justify-between gap-3 rounded-2xl px-3 py-2.5 text-ink hover:bg-sage";
                const body = (
                  <>
                    <span className="min-w-0">
                      <span className="block text-sm font-semibold">{link.label}</span>
                      <span className="mt-0.5 block text-xs leading-snug text-muted">{link.note}</span>
                    </span>
                    <Icon name="chevron-right" className="h-4 w-4 shrink-0 text-moss" />
                  </>
                );
                return link.href.startsWith("http") ? (
                  <a key={link.href} href={link.href} className={className} target="_blank" rel="noreferrer">
                    {body}
                  </a>
                ) : (
                  <Link key={link.href} href={link.href} className={className}>
                    {body}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-line px-5 py-4 text-sm">
        <a href={`tel:${org.phoneTel}`} className="font-semibold text-ink hover:underline">
          {org.phoneDisplay}
        </a>
        <a href={`mailto:${org.email}`} className="text-ink hover:underline">
          {org.email}
        </a>
        <Link href="/trip-finder/" className="ml-auto inline-flex rounded-full bg-gold px-3 py-1.5 text-xs font-semibold text-ink hover:bg-[#efb43a]">
          Find a trip
        </Link>
      </div>
    </section>
  );
}

function JournalIndex() {
  const posts = getJournalPosts().map((post) => ({
    path: post.path,
    title: post.title,
    description: post.description,
    publishedAt: post.publishedAt,
    author: post.author,
    tags: post.tags,
    image: leadImage(post.path) || post.image || null,
  }));
  if (posts.length === 0) return null;
  return <JournalBrowser posts={posts} />;
}

function Directory({ page }: { page: PageDef }) {
  const links =
    page.path === "/resources"
      ? resourceLinks
      : pages
          .filter((item) => item.path.startsWith(`${page.path}/`))
          .map((item) => ({ href: `${item.path}/`, label: item.title, note: item.description }));

  if (links.length === 0) return null;
  return (
    <ul className="mt-8 grid gap-2">
      {links.map((link) => (
        <li key={link.href}>
          <Link href={link.href} className="block rounded-2xl border border-line bg-card px-4 py-3 hover:border-moss">
            <span className="font-medium text-forest">{link.label}</span>
            {link.note ? <span className="mt-1 block text-sm text-muted">{link.note}</span> : null}
          </Link>
        </li>
      ))}
    </ul>
  );
}

function DifficultyGuide() {
  const trips = getTrips();
  const groups = difficultyCopy
    .map((item) => ({
      id: item.level,
      label: difficultyLabel[item.level],
      rank: difficultyRank[item.level],
      text: item.text,
      trips: trips.filter((trip) => trip.difficulty === item.level),
    }))
    .filter((group) => group.trips.length > 0);

  return <DifficultyTabs groups={groups} seller={getOrg().xolaSeller} />;
}
