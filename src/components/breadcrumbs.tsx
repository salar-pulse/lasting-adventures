import type { Crumb } from "@/lib/types";
import Link from "next/link";

export function Breadcrumbs({ crumbs, tone = "ink" }: { crumbs: Crumb[]; tone?: "ink" | "light" }) {
  const quiet = tone === "light" ? "text-paper/80" : "text-muted";
  const strong = tone === "light" ? "text-paper" : "text-ink";
  return (
    <nav aria-label="Breadcrumb" className={`hidden text-sm md:block ${quiet}`}>
      <ol className="flex flex-wrap items-center gap-x-2 gap-y-1">
        {crumbs.map((crumb, index) => {
          const last = index === crumbs.length - 1;
          return (
            <li key={crumb.href + crumb.label} className="flex items-center gap-2 whitespace-nowrap">
              {last ? (
                <span className={strong}>{crumb.label}</span>
              ) : (
                <Link href={crumb.href} className={`hover:underline ${tone === "light" ? "hover:text-gold" : "hover:text-forest"}`}>
                  {crumb.label}
                </Link>
              )}
              {index < crumbs.length - 1 ? <span aria-hidden>/</span> : null}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
