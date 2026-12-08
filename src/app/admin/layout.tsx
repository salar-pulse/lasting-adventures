import { Studio } from "@/components/admin/studio";
import { currentSession } from "@/lib/admin-auth";
import { isOrgSite, studioPreviewHref } from "@/lib/site-mode";
import { studioCommands } from "@/lib/studio-commands";
import type { Metadata } from "next";
import type { ReactNode } from "react";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
  title: "Studio",
};

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const session = await currentSession();
  if (!session) return children;
  const roleLabel = session.role === "admin" ? "Admin" : "Contributor";
  return (
    <Studio
      nonprofit={isOrgSite()}
      previewHref={studioPreviewHref()}
      commands={studioCommands(session.role)}
      account={{
        href: "/admin/users/",
        label: session.role === "admin" ? "Users" : "Account",
        who: session.email ? `${session.name} · ${roleLabel}` : `Server password · ${roleLabel}`,
      }}
    >
      {children}
    </Studio>
  );
}
