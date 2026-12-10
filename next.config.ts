import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV === "development";

/**
 * Which sources each page may use. Everything comes from HireFlow itself.
 * Inline scripts are allowed because Next.js needs them for pages that are
 * prepared ahead of time; the stricter "nonce" approach would mean building
 * every page on each visit.
 */
const contentSecurityPolicy = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' blob: data:",
  "font-src 'self'",
  "connect-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  // No other site may show HireFlow pages inside its own.
  "frame-ancestors 'none'",
  ...(isDev ? [] : ["upgrade-insecure-requests"]),
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: contentSecurityPolicy },
  // Browsers only ever use HTTPS for HireFlow, for the next two years.
  {
    key: "Strict-Transport-Security",
    value: "max-age=63072000; includeSubDomains",
  },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  // Links to other sites share only HireFlow's address, never the full page address.
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()",
  },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
];

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,

  // Don't tell visitors which framework runs the site.
  poweredByHeader: false,

  headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },

  experimental: {
    serverActions: {
      // Room for a 4 MB CV and the rest of the application form.
      bodySizeLimit: "4.5mb",
    },
  },
};

export default nextConfig;
