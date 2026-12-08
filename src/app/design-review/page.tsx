import { DesignReviewBoard } from "@/components/design-review-board";
import { listReview } from "@/lib/design-review";
import { isOrgSite } from "@/lib/site-mode";
import type { Metadata } from "next";
import { Suspense } from "react";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Design review",
  description: "Feedback on the page designs.",
  robots: {
    index: false,
    follow: false,
    nocache: true,
    googleBot: { index: false, follow: false },
  },
};

export default function DesignReviewPage() {
  const nonprofit = isOrgSite();
  return (
    <Suspense>
      <DesignReviewBoard
        siteLabel={nonprofit ? "lastingadventures.org" : "lastingadventures.com"}
        items={listReview()}
      />
    </Suspense>
  );
}
