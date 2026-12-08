import { HomeBlocks } from "@/components/home-blocks";
import { OrgHome } from "@/components/org-home";
import { JsonLd } from "@/components/json-ld";
import { orgHeroImage } from "@/content/org-site";
import { getHomeSections, getOrg, getPage, getTrips } from "@/lib/cms";
import { googleReviewBlock } from "@/lib/google-reviews";
import { itemListJsonLd, pageMetadata } from "@/lib/seo";
import { isOrgSite } from "@/lib/site-mode";
export function generateMetadata() {
  if (isOrgSite()) {
    const home = getPage("/");
    return pageMetadata({
      title: home?.seoTitle || "Developing skills, attitudes, and memories to last a lifetime",
      description: home?.description || "Lasting Adventures is a 501(c)(3) taking youth, families, and communities into national parks.",
      path: "/",
      image: orgHeroImage,
      brand: false,
    });
  }
  return pageMetadata({
    title: "Yosemite Backpacking Guides and Youth Summer Camps",
    description:
      "Guided Yosemite backpacking trips, Olympic and Joshua Tree adventures, day hikes, and youth summer camps. Nonprofit national park guide service since 1997.",
    path: "/",
    image: getOrg().heroImage,
    brand: false,
  });
}

export default function HomePage() {
  if (isOrgSite()) return <OrgHome />;
  const trips = getTrips();
  const org = getOrg();
  const sections = getHomeSections();
  const reviews = googleReviewBlock();
  const byId = new Map(trips.map((trip) => [trip.id, trip]));
  const featured = sections.flatMap((section) => (section.hidden || section.type !== "trips" ? [] : section.tripIds.map((id) => byId.get(id)).filter((trip) => Boolean(trip))));

  return (
    <>
      <JsonLd data={itemListJsonLd(featured.map((trip) => ({ name: trip!.name, path: trip!.path })))} />
      <HomeBlocks sections={sections} trips={trips} org={org} reviews={reviews} />
    </>
  );
}
