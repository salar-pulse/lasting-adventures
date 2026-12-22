import { PhoneLink } from "@/components/phone-link";
import { SocialLinks } from "@/components/social-links";
import { getOrg, getSocialLinks } from "@/lib/cms";
import { copyrightYear } from "@/lib/copyright";
import { getSiteMenus } from "@/lib/menus";
import Link from "next/link";

export function OrgFooter() {
  const org = getOrg();
  const menus = getSiteMenus();
  const columns = menus.footer;
  return (
    <footer className="mt-20 border-t border-line bg-forest text-paper">
      <div className={`mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:grid-cols-2 lg:px-6 ${columns.length >= 3 ? "lg:grid-cols-4" : columns.length === 2 ? "lg:grid-cols-3" : "lg:grid-cols-2"}`}>
        <div>
          <Link href="/" aria-label="Lasting Adventures" className="inline-block">
            <img src="/lasting-adventures-org-logo.png" alt="" className="h-20 w-20 rounded-2xl bg-paper p-1.5" />
            <p className="mt-4 font-serif text-2xl">Lasting Adventures</p>
          </Link>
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
          <SocialLinks links={getSocialLinks()} className="mt-5" />
        </div>
        {columns.map((column) => (
          <div key={column.id}>
            <p className="text-xs uppercase tracking-[0.16em] text-gold">{column.title}</p>
            <ul className="mt-3 space-y-2 text-sm">
              {column.links.map((link) => (
                <li key={link.id}>
                  <Link className="hover:underline" href={link.href}>
                    {link.label}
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
            <span>© {copyrightYear()} Lasting Adventures</span>
            {menus.legal.map((link) => (
              <Link key={link.id} href={link.href} className="hover:underline">
                {link.label}
              </Link>
            ))}
          </p>
        </div>
      </div>
    </footer>
  );
}
