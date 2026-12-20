import { PageAlerts } from "@/components/page-alerts";
import { HeroVideo } from "@/components/hero-video";
import { Longform } from "@/components/longform";
import { OrgProgramGrid } from "@/components/org-programs";
import { Photo } from "@/components/photo";
import { orgHeroImage, orgPrograms, orgQuotes } from "@/content/org-site";
import { getOrg, getPage } from "@/lib/cms";
import { sentenceHeading } from "@/lib/heading";
import { getLongformHtml } from "@/lib/longform";
import { blocksToHtml } from "@/lib/rich-html";
import type { Block } from "@/lib/types";
import Link from "next/link";

export function OrgHome() {
  const org = getOrg();
  const home = getPage("/")!;
  const html = getLongformHtml("/") || blocksToHtml(home.blocks);
  const story = html.replace(/<p class="note">[\s\S]*?<\/p>/gi, "").trim();
  const quotes = quotesFrom(html, home.blocks);
  const more = orgPrograms.flatMap((program) => program.gallery.slice(0, 1).map((src) => ({ src, href: program.href, title: program.title }))).slice(0, 4);

  return (
    <>
      <PageAlerts path="/" className="mx-auto max-w-6xl px-4 pt-6 lg:px-6" />
      <section className="relative bg-forest">
        <HeroVideo src="/video/summer-camp.mp4" poster={orgHeroImage} />
        <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(23,53,42,0.93)_0%,rgba(23,53,42,0.76)_48%,rgba(23,53,42,0.46)_100%)]" />
        <div className="relative mx-auto max-w-6xl px-4 py-14 sm:py-20 lg:px-6">
          <p className="text-xs uppercase tracking-[0.16em] text-gold">
            {home.kicker || "501(c)(3)"} · youth programs since {org.founded}
          </p>
          <h1 className="mt-3 max-w-3xl font-serif text-4xl leading-[1.08] tracking-tight text-paper sm:text-6xl">{sentenceHeading(home.title)}</h1>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-paper/90 sm:text-lg">{home.description}</p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <a href="#programs" className="rounded-full bg-gold px-5 py-2.5 text-sm font-semibold text-ink hover:bg-[#efb43a]">
              See the programs
            </a>
            <Link href="/scholarships/" className="rounded-full border border-paper/40 px-5 py-2.5 text-sm font-semibold text-paper hover:bg-white/10">
              Apply for a scholarship
            </Link>
          </div>
        </div>
      </section>

      <section id="programs" className="mx-auto max-w-6xl scroll-mt-28 px-4 py-14 lg:px-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs uppercase tracking-[0.16em] text-moss">Programs</p>
            <h2 className="mt-1 font-serif text-4xl tracking-tight text-forest">Where the trips happen</h2>
          </div>
          <Link href="/programs/" className="text-sm font-semibold text-forest underline">
            All programs
          </Link>
        </div>
        <div className="mt-6">
          <OrgProgramGrid />
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 lg:px-6">
        <p className="text-xs uppercase tracking-[0.16em] text-moss">From the programs</p>
        <ul className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
          {more.map((photo) => (
            <li key={photo.src}>
              <Link href={photo.href} className="group block">
                <span className="block overflow-hidden rounded-2xl">
                  <Photo src={photo.src} alt={`${photo.title} program`} className="aspect-[4/3] w-full object-cover transition duration-700 group-hover:scale-[1.02]" />
                </span>
                <span className="mt-2 block text-sm font-medium text-forest">{photo.title}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="mx-auto grid max-w-6xl gap-10 px-4 py-16 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,0.6fr)] lg:px-6">
        <div>
          <div className="text-lg">
            <Longform html={story} />
          </div>
          <Link href="/our-mission/" className="mt-6 inline-flex text-sm font-semibold text-forest underline">
            Read the mission
          </Link>
        </div>
        <dl className="grid grid-cols-2 gap-3 self-start">
          {[
            ["1997", "First youth season in Yosemite"],
            ["5,500+", "Youth on multi-day wilderness trips"],
            ["~1,500", "Scholarships given"],
            ["~25%", "Of youth participants on scholarship"],
          ].map(([figure, label]) => (
            <div key={label} className="rounded-3xl border border-line bg-card p-4">
              <dt className="font-serif text-2xl text-forest">{figure}</dt>
              <dd className="mt-1 text-sm leading-snug text-muted">{label}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="mx-auto max-w-6xl px-4 lg:px-6">
        <p className="text-xs uppercase tracking-[0.16em] text-moss">From families and campers</p>
        <h2 className="mt-1 font-serif text-4xl tracking-tight text-forest">What people say after the trip</h2>
        <div className="mt-6 grid gap-4 lg:grid-cols-3">
          {quotes.map((item) => (
            <figure key={item.name} className="rounded-3xl border border-line bg-card p-5">
              <blockquote className="text-sm leading-relaxed">“{item.quote}”</blockquote>
              <figcaption className="mt-4 text-sm font-medium text-forest">{item.name}</figcaption>
            </figure>
          ))}
        </div>
      </section>

      <section className="mx-auto mt-16 max-w-6xl px-4 lg:px-6">
        <div className="grid gap-4 rounded-3xl bg-forest px-6 py-10 text-paper sm:px-10 lg:grid-cols-2">
          <div>
            <p className="text-xs uppercase tracking-[0.16em] text-gold">Scholarships</p>
            <h2 className="mt-2 font-serif text-4xl tracking-tight">Cost should not be the reason a young person stays home.</h2>
            <p className="mt-4 max-w-xl leading-relaxed text-paper/85">
              Summer-camp scholarships are open to youth who need aid. Groups that already work with underserved young people can apply too. Gifts to the fund are tax-deductible.
            </p>
          </div>
          <div className="flex flex-wrap items-end gap-3 lg:justify-end">
            <Link href="/scholarships/" className="rounded-full bg-gold px-5 py-2.5 text-sm font-semibold text-ink">
              Apply
            </Link>
            <Link href="/donate/" className="rounded-full border border-paper/40 px-5 py-2.5 text-sm font-semibold text-paper">
              Give
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}

function quotesFrom(html: string, blocks: Block[]) {
  const fromHtml = [...html.matchAll(/<p class="note">([\s\S]*?)<\/p>/gi)]
    .map((match) => splitQuote(match[1].replace(/<[^>]+>/g, " ")))
    .filter((item): item is { quote: string; name: string } => item != null);
  if (fromHtml.length > 0) return fromHtml;
  const fromBlocks = blocks
    .filter((block): block is { type: "note"; text: string } => block.type === "note")
    .map((block) => splitQuote(block.text))
    .filter((item): item is { quote: string; name: string } => item != null);
  return fromBlocks.length > 0 ? fromBlocks : orgQuotes;
}

function splitQuote(value: string) {
  const text = value.replace(/\s+/g, " ").trim();
  const mark = text.lastIndexOf(" — ");
  if (mark <= 0) return null;
  return { quote: text.slice(0, mark).trim(), name: text.slice(mark + 3).trim() };
}
