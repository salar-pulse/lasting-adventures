import { isOrgSite } from "@/lib/site-mode";
import Link from "next/link";

export default function NotFound() {
  const nonprofit = isOrgSite();
  return (
    <div className="mx-auto max-w-3xl px-4 py-20">
      <p className="text-xs uppercase tracking-[0.16em] text-moss">404</p>
      <h1 className="mt-2 font-serif text-5xl tracking-tight text-forest">That page is not on this site.</h1>
      <p className="mt-4 text-lg text-muted">
        {nonprofit
          ? "This site is the youth programs, scholarships, and the mission. Booking a guided trip happens on the guide-service site."
          : "The trip finder has every published adventure. If you followed an old essay link, that piece has not moved over yet."}
      </p>
      <div className="mt-6 flex flex-wrap gap-3">
        <Link href={nonprofit ? "/programs/" : "/trip-finder/"} className="rounded-full bg-gold px-4 py-2 text-sm font-semibold">
          {nonprofit ? "See the programs" : "Find a trip"}
        </Link>
        <Link href="/" className="rounded-full border border-line px-4 py-2 text-sm font-semibold text-forest">
          Home
        </Link>
      </div>
    </div>
  );
}
