import { PageAside } from "@/components/page-aside";
import { PageAlerts } from "@/components/page-alerts";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { Accordion, SectionHeading } from "@/components/controls";
import { Longform } from "@/components/longform";
import { Photo } from "@/components/photo";
import { TripadvisorReviews } from "@/components/tripadvisor-reviews";
import { TripStory } from "@/components/trip-story";
import { getBlogPostByPath } from "@/lib/blog";
import { formatJournalDate } from "@/lib/format";
import { formatBlogBody } from "@/lib/format-blog";
import { formatHubBody } from "@/lib/format-hub";
import { sentenceHeading } from "@/lib/heading";
import { defaultLandingOverlayColor, defaultLandingOverlayOpacity, landingWash } from "@/lib/landing-look";
import { getCollection, getLongformIndex, getOrg, getPage, getPageLayout, type LongformMeta } from "@/lib/cms";
import { listSiteFaqs } from "@/lib/site-faq-list";
import { faqBody, resolveSiteFaq, type ChosenFaq } from "@/lib/site-faqs";
import { placedAlertIds } from "@/lib/alerts";
import { layoutHasSections, type TripLayout } from "@/lib/trip-layout";
import { isOrgSite } from "@/lib/site-mode";
import { tripadvisorPageQuotes } from "@/lib/tripadvisor-reviews";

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
  const story =
    structured && layout ? (
      <TripStory layout={layout} tripName={article.title} seller={getOrg().xolaSeller} policies={!journal} />
    ) : (
      <Longform html={journal ? formatBlogBody(html, article.title, article.image) : formatHubBody(html, article.title)} />
    );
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

  if (journal && article.image) {
    return (
      <>
        <section className="relative min-h-[24rem] bg-forest sm:min-h-[28rem]">
          <Photo src={article.image} alt={article.imageAlt || article.title} className="absolute inset-0 h-full w-full object-cover object-[center_70%]" />
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0"
            style={{ backgroundColor: landingWash(defaultLandingOverlayColor, defaultLandingOverlayOpacity) }}
          />
          <div className="relative mx-auto flex min-h-[24rem] max-w-6xl flex-col justify-between px-4 pb-16 pt-[max(1.25rem,calc(8.6875rem-var(--site-header,6.625rem)))] sm:min-h-[28rem] sm:pb-20 lg:px-6">
            <Breadcrumbs crumbs={crumbs} tone="light" />
            <div className="mt-auto">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-paper">Blogs</p>
              <h1 className="mt-3 max-w-3xl text-balance font-serif text-4xl leading-[1.02] tracking-tight text-paper sm:text-6xl">{sentenceHeading(article.title)}</h1>
              <JournalByline article={article} tone="light" />
            </div>
          </div>
        </section>
        <div className="blog-story mx-auto max-w-6xl px-4 py-8 lg:px-6">
          <PageAlerts path={article.path} skip={structured && layout ? placedAlertIds(layout.modules) : []} />
          <div className="mt-2">{articleBody}</div>
        </div>
      </>
    );
  }

  return (
    <div className={`mx-auto max-w-6xl px-4 py-8 lg:px-6 ${journal ? "blog-story" : ""}`.trim()}>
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
        {org ? <PageAside /> : null}
      </div>
    </div>
  );
}

function JournalByline({ article, tone = "ink" }: { article: LongformMeta; tone?: "ink" | "light" }) {
  const tags = article.tags ?? [];
  const categories = article.categories ?? [];
  const dated = article.publishedAt ? formatJournalDate(article.publishedAt) : "";
  if (!article.author && !dated && tags.length === 0 && categories.length === 0) return null;
  const light = tone === "light";
  return (
    <div className="mt-4 max-w-3xl">
      {article.author || dated ? (
        <p className={`text-sm ${light ? "text-paper/85" : "text-muted"}`}>
          {article.author ? <span className={`font-medium ${light ? "text-paper" : "text-forest"}`}>{article.author}</span> : null}
          {article.author && dated ? <span> · </span> : null}
          {dated ? <time dateTime={article.publishedAt}>{dated}</time> : null}
        </p>
      ) : null}
      {categories.length > 0 ? <p className={`mt-2 text-xs uppercase tracking-[0.14em] ${light ? "text-paper/80" : "text-moss"}`}>{categories.join(" · ")}</p> : null}
      {tags.length > 0 ? (
        <ul className="mt-3 flex flex-wrap gap-2">
          {tags.map((tag) => (
            <li key={tag} className={`rounded-full px-3 py-1 text-xs ${light ? "bg-paper/15 text-paper" : "bg-sage text-forest"}`}>
              {tag}
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
