import { STUDIO_SITE_COOKIE, resolveSite } from "@/lib/site-host";
import { NextResponse, type NextRequest } from "next/server";

export function middleware(request: NextRequest) {
  const site = resolveSite({
    host: request.headers.get("host") ?? "",
    pathname: request.nextUrl.pathname,
    cookie: request.cookies.get(STUDIO_SITE_COOKIE)?.value,
  });
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-la-site", site);
  const response = NextResponse.next({ request: { headers: requestHeaders } });
  const path = request.nextUrl.pathname;
  if (path === "/design-review" || path.startsWith("/design-review/")) {
    response.headers.set("X-Robots-Tag", "noindex, nofollow, noarchive");
  }
  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)"],
};
