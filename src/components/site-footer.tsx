import { PhoneLink } from "@/components/phone-link";
import { SocialLinks } from "@/components/social-links";
import { destinations } from "@/content/site";
import { getOrg, getSocialLinks } from "@/lib/cms";
import Link from "next/link";

export function SiteFooter() {
  const org = getOrg();
  return (
    <footer className="mt-20 border-t border-line bg-forest text-paper">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:grid-cols-2 lg:grid-cols-4 lg:px-6">
        <div>
          <img src="/lasting-adventures-logo.webp" alt="" className="h-16 w-16 rounded-full object-cover" />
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
          <SocialLinks links={getSocialLinks()} className="mt-5" />
        </div>
        <div>
          <p className="text-xs uppercase tracking-[0.16em] text-gold">Parks</p>
          <ul className="mt-3 space-y-2 text-sm">
            {destinations.map((destination) => (
              <li key={destination.id}>
                <Link className="hover:underline" href={`${destination.path}/`}>
                  {destination.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="text-xs uppercase tracking-[0.16em] text-gold">Trips</p>
          <ul className="mt-3 space-y-2 text-sm">
            <li><Link className="hover:underline" href="/trip-finder/">Find a trip</Link></li>
            <li><Link className="hover:underline" href="/guided-backpacking-trips/">Backpacking</Link></li>
            <li><Link className="hover:underline" href="/guided-day-hikes/">Day hikes</Link></li>
            <li><Link className="hover:underline" href="/outdoor-summer-camps/">Youth camps</Link></li>
            <li><Link className="hover:underline" href="/half-dome/">Half Dome</Link></li>
            <li><Link className="hover:underline" href="/family-adventures/">Families</Link></li>
          </ul>
        </div>
        <div>
          <p className="text-xs uppercase tracking-[0.16em] text-gold">Plan</p>
          <ul className="mt-3 space-y-2 text-sm">
            <li><Link className="hover:underline" href="/resources/">Resources</Link></li>
            <li><Link className="hover:underline" href="/resources/difficulty-levels/">Difficulty</Link></li>
            <li><Link className="hover:underline" href="/about-lasting-adventures/">About</Link></li>
            <li><Link className="hover:underline" href="/resources/faq/">FAQs</Link></li>
            <li><Link className="hover:underline" href="/about-lasting-adventures/lasting-adventures-employment/">Employment</Link></li>
            <li><Link className="hover:underline" href="/about-lasting-adventures/contact/">Contact</Link></li>
            <li><Link className="hover:underline" href="/blog/">Blogs</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-6 text-xs leading-relaxed text-paper/70 lg:px-6">
          <p>{org.permitLine}</p>
          <p className="flex flex-wrap gap-x-4 gap-y-2">
            <span>© {new Date().getFullYear()} Lasting Adventures</span>
            <Link href="/about-lasting-adventures/privacy-policy/" className="hover:underline">Privacy</Link>
            <Link href="/about-lasting-adventures/terms-of-service/" className="hover:underline">Terms</Link>
            <Link href="/about-lasting-adventures/cookie-policy/" className="hover:underline">Cookies</Link>
            <Link href="/llms.txt" className="hover:underline">llms.txt</Link>
          </p>
        </div>
      </div>
    </footer>
  );
}
