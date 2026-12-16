import { PageAlerts } from "@/components/page-alerts";
import { placedAlertIds } from "@/lib/alerts";
import { HomeBlocks } from "@/components/home-blocks";
import { OrgHome } from "@/components/org-home";
import { JsonLd } from "@/components/json-ld";
import { orgHeroImage } from "@/content/org-site";
import { getHomeSections, getOrg, getPage, inSitemap, pageSearch, getTrips } from "@/lib/cms";
import { readStore } from "@/lib/content-store";
import { googleReviewBlock } from "@/lib/google-reviews";
import { tripadvisorReviewBlock } from "@/lib/tripadvisor-reviews";
import { homeSearchDefaults, readHomeSearch } from "@/lib/homepage";
import { itemListJsonLd, pageMetadata } from "@/lib/seo";
import { isOrgSite } from "@/lib/site-mode";
export function generateMetadata() {
  if (isOrgSite()) {
    const home = getPage("/");
    const search = pageSearch("/");
    return pageMetadata({
      title: home?.seoTitle || "Developing skills, attitudes, and memories to last a lifetime",
      description: home?.description || "Lasting Adventures is a 501(c)(3) taking youth, families, and communities into national parks.",
      path: "/",
      image: search.shareImage || orgHeroImage,
      imageAlt: search.shareImageAlt,
      keywords: search.keywords,
      noIndex: search.noIndex,
      brand: false,
    });
  }
  const search = readHomeSearch(readStore().homepage);
  return pageMetadata({
    title: search?.seoTitle || homeSearchDefaults.seoTitle,
    description: search?.seoDescription || homeSearchDefaults.seoDescription,
    path: "/",
    image: search?.shareImage || getOrg().heroImage,
    imageAlt: search?.shareImageAlt,
    keywords: search?.keywords,
    noIndex: search ? !search.indexed : !inSitemap("/"),
    brand: false,
  });
}

export default async function HomePage() {
  if (isOrgSite()) return <OrgHome />;
  const trips = getTrips();
  const org = getOrg();
  const sections = getHomeSections();
  const reviews = await googleReviewBlock();
  const tripadvisor = tripadvisorReviewBlock();
  const byId = new Map(trips.map((trip) => [trip.id, trip]));
  const featured = sections.flatMap((section) => (section.hidden || section.type !== "trips" ? [] : section.tripIds.map((id) => byId.get(id)).filter((trip) => Boolean(trip))));

  return (
    <>
      <JsonLd data={itemListJsonLd(featured.map((trip) => ({ name: trip!.name, path: trip!.path })))} />
      <PageAlerts path="/" skip={placedAlertIds(sections)} className="mx-auto max-w-6xl px-4 pt-6 lg:px-6" />
      <HomeBlocks sections={sections} trips={trips} org={org} reviews={reviews} tripadvisor={tripadvisor} />
    </>
  );
}
