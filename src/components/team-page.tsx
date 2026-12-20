import { Longform } from "@/components/longform";
import { formatHubBody } from "@/lib/format-hub";
import { sentenceHeading } from "@/lib/heading";

const BLOCK = /<(h2|h3|p|div)\b[^>]*>[\s\S]*?<\/\1>/gi;

type Block = { tag: string; html: string; text: string };
type Person = { name: string; role: string; src: string; alt: string; body: string[] };
type Section = { title: string; people: Person[] };

function decode(html: string) {
  return html
    .replace(/<[^>]+>/g, " ")
    .replace(/&amp;|&#0*38;/g, "&")
    .replace(/&nbsp;/g, " ")
    .replace(/&#8217;|&rsquo;|&#8216;|&lsquo;/g, "’")
    .replace(/&#8220;|&ldquo;|&#8221;|&rdquo;/g, "”")
    .replace(/\s+/g, " ")
    .trim();
}

function parse(html: string): Block[] {
  return [...html.matchAll(BLOCK)].map((match) => {
    const full = match[0];
    const tag = full.match(/^<([a-z0-9]+)/i)?.[1].toLowerCase() ?? "p";
    return { tag, html: full, text: decode(full) };
  });
}

function inner(html: string) {
  return html.replace(/^<[^>]+>/, "").replace(/<\/[^>]+>$/, "");
}

function portrait(block: Block) {
  return block.tag === "p" && /<img\b/i.test(block.html) && block.text.length === 0;
}

function imageOf(html: string) {
  const tag = html.match(/<img\b[^>]*>/i)?.[0] ?? "";
  return {
    src: tag.match(/\ssrc="([^"]+)"/i)?.[1] ?? "",
    alt: tag.match(/\salt="([^"]*)"/i)?.[1] ?? "",
  };
}

function roster(html: string) {
  const blocks = parse(html);
  const before: Block[] = [];
  const after: Block[] = [];
  const photos: { src: string; alt: string }[] = [];
  const sections: Section[] = [];
  let section: Section = { title: "", people: [] };
  let started = false;
  let reelTaken = false;

  for (let i = 0; i < blocks.length; i += 1) {
    const block = blocks[i];
    if (portrait(block) && blocks[i + 1]?.tag === "h2") {
      if (!started) {
        const last = (reelTaken ? after : before).at(-1);
        if (last?.tag === "h2") {
          section.title = last.text;
          (reelTaken ? after : before).pop();
        }
        started = true;
      }
      const name = blocks[i + 1].text;
      i += 1;
      let role = "";
      if (blocks[i + 1]?.tag === "h2") {
        role = blocks[i + 1].text;
        i += 1;
      }
      const body: string[] = [];
      while (blocks[i + 1]?.tag === "p" && !portrait(blocks[i + 1])) {
        i += 1;
        if (!/^bio$/i.test(blocks[i].text)) body.push(inner(blocks[i].html));
      }
      const image = imageOf(block.html);
      section.people.push({ name, role, src: image.src, alt: image.alt || name, body });
      continue;
    }
    if (!started && block.tag === "div" && /class="gallery"/.test(block.html)) {
      for (const tag of block.html.matchAll(/<img\b[^>]*>/gi)) {
        const image = imageOf(tag[0]);
        if (image.src) photos.push({ src: image.src, alt: image.alt || "Lasting Adventures staff" });
      }
      reelTaken = true;
      continue;
    }
    if (!started) {
      (reelTaken ? after : before).push(block);
      continue;
    }
    if (block.tag === "h2") {
      if (section.people.length > 0) sections.push(section);
      section = { title: block.text, people: [] };
    }
  }
  if (section.people.length > 0) sections.push(section);
  return {
    before: before.map((block) => block.html).join(""),
    after: after.map((block) => block.html).join(""),
    photos,
    sections,
  };
}

const photoFocus: Record<string, string> = {
  Will: "right top",
  Kara: "left top",
};

function PhotoReel({ photos }: { photos: { src: string; alt: string }[] }) {
  if (photos.length === 0) return null;
  const frames = [...photos, ...photos];
  return (
    <div className="team-reel my-8 overflow-hidden lg:w-[calc(100%+2.5rem+300px)]" aria-label="Staff in the field">
      <div className="team-reel-track flex w-max">
        {frames.map((photo, index) => (
          <div key={`${photo.src}-${index}`} className="pr-3" data-clone={index >= photos.length ? "" : undefined}>
            <img
              src={photo.src}
              alt={index < photos.length ? photo.alt : ""}
              aria-hidden={index >= photos.length ? true : undefined}
              className="aspect-[3/4] w-56 shrink-0 rounded-2xl object-cover object-top sm:w-64"
            />
          </div>
        ))}
      </div>
    </div>
  );
}

export function TeamPage({ html }: { html: string }) {
  const { before, after, photos, sections } = roster(html);
  const lead = before ? formatHubBody(before, "Our team") : "";
  const note = after ? formatHubBody(after, "Our team") : "";
  return (
    <div>
      {lead ? <Longform html={lead} className="team" /> : null}
      <PhotoReel photos={photos} />
      {note ? <Longform html={note} className="team" /> : null}
      {sections.map((section) => (
        <section key={section.title} className="mt-10">
          {section.title ? <h2 className="font-serif text-2xl tracking-tight text-forest">{sentenceHeading(section.title)}</h2> : null}
          <div className="mt-4 grid gap-4">
            {section.people.map((person) => (
              <article key={`${person.name}-${person.src}`} className="grid overflow-hidden rounded-3xl border border-line bg-card md:grid-cols-[240px_minmax(0,1fr)]">
                <div className="relative aspect-square md:aspect-auto md:h-full md:min-h-[240px]">
                  <img src={person.src} alt={person.alt} style={{ objectPosition: photoFocus[person.name] ?? "center top" }} className="absolute inset-0 h-full w-full object-cover" />
                </div>
                <div className="flex flex-col justify-center p-5 sm:p-6">
                  <h3 className="font-serif text-2xl leading-tight tracking-tight text-forest">{person.name}</h3>
                  {person.role ? <p className="mt-1 text-sm font-semibold text-pine">{person.role}</p> : null}
                  {person.body.length > 0 ? (
                    <div className="mt-3 space-y-3 text-[15px] leading-relaxed text-ink">
                      {person.body.map((paragraph) => (
                        <p key={paragraph.slice(0, 48)} dangerouslySetInnerHTML={{ __html: paragraph }} />
                      ))}
                    </div>
                  ) : null}
                </div>
              </article>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
