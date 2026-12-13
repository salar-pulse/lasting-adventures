import { ReviewManager } from "@/components/admin/review-manager";
import { ReviewsDesk } from "@/components/admin/reviews-desk";
import { TripadvisorManager } from "@/components/admin/tripadvisor-manager";
import { AdminHeading, Notice, ledeClass } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/admin-auth";
import { reviewPageChoices } from "@/lib/review-page-choices";
import { googlePlacesConfigured, googleReviewRecord } from "@/lib/google-reviews";
import { tripadvisorConfigured, tripadvisorReviewRecord } from "@/lib/tripadvisor-reviews";

export const metadata = { title: "Reviews · Studio" };

export default async function ReviewsPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string; pulled?: string; refreshed?: string; edit?: string; ta?: string; updated?: string; place?: string }>;
}) {
  await requireAdmin();
  const query = await searchParams;
  const record = googleReviewRecord();
  const tripadvisor = tripadvisorReviewRecord();
  const editing = record.items.find((item) => item.id === query.edit && item.source === "studio") ?? null;
  const notice = noticeFor(query);
  const pages = reviewPageChoices();

  return (
    <div>
      <AdminHeading title="Reviews" />
      <p className={ledeClass}>
        Turn a review on to include it in the homepage rotation. Open a review to also show it on other pages. Google and Tripadvisor stay separate.
      </p>
      {notice ? <Notice>{notice}</Notice> : null}
      <ReviewsDesk
        initial={query.ta != null || query.updated != null || query.place === "ta" ? "tripadvisor" : "google"}
        google={<ReviewManager settings={record.settings} items={record.items} canPull={googlePlacesConfigured()} editing={editing} pages={pages} />}
        tripadvisor={<TripadvisorManager settings={tripadvisor.settings} items={tripadvisor.items} canPull={tripadvisorConfigured()} pages={pages} />}
      />
    </div>
  );
}

function noticeFor(query: { saved?: string; pulled?: string; refreshed?: string; ta?: string; updated?: string }) {
  if (query.ta != null || query.updated != null) {
    const added = Number(query.ta);
    const refreshed = Number(query.updated);
    if (!Number.isInteger(added) || added < 0 || !Number.isInteger(refreshed) || refreshed < 0) return "Reviews saved.";
    if (added === 0 && refreshed === 0) return "Tripadvisor returned no new review text.";
    const brought = added === 0 ? null : added === 1 ? "1 new review from Tripadvisor" : `${added} new reviews from Tripadvisor`;
    const updated = refreshed === 0 ? null : refreshed === 1 ? "Refreshed 1 already here" : `Refreshed ${refreshed} already here`;
    return [brought, updated].filter(Boolean).join(". ") + ".";
  }
  if (query.pulled == null && query.refreshed == null) return query.saved ? "Reviews saved." : null;
  const added = Number(query.pulled);
  const refreshed = Number(query.refreshed);
  if (!Number.isInteger(added) || added < 0 || !Number.isInteger(refreshed) || refreshed < 0) return "Reviews saved.";
  if (added === 0 && refreshed === 0) return "Google saved the score. It did not include any written reviews.";
  const brought = added === 0 ? null : added === 1 ? "1 new review from Google" : `${added} new reviews from Google`;
  const updated = refreshed === 0 ? null : refreshed === 1 ? "Refreshed 1 already here" : `Refreshed ${refreshed} already here`;
  return [brought, updated].filter(Boolean).join(". ") + ".";
}
