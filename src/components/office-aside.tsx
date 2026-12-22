import Link from "next/link";

export function OfficeAside({
  phoneDisplay,
  email,
  street,
  locality,
  region,
  postalCode,
  nonprofit = false,
  actionHref,
  actionLabel,
}: {
  phoneDisplay: string;
  email: string;
  street: string;
  locality: string;
  region: string;
  postalCode: string;
  nonprofit?: boolean;
  actionHref: string;
  actionLabel: string;
}) {
  return (
    <aside className="z-10 h-fit rounded-3xl bg-forest p-5 text-paper lg:sticky lg:top-[calc(var(--site-header,6.5rem)+1rem)]">
      <p className="text-xs uppercase tracking-[0.16em] text-gold">Office</p>
      <p className="mt-3 font-serif text-3xl">{phoneDisplay}</p>
      <a href={`mailto:${email}`} className="mt-2 block text-sm text-paper/80 hover:underline">
        {email}
      </a>
      <p className="mt-3 text-sm text-paper/80">
        {street}
        <br />
        {locality}, {region} {postalCode}
      </p>
      {nonprofit ? (
        <div className="mt-5 flex flex-col gap-2">
          <Link href="/scholarships/" className="inline-flex justify-center rounded-full bg-gold px-4 py-2 text-sm font-semibold text-ink">
            Scholarships
          </Link>
          <Link href="/donate/" className="inline-flex justify-center rounded-full border border-paper/30 px-4 py-2 text-sm font-semibold text-paper">
            Donate
          </Link>
        </div>
      ) : (
        <Link href={actionHref} className="mt-5 inline-flex rounded-full bg-gold px-4 py-2 text-sm font-semibold text-ink">
          {actionLabel}
        </Link>
      )}
    </aside>
  );
}
