import { Breadcrumbs } from "@/components/breadcrumbs";
import { Longform } from "@/components/longform";
import { TripadvisorReviews } from "@/components/tripadvisor-reviews";
import { TripStory } from "@/components/trip-story";
import { formatHubBody } from "@/lib/format-hub";
import { getCollection, getLongformIndex, getOrg, getPage, getPageLayout, type LongformMeta } from "@/lib/cms";
import { layoutHasSections } from "@/lib/trip-layout";
import { isOrgSite } from "@/lib/site-mode";
import { tripadvisorPageQuotes } from "@/lib/tripadvisor-reviews";
import Link from "next/link";

function ancestorLabel(path: string) {
  return getPage(path)?.title ?? getCollection(path)?.title ?? getLongformIndex().find((entry) => entry.path === path)?.title ?? null;
}

export function LongformArticle({ article, html }: { article: LongformMeta; html: string }) {
  const journal = article.path.startsWith("/blog/");
  const org = journal ? null : getOrg();
  const layout = getPageLayout(article.path);
  const structured = Boolean(layout && layoutHasSections(layout));
  const tripadvisor = !journal && !isOrgSite() && article.path === "/about-lasting-adventures/top-rated-backpacking-guide-service-reviews" ? tripadvisorPageQuotes() : null;
  const articleBody = structured && layout ? <TripStory layout={layout} tripName={article.title} seller={getOrg().xolaSeller} /> : <Longform html={formatHubBody(html, article.title)} />;
  const crumbs = [{ href: "/", label: "Home" }];
  const parts = article.path.split("/").filter(Boolean);
  let built = "";
  parts.forEach((part, index) => {
    built += `/${part}`;
    const last = index === parts.length - 1;
    const label = last ? article.title : ancestorLabel(built);
    if (label) crumbs.push({ href: `${built}/`, label });
  });

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 lg:px-6">
      <Breadcrumbs crumbs={crumbs} />
      <h1 className="mt-6 max-w-3xl font-serif text-4xl tracking-tight text-forest sm:text-5xl">{article.title}</h1>
      <div className={journal ? "mt-8" : "mt-8 grid gap-10 lg:grid-cols-[minmax(0,1fr)_300px]"}>
        {tripadvisor ? (
          <div>
            {articleBody}
            <TripadvisorReviews block={tripadvisor} embedded />
          </div>
        ) : (
          articleBody
        )}
        {org ? (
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
            <Link href={isOrgSite() ? "/programs/" : "/trip-finder/"} className="mt-5 inline-flex rounded-full bg-gold px-4 py-2 text-sm font-semibold text-ink">
              {isOrgSite() ? "See the programs" : "Find a trip"}
            </Link>
          </aside>
        ) : null}
      </div>
    </div>
  );
}
