import type { NextConfig } from "next";
import { permanentRedirects } from "./src/content/redirects";

const nextConfig: NextConfig = {
  trailingSlash: true,
  images: {
    remotePatterns: [{ protocol: "https", hostname: "lastingadventures.com" }],
  },
  async redirects() {
    return permanentRedirects.map(({ source, destination }) => ({
      source: source === "/" ? "/" : `${source}/`,
      destination: destination === "/" ? "/" : `${destination}/`,
      permanent: true,
    }));
  },
};

export default nextConfig;
