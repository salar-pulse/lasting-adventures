import { HomeReviews } from "@/components/home-reviews";
import { TripadvisorReviews } from "@/components/tripadvisor-reviews";
import { googleReviewsForPage } from "@/lib/google-reviews";
import { tripadvisorReviewsForPage } from "@/lib/tripadvisor-reviews";
import { isOrgSite } from "@/lib/site-mode";

const reviewsArticle = "/about-lasting-adventures/top-rated-backpacking-guide-service-reviews";

export function PageReviewStrip({ path }: { path: string }) {
  if (isOrgSite()) return null;
  const google = googleReviewsForPage(path);
  const tripadvisor = path === reviewsArticle ? null : tripadvisorReviewsForPage(path);
  if (!google && !tripadvisor) return null;
  return (
    <>
      {google ? <HomeReviews block={google} /> : null}
      {tripadvisor ? <TripadvisorReviews block={tripadvisor} /> : null}
    </>
  );
}
