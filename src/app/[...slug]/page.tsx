import { CollectionView } from "@/components/collection-view";
import { PageReviewStrip } from "@/components/page-review-strip";
import { JsonLd } from "@/components/json-ld";
import { LongformArticle } from "@/components/longform-article";
import { PageView } from "@/components/page-view";
import { TripView } from "@/components/trip-view";
import { collections } from "@/content/site";
import { getBlogPostByPath } from "@/lib/blog";
import { activePages } from "@/lib/pages";
import { getLongformIndex, getTrips, inSitemap, pageSearch, redirectTarget, resolvePath } from "@/lib/cms";
import { getLongformHtml, leadImage } from "@/lib/longform";
import { articleJsonLd, faqJsonLd, pageMetadata } from "@/lib/seo";
import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";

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
  const image = search.shareImage || (entry.kind === "longform" ? leadImage(entry.article.path) : entry.kind === "collection" ? entry.trips[0]?.image : null);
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
      imageAlt: search.shareImageAlt,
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
    return (
      <>
        {journal ? (
          <JsonLd
            data={articleJsonLd({
              title: entry.article.seoTitle || entry.article.title,
              description: entry.article.description || entry.article.title,
              path: entry.article.path,
              publishedAt: entry.article.publishedAt,
              updatedAt: post?.updatedAt,
              image: pageSearch(entry.article.path).shareImage || leadImage(entry.article.path),
              keywords: pageSearch(entry.article.path).keywords.length ? pageSearch(entry.article.path).keywords : post?.keywords,
            })}
          />
        ) : null}
        {post && post.faqs.length > 0 ? <JsonLd data={faqJsonLd(post.faqs)} /> : null}
        <LongformArticle article={entry.article} html={html} />
        <PageReviewStrip path={entry.article.path} />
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
