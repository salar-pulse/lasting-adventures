import { CollectionView } from "@/components/collection-view";
import { LandingView } from "@/components/landing-view";
import { PageReviewStrip } from "@/components/page-review-strip";
import { JsonLd } from "@/components/json-ld";
import { LongformArticle } from "@/components/longform-article";
import { ParksView } from "@/components/parks-view";
import { PlanVisitView } from "@/components/plan-visit-view";
import { PageView } from "@/components/page-view";
import { TripView } from "@/components/trip-view";
import { collections } from "@/content/site";
import { getBlogPostByPath } from "@/lib/blog";
import { faqsInHtml } from "@/lib/blog-format";
import { listSiteFaqs } from "@/lib/site-faq-list";
import { resolveSiteFaq } from "@/lib/site-faqs";
import { activePages } from "@/lib/pages";
import { getLongformIndex, getPageLayout, getTrips, inSitemap, pageSearch, redirectTarget, resolvePath } from "@/lib/cms";
import { landingFor, tripsForLanding } from "@/lib/landings";
import { PARKS_PATH } from "@/lib/park-page";
import { PLAN_VISIT_PATH } from "@/lib/plan-visit-page";
import { secondaryFor, tripsForSecondary } from "@/lib/secondaries";
import { SecondaryView } from "@/components/secondary-view";
import { getLongformHtml, leadImage } from "@/lib/longform";
import { articleJsonLd, faqJsonLd, pageMetadata } from "@/lib/seo";
import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";

function plainFaq(value: string) {
  return value.replace(/<[^>]+>/g, " ").replace(/&nbsp;|&#160;/gi, " ").replace(/\s+/g, " ").trim();
}

function dedupeFaqs(items: { question: string; answer: string }[]) {
  const seen = new Set<string>();
  const faqs: { question: string; answer: string }[] = [];
  for (const item of items) {
    const question = plainFaq(item.question);
    const answer = plainFaq(item.answer);
    const id = question.toLowerCase();
    if (!question || !answer || seen.has(id)) continue;
    seen.add(id);
    faqs.push({ question, answer });
  }
  return faqs;
}

function followRedirect(path: string) {
  const target = redirectTarget(path);
  if (target) permanentRedirect(target === "/" ? "/" : `${target}/`);
}

export function generateStaticParams() {
  const paths = [
    ...getTrips().map((trip) => trip.path),
    ...collections.map((collection) => collection.path),
    ...activePages().map((page) => page.path),
    ...getLongformIndex().map((entry) => entry.path),
  ];
  return [...new Set(paths)].map((path) => ({
    slug: path.split("/").filter(Boolean),
  }));
}

export const dynamic = "force-dynamic";
export const dynamicParams = true;

function one(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string[] }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const path = `/${slug.join("/")}`;
  followRedirect(path);
  const entry = resolvePath(path);
  if (!entry) return {};
  if (entry.kind === "trip") {
    return pageMetadata({
      title: entry.trip.seoTitle,
      description: entry.trip.seoDescription || entry.trip.summary,
      path: entry.trip.path,
      image: entry.trip.image,
      imageAlt: entry.trip.imageAlt,
      keywords: entry.trip.keywords,
      noIndex: !inSitemap(entry.trip.path),
    });
  }
  const search = pageSearch(path);
  const image =
    search.shareImage ||
    (entry.kind === "longform" ? entry.article.image || leadImage(entry.article.path) : entry.kind === "collection" ? entry.trips[0]?.image : null);
  if (entry.kind === "collection") {
    return pageMetadata({
      title: entry.collection.seoTitle,
      description: entry.collection.description,
      path: entry.collection.path,
      image,
      imageAlt: search.shareImageAlt,
      keywords: search.keywords,
      noIndex: search.noIndex,
    });
  }
  if (entry.kind === "longform") {
    const post = entry.article.path.startsWith("/blog/") ? getBlogPostByPath(entry.article.path) : null;
    return pageMetadata({
      title: entry.article.seoTitle || entry.article.title,
      description: entry.article.description || entry.article.title,
      path: entry.article.path,
      image,
      imageAlt: search.shareImageAlt || entry.article.imageAlt,
      keywords: search.keywords.length ? search.keywords : post?.keywords,
      noIndex: search.noIndex,
      article: entry.article.path.startsWith("/blog/") ? { publishedAt: entry.article.publishedAt } : undefined,
    });
  }
  return pageMetadata({
    title: entry.page.seoTitle,
    description: entry.page.description,
    path: entry.page.path,
    image,
    imageAlt: search.shareImageAlt,
    keywords: search.keywords,
    noIndex: search.noIndex,
  });
}

