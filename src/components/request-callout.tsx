import { requestHref } from "@/lib/format";
import Link from "next/link";

export function RequestCalloutView({
  message,
  phoneDisplay,
  phoneTel,
  className = "",
}: {
  message: string;
  phoneDisplay: string;
  phoneTel: string;
  className?: string;
}) {
  return (
    <aside aria-label="Request dates" className={`overflow-hidden rounded-3xl border border-line bg-card ${className}`.trim()}>
      <div className="h-1.5 bg-gold" />
      <div className="flex flex-col gap-4 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <p className="max-w-2xl text-lg font-semibold leading-snug text-forest sm:text-xl">{message}</p>
        <div className="flex flex-wrap gap-3">
          <Link href={requestHref()} className="rounded-full bg-gold px-4 py-2 text-sm font-semibold text-ink hover:bg-[#efb43a]">
            Request dates
          </Link>
          <a href={`tel:${phoneTel}`} className="rounded-full border border-line px-4 py-2 text-sm font-semibold text-forest">
            Call {phoneDisplay}
          </a>
        </div>
      </div>
    </aside>
  );
}
