import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,

  // Stage 8: remove this once employers have to log in. Until then, the live
  // site on Vercel only shows the home page.
  redirects() {
    if (!process.env.VERCEL) return [];
    const featurePages = [
      "/dashboard",
      "/vacancies",
      "/candidates",
      "/applications",
      "/jobs",
    ];
    return featurePages.map((page) => ({
      source: `${page}/:path*`,
      destination: "/",
      permanent: false,
    }));
  },

  experimental: {
    serverActions: {
      // Room for a 4 MB CV and the rest of the application form.
      bodySizeLimit: "4.5mb",
    },
  },
};

export default nextConfig;