export default async function ContentPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string[] }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { slug } = await params;
  const query = await searchParams;
  const path = `/${slug.join("/")}`;
  followRedirect(path);
  const entry = resolvePath(path);
  if (!entry) notFound();
  if (entry.kind === "trip") {
    return (
      <>
        <TripView trip={entry.trip} />
        <PageReviewStrip path={entry.trip.path} />
      </>
    );
  }
  if (entry.kind === "collection") {
    return (
      <>
        <CollectionView collection={entry.collection} trips={entry.trips} />
        <PageReviewStrip path={entry.collection.path} />
      </>
    );
  }
  if (entry.kind === "longform") {
    const html = getLongformHtml(entry.article.path);
    if (!html) notFound();
    const journal = entry.article.path.startsWith("/blog/");
    const post = journal ? getBlogPostByPath(entry.article.path) : null;
    const layout = journal ? getPageLayout(entry.article.path) : null;
    const search = pageSearch(entry.article.path);
    const catalog = journal ? listSiteFaqs() : [];
    const faqs = journal
      ? dedupeFaqs(
          [
            ...(post?.faqs ?? []),
            ...(layout?.modules.flatMap((module) => (module.type === "faqs" && !module.hidden ? module.items : [])) ?? []),
            ...faqsInHtml(html),
          ].map((item) => resolveSiteFaq(item, catalog)),
        )
      : [];
    return (
      <>
        {journal ? (
          <JsonLd
            data={articleJsonLd({
              title: entry.article.seoTitle || entry.article.title,
              description: entry.article.description || entry.article.title,
              path: entry.article.path,
              publishedAt: entry.article.publishedAt,
              updatedAt: post?.updatedAt || entry.article.modifiedAt,
              image: search.shareImage || entry.article.image || leadImage(entry.article.path),
              keywords: search.keywords.length ? search.keywords : entry.article.keywords,
              author: entry.article.author,
            })}
          />
        ) : null}
        {faqs.length > 0 ? <JsonLd data={faqJsonLd(faqs)} /> : null}
        <LongformArticle article={entry.article} html={html} />
        <PageReviewStrip path={entry.article.path} />
      </>
    );
  }
  const secondary = secondaryFor(entry.page.path);
  if (secondary) {
    const trips = tripsForSecondary(entry.page.path, secondary);
    return (
      <>
        <SecondaryView page={secondary} collection={{ path: entry.page.path, title: entry.page.title, empty: "No trips match this view." }} trips={trips} />
        <PageReviewStrip path={entry.page.path} />
      </>
    );
  }
  const landing = landingFor(entry.page.path);
  if (landing) {
    const trips = tripsForLanding(entry.page.path, landing);
    return (
      <>
        <LandingView landing={landing} collection={{ path: entry.page.path, title: entry.page.title, empty: "No trips match this view." }} trips={trips} />
        <PageReviewStrip path={entry.page.path} />
      </>
    );
  }
  if (entry.page.path === PARKS_PATH) {
    return (
      <>
        <ParksView />
        <PageReviewStrip path={entry.page.path} />
      </>
    );
  }
  if (entry.page.path === PLAN_VISIT_PATH) {
    return (
      <>
        <PlanVisitView />
        <PageReviewStrip path={entry.page.path} />
      </>
    );
  }
  return (
    <>
      <PageView page={entry.page} initialTripId={one(query.trip)} />
      <PageReviewStrip path={entry.page.path} />
    </>
  );
}
