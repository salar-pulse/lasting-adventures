import { OfficeAside } from "@/components/office-aside";
import { ResourceSidebar } from "@/components/resource-sidebar";
import { getOrg } from "@/lib/cms";
import { isOrgSite } from "@/lib/site-mode";

export function PageAside() {
  const org = getOrg();
  if (isOrgSite()) {
    return (
      <OfficeAside
        phoneDisplay={org.phoneDisplay}
        email={org.email}
        street={org.street}
        locality={org.locality}
        region={org.region}
        postalCode={org.postalCode}
        nonprofit
        actionHref="/programs/"
        actionLabel="See the programs"
      />
    );
  }
  return <ResourceSidebar />;
}
