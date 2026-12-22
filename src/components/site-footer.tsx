import { FooterFeatured } from "@/components/footer-featured";
import { PhoneLink } from "@/components/phone-link";
import { SocialLinks } from "@/components/social-links";
import { getOrg, getSocialLinks } from "@/lib/cms";
import { copyrightYear } from "@/lib/copyright";
import { getSiteMenus } from "@/lib/menus";
import Link from "next/link";

export function SiteFooter() {
  const org = getOrg();
  const menus = getSiteMenus();
  const columns = menus.footer;
  return (
    <footer className="mt-20 border-t border-line bg-forest text-paper">
      <div className="mx-auto max-w-6xl px-4 py-14 lg:px-6">
        <div className={`grid gap-10 sm:grid-cols-2 ${columns.length >= 4 ? "lg:grid-cols-5" : columns.length >= 3 ? "lg:grid-cols-4" : columns.length === 2 ? "lg:grid-cols-3" : "lg:grid-cols-2"}`}>
          <div className="lg:row-span-2">
            <Link href="/" aria-label="Lasting Adventures" className="inline-block">
              <img src="/lasting-adventures-logo.webp" alt="" className="h-16 w-16 rounded-full object-cover" />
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
                    {link.href.startsWith("http") ? (
                      <a className="hover:underline" href={link.href} target="_blank" rel="noreferrer">
                        {link.label}
                      </a>
                    ) : (
                      <Link className="hover:underline" href={link.href}>
                        {link.label}
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
          <div className={`sm:col-span-2 ${columns.length >= 4 ? "lg:col-span-4 lg:col-start-2" : columns.length >= 3 ? "lg:col-span-3 lg:col-start-2" : columns.length === 2 ? "lg:col-span-2 lg:col-start-2" : "lg:col-start-2"}`}>
            <FooterFeatured />
          </div>
        </div>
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
