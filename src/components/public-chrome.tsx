"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { GuidePanel } from "@/components/guide-panel";

export function PublicChrome({
  header,
  footer,
  seller,
  phoneDisplay,
  phoneTel,
  showGuide = true,
  children,
}: {
  header: ReactNode;
  footer: ReactNode;
  seller: string;
  phoneDisplay: string;
  phoneTel: string;
  showGuide?: boolean;
  children: ReactNode;
}) {
  const pathname = usePathname() ?? "";
  const studio = pathname === "/admin" || pathname.startsWith("/admin/");
  const review = pathname === "/design-review" || pathname.startsWith("/design-review/");
  if (studio || review) return <main id="content">{children}</main>;
  return (
    <>
      {header}
      <div className="flex w-full min-w-0 max-w-full items-start overflow-x-clip">
        <div className="site-main min-w-0 flex-1 overflow-x-clip">
          <main id="content">{children}</main>
          {footer}
        </div>
        {showGuide ? <GuidePanel seller={seller} phoneDisplay={phoneDisplay} phoneTel={phoneTel} /> : null}
      </div>
    </>
  );
}
