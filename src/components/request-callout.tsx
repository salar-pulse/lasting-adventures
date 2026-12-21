import { calloutButtonHref, calloutButtonLabel, defaultCalloutButtons, type CalloutButton } from "@/lib/alerts";
import Link from "next/link";

export function RequestCalloutView({
  message,
  buttons = defaultCalloutButtons(),
  phoneDisplay,
  phoneTel,
  className = "",
}: {
  message: string;
  buttons?: CalloutButton[];
  phoneDisplay: string;
  phoneTel: string;
  className?: string;
}) {
  const shown = buttons
    .map((button) => ({
      button,
      label: calloutButtonLabel(button, phoneDisplay),
      href: calloutButtonHref(button, phoneTel),
    }))
    .filter((item) => item.label && item.href);

  return (
    <aside aria-label="Request dates" className={`overflow-hidden rounded-3xl border border-line bg-card ${className}`.trim()}>
      <div className="h-1.5 bg-gold" />
      <div className="flex flex-col gap-4 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <p className="max-w-2xl text-lg font-semibold leading-snug text-forest sm:text-xl">{message}</p>
        {shown.length > 0 ? (
          <div className="flex flex-wrap gap-3">
            {shown.map((item, index) => (
              <CalloutButtonLink key={`${item.href}-${index}`} href={item.href} label={item.label} primary={index === 0} />
            ))}
          </div>
        ) : null}
      </div>
    </aside>
  );
}

function CalloutButtonLink({ href, label, primary }: { href: string; label: string; primary: boolean }) {
  const className = primary
    ? "rounded-full bg-gold px-4 py-2 text-sm font-semibold whitespace-nowrap text-ink hover:bg-[#efb43a]"
    : "rounded-full border border-line px-4 py-2 text-sm font-semibold whitespace-nowrap text-forest";
  if (/^(https?:\/\/|tel:|mailto:)/i.test(href)) {
    return (
      <a href={href} className={className}>
        {label}
      </a>
    );
  }
  return (
    <Link href={href} className={className}>
      {label}
    </Link>
  );
}
