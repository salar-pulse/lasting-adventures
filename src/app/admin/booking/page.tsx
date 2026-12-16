import { BookingGuide } from "@/components/admin/booking-guide";
import { requireAdmin } from "@/lib/admin-auth";
import { isOrgSite } from "@/lib/site-mode";
import type { Metadata } from "next";
import { redirect } from "next/navigation";

export const metadata: Metadata = {
  title: "Booking · Studio",
  robots: { index: false, follow: false },
};

export default async function BookingGuidePage() {
  if (isOrgSite()) redirect("/admin/");
  await requireAdmin();
  return <BookingGuide />;
}
