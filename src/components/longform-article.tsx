import { PageAlerts } from "@/components/page-alerts";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { Accordion, SectionHeading } from "@/components/controls";
import { Longform } from "@/components/longform";
import { TripadvisorReviews } from "@/components/tripadvisor-reviews";
import { TripStory } from "@/components/trip-story";
import { getBlogPostByPath } from "@/lib/blog";
import { formatJournalDate } from "@/lib/format";
import { formatHubBody } from "@/lib/format-hub";
import { sentenceHeading } from "@/lib/heading";
import { getCollection, getLongformIndex, getOrg, getPage, getPageLayout, type LongformMeta } from "@/lib/cms";
import { listSiteFaqs } from "@/lib/site-faq-list";
import { faqBody, resolveSiteFaq, type ChosenFaq } from "@/lib/site-faqs";
import { placedAlertIds } from "@/lib/alerts";
import { layoutHasSections, type TripLayout } from "@/lib/trip-layout";
import { isOrgSite } from "@/lib/site-mode";
import { tripadvisorPageQuotes } from "@/lib/tripadvisor-reviews";
import Link from "next/link";

function resolvedFaqs(items: ChosenFaq[], catalog: ReturnType<typeof listSiteFaqs>) {
  return items
    .map((item) => resolveSiteFaq(item, catalog))
    .filter((item) => item.question.trim() && item.answer.trim())
    .map((item) => ({ ...item, answer: faqBody(item.answer) }));
}

function withCatalogFaqs(layout: TripLayout, catalog: ReturnType<typeof listSiteFaqs>): TripLayout {
  return {
    ...layout,
    modules: layout.modules.map((module) => (module.type === "faqs" ? { ...module, items: resolvedFaqs(module.items, catalog) } : module)),
  };
}

function ancestorLabel(path: string) {
  return getPage(path)?.title ?? getCollection(path)?.title ?? getLongformIndex().find((entry) => entry.path === path)?.title ?? null;
}

export function LongformArticle({ article, html }: { article: LongformMeta; html: string }) {
  const journal = article.path.startsWith("/blog/");
  const org = journal ? null : getOrg();
  const stored = getPageLayout(article.path);
  const catalog = journal ? listSiteFaqs() : [];
  const post = journal ? getBlogPostByPath(article.path) : null;
  const layout = stored && journal ? withCatalogFaqs(stored, catalog) : stored;
  const structured = Boolean(layout && layoutHasSections(layout));
  const faqModule = Boolean(layout?.modules.some((module) => module.type === "faqs" && !module.hidden && module.items.length > 0));
  const pageFaqs = journal && post && !faqModule ? resolvedFaqs(post.faqs, catalog) : [];
  const tripadvisor = !journal && !isOrgSite() && article.path === "/about-lasting-adventures/top-rated-backpacking-guide-service-reviews" ? tripadvisorPageQuotes() : null;
  const story = structured && layout ? <TripStory layout={layout} tripName={article.title} seller={getOrg().xolaSeller} policies={!journal} /> : <Longform html={formatHubBody(html, article.title)} />;
  const articleBody = (
    <>
      {story}
      {pageFaqs.length > 0 ? (
        <div className="mt-10">
          <SectionHeading id="trip-questions" icon="question">
            FAQs
          </SectionHeading>
          <Accordion variant="faq" items={pageFaqs.map((item) => ({ title: item.question, body: <Longform html={item.answer} /> }))} />
        </div>
      ) : null}
    </>
  );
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
      <h1 className="mt-6 max-w-3xl font-serif text-4xl tracking-tight text-forest sm:text-5xl">{sentenceHeading(article.title)}</h1>
      {journal ? <JournalByline article={article} /> : null}
      <PageAlerts path={article.path} skip={structured && layout ? placedAlertIds(layout.modules) : []} />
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

function JournalByline({ article }: { article: LongformMeta }) {
  const tags = article.tags ?? [];
  const categories = article.categories ?? [];
  const dated = article.publishedAt ? formatJournalDate(article.publishedAt) : "";
  if (!article.author && !dated && tags.length === 0 && categories.length === 0) return null;
  return (
    <div className="mt-4 max-w-3xl">
      {article.author || dated ? (
        <p className="text-sm text-muted">
          {article.author ? <span className="font-medium text-forest">{article.author}</span> : null}
          {article.author && dated ? <span> · </span> : null}
          {dated ? <time dateTime={article.publishedAt}>{dated}</time> : null}
        </p>
      ) : null}
      {categories.length > 0 ? <p className="mt-2 text-xs uppercase tracking-[0.14em] text-moss">{categories.join(" · ")}</p> : null}
      {tags.length > 0 ? (
        <ul className="mt-3 flex flex-wrap gap-2">
          {tags.map((tag) => (
            <li key={tag} className="rounded-full bg-sage px-3 py-1 text-xs text-forest">
              {tag}
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
