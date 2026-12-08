import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,

  // Stage 8: remove this once employers have to log in. Until then, the live
  // site on Vercel only shows the home page.
  redirects() {
    if (!process.env.VERCEL) return [];
    return ["/vacancies/:path*", "/jobs/:path*"].map((source) => ({
      source,
      destination: "/",
      permanent: false,
    }));
  },
};

export default nextConfig;
