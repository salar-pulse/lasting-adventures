import { ReviewManager } from "@/components/admin/review-manager";
import { AdminHeading, Notice, ledeClass } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/admin-auth";
import { googlePlacesConfigured, googleReviewRecord } from "@/lib/google-reviews";

export const metadata = { title: "Google reviews · Studio" };

export default async function ReviewsPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string; pulled?: string; refreshed?: string; edit?: string }>;
}) {
  await requireAdmin();
  const query = await searchParams;
  const record = googleReviewRecord();
  const editing = record.items.find((item) => item.id === query.edit && item.source === "studio") ?? null;
  const notice = noticeFor(query);

  return (
    <div>
      <AdminHeading title="Google reviews" />
      <p className={ledeClass}>
        Choose the reviews that appear on the guide-service homepage. Bring in the latest from Google, or add one in the traveler’s own words. The homepage shows the ones you turn on, in this order, up to six.
      </p>
      {notice ? <Notice>{notice}</Notice> : null}
      <ReviewManager settings={record.settings} items={record.items} canPull={googlePlacesConfigured()} editing={editing} />
    </div>
  );
}

function noticeFor(query: { saved?: string; pulled?: string; refreshed?: string }) {
  if (query.pulled == null && query.refreshed == null) return query.saved ? "Reviews saved." : null;
  const added = Number(query.pulled);
  const refreshed = Number(query.refreshed);
  if (!Number.isInteger(added) || added < 0 || !Number.isInteger(refreshed) || refreshed < 0) return "Reviews saved.";
  if (added === 0 && refreshed === 0) return "Google returned no new review text.";
  const brought = added === 0 ? null : added === 1 ? "1 new review from Google" : `${added} new reviews from Google`;
  const updated = refreshed === 0 ? null : refreshed === 1 ? "Refreshed 1 already here" : `Refreshed ${refreshed} already here`;
  return [brought, updated].filter(Boolean).join(". ") + ".";
}
