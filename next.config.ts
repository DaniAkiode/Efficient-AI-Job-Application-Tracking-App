import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,

  experimental: {
    serverActions: {
      // Room for a 4 MB CV and the rest of the application form.
      bodySizeLimit: "4.5mb",
    },
  },
};

export default nextConfig;
