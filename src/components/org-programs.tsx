import { Photo } from "@/components/photo";
import { orgPrograms, type OrgProgram } from "@/content/org-site";
import { getPage } from "@/lib/cms";
import Link from "next/link";

export function OrgProgramGrid() {
  const parks = orgPrograms.filter((program) => program.destination);
  const others = orgPrograms.filter((program) => !program.destination);
  return (
    <div className="grid gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        {parks.map((program) => (
          <ProgramCard key={program.href} program={program} large />
        ))}
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {others.map((program) => (
          <ProgramCard key={program.href} program={program} />
        ))}
      </div>
    </div>
  );
}

export function OrgProgramPhotos({ program }: { program: OrgProgram }) {
  return (
    <div className="mt-6">
      <Photo src={program.image} alt={`${program.title} program`} className="aspect-[16/8] w-full rounded-3xl object-cover" />
      {program.gallery.length > 0 ? (
        <ul className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {program.gallery.map((src) => (
            <li key={src}>
              <Photo src={src} alt={`${program.title} program`} className="aspect-[4/3] w-full rounded-2xl object-cover" />
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

function ProgramCard({ program, large }: { program: OrgProgram; large?: boolean }) {
  const page = getPage(program.href);
  return (
    <Link href={program.href} className={`group relative overflow-hidden rounded-3xl bg-forest ${large ? "min-h-72 sm:min-h-80" : "min-h-52"}`}>
      <Photo
        src={program.image}
        alt=""
        className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-105"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-forest via-forest/20 to-transparent" />
      <div className={`relative flex flex-col justify-end p-5 text-paper ${large ? "min-h-72 sm:min-h-80" : "min-h-52"}`}>
        <h3 className={`font-serif ${large ? "text-4xl" : "text-2xl"}`}>{program.title}</h3>
        <p className="mt-1 max-w-md text-sm leading-snug text-paper/90">{page?.description || program.text}</p>
      </div>
    </Link>
  );
}
