import { PhoneLink } from "@/components/phone-link";
import { orgNav } from "@/content/org-site";
import { getOrg } from "@/lib/cms";
import Link from "next/link";

const social = [
  { href: "https://www.facebook.com/LastingAdventures", label: "Facebook" },
  { href: "https://www.instagram.com/lastingadventures/", label: "Instagram" },
  {
    href: "https://www.tripadvisor.com/Attraction_Review-g61000-d2148199-Reviews-Lasting_Adventures-Yosemite_National_Park_California.html",
    label: "Tripadvisor",
  },
];

export function OrgFooter() {
  const org = getOrg();
  const columns = orgNav.filter((item) => item.children);
  return (
    <footer className="mt-20 border-t border-line bg-forest text-paper">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:grid-cols-2 lg:grid-cols-4 lg:px-6">
        <div>
          <img src="/lasting-adventures-org-logo.png" alt="" className="h-20 w-20 rounded-2xl bg-paper p-1.5" />
          <p className="mt-4 font-serif text-2xl">Lasting Adventures</p>
          <p className="mt-3 text-sm leading-relaxed text-paper/80">
            {org.nonprofit}. Guiding national parks since {org.founded}.
          </p>
          <p className="mt-4 text-sm leading-relaxed text-paper/80">
            <PhoneLink className="text-2xl" phoneDisplay={org.phoneDisplay} phoneTel={org.phoneTel} />
            <br />
            <a className="hover:underline" href={`mailto:${org.email}`}>
              {org.email}
            </a>
            <br />
            {org.street}
            <br />
            {org.locality}, {org.region} {org.postalCode}
          </p>
          <p className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-sm">
            {social.map((item) => (
              <a key={item.href} href={item.href} className="hover:underline" target="_blank" rel="noreferrer">
                {item.label}
              </a>
            ))}
          </p>
        </div>
        {columns.slice(0, 3).map((column) => (
          <div key={column.label}>
            <p className="text-xs uppercase tracking-[0.16em] text-gold">{column.label}</p>
            <ul className="mt-3 space-y-2 text-sm">
              {column.children?.map((child) => (
                <li key={child.href + child.label}>
                  <Link className="hover:underline" href={child.href}>
                    {child.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-6 text-xs leading-relaxed text-paper/70 lg:px-6">
          <p>{org.permitLine}</p>
          <p className="flex flex-wrap gap-x-4 gap-y-2">
            <span>© {new Date().getFullYear()} Lasting Adventures</span>
            <Link href="/about-lasting-adventures/privacy-policy/" className="hover:underline">
              Privacy
            </Link>
            <Link href="/about-lasting-adventures/terms-of-service/" className="hover:underline">
              Terms
            </Link>
            <Link href="/blog/" className="hover:underline">
              Blog
            </Link>
          </p>
        </div>
      </div>
    </footer>
  );
}
