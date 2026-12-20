import { CommandButton } from "@/components/admin/command-palette";
import { requireAdmin } from "@/lib/admin-auth";
import { isOrgSite } from "@/lib/site-mode";
import { getAllTrips } from "@/lib/cms";
import { listStudioBlog } from "@/lib/studio-blog";
import { listMediaFolders, listLibrary } from "@/lib/media";
import { pageRows } from "@/lib/studio-pages";
import Link from "next/link";

export const metadata = { title: "Home · Studio" };

export default async function AdminHome() {
  const session = await requireAdmin();
  const trips = getAllTrips();
  const published = trips.filter((trip) => trip.status === "published").length;
  const drafts = trips.length - published;
  const pages = pageRows().filter((page) => page.path !== "/" && !page.path.startsWith("/blog/"));
  const hidden = pages.filter((page) => page.removed).length;
  const posts = listStudioBlog();
  const postDrafts = posts.filter((post) => post.status === "draft").length;
  const postHidden = posts.filter((post) => post.status === "hidden").length;
  const postLive = posts.length - postDrafts - postHidden;
  const pictures = listLibrary().length;
  const tripSite = !isOrgSite();
  const folders = listMediaFolders().length;

  return (
    <div>
      <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-moss">lastingadventures.com</p>
      <h1 className="mt-2 font-serif text-4xl tracking-tight text-forest">Studio</h1>
      <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted">Content is the pages people read. Site is the look and the details that show up everywhere.</p>
      <CommandButton />
      <section className="mt-8">
        <h2 className="font-serif text-2xl tracking-tight text-forest">Content</h2>
        <p className="mt-1 text-sm text-muted">Open a piece, change it, and publish it.</p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          <Tile href="/admin/home/" title="Homepage" text="Hero, search, trips, parks, and the story." />
          <Tile href="/admin/pages/" title="Pages" text={`${pages.length} pages${hidden > 0 ? `, ${hidden} hidden` : ""}.`} />
          <Tile href="/admin/trips/" title="Trips" text={`${published} published${drafts > 0 ? `, ${drafts} drafts` : ""}.`} />
          <Tile href="/admin/blog/" title="Blog" text={posts.length === 0 ? "No posts yet." : `${postLive} published${postDrafts > 0 ? `, ${postDrafts} drafts` : ""}${postHidden > 0 ? `, ${postHidden} hidden` : ""}.`} />
          <Tile href="/admin/alerts/" title="Alerts" text="Notices and request-dates callouts on chosen pages." />
          <Tile href="/admin/reviews/" title="Reviews" text="Google and Tripadvisor quotes on the homepage." />
          <Tile href="/admin/media/" title="Pictures" text={`${pictures} pictures${folders > 0 ? ` in ${folders} folders` : ""}.`} />
        </div>
      </section>
      <section className="mt-10">
        <h2 className="font-serif text-2xl tracking-tight text-forest">Site</h2>
        <p className="mt-1 text-sm text-muted">These apply across the whole site.</p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          <Tile href="/admin/look/" title="Look" text="Colors, fonts, and type size." />
          <Tile href="/admin/office/" title="Contact" text="Phone, email, address, social icons, and the header line." />
          {tripSite ? <Tile href="/admin/booking/" title="Booking" text="How to add a trip, and what to update in Xola." /> : null}
          <Tile href="/admin/sitemap/" title="Menus" text="Header, footer, the page map, and what search engines list." />
          <Tile href="/admin/guide/" title="Guide" text="Pages and trips the guide can talk about." />
          {session.role === "admin" ? (
            <Tile href="/admin/users/" title="Users" text="Add people, set roles, and set passwords." />
          ) : (
            <Tile href="/admin/users/" title="Account" text="Change your password." />
          )}
        </div>
      </section>
    </div>
  );
}

function Tile({ href, title, text }: { href: string; title: string; text: string }) {
  return (
    <Link href={href} className="group flex min-h-32 flex-col rounded-2xl border border-line bg-card p-4 shadow-[0_1px_0_rgba(23,53,42,0.04)] hover:border-pine">
      <span className="font-serif text-xl tracking-tight text-forest group-hover:underline">{title}</span>
      <span className="mt-2 text-sm leading-relaxed text-muted">{text}</span>
    </Link>
  );
}